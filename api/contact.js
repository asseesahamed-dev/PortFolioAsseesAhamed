const DEFAULT_TO_EMAIL = 'asseesahamed@gmail.com';
const DEFAULT_FROM_EMAIL = 'Portfolio Contact <onboarding@resend.dev>';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalizeHeader(value) {
  return String(value).replace(/[\r\n]+/g, ' ').trim();
}

function parseBody(req) {
  if (!req.body) return {};
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return null;
    }
  }
  return req.body;
}

/**
 * Vercel Serverless Function: POST /api/contact
 * Sends validated contact form inquiries directly to asseesahamed@gmail.com
 * via Resend without exposing any API key or credential to the browser.
 *
 * Required server environment variable:
 *   RESEND_API_KEY
 * Optional server environment variables:
 *   CONTACT_TO_EMAIL (defaults to asseesahamed@gmail.com)
 *   RESEND_FROM_EMAIL (defaults to Portfolio Contact <onboarding@resend.dev>)
 */
export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  const body = parseBody(req);
  if (body === null || typeof body !== 'object') {
    return res.status(400).json({ error: 'Invalid JSON request body.' });
  }

  // Silent honeypot check to block automated spam bots
  if (body.website && String(body.website).trim() !== '') {
    return res.status(200).json({ ok: true, message: "Message sent successfully! I'll get back to you soon." });
  }

  const name = normalizeHeader(body.name ?? '');
  const email = normalizeHeader(body.email ?? '').toLowerCase();
  const message = String(body.message ?? '').trim();

  if (name.length < 2 || name.length > 100) {
    return res.status(400).json({ error: 'Please enter your name (2–100 characters).' });
  }

  if (!EMAIL_REGEX.test(email) || email.length > 254) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  if (message.length < 10 || message.length > 5000) {
    return res.status(400).json({
      error: 'Please enter a project or opportunity description (at least 10 characters).',
    });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error:
        'Email service is not configured yet. Please add RESEND_API_KEY to your server environment variables and try again.',
    });
  }

  const toEmail = process.env.CONTACT_TO_EMAIL || DEFAULT_TO_EMAIL;
  const fromEmail = process.env.RESEND_FROM_EMAIL || DEFAULT_FROM_EMAIL;
  const subject = `New Portfolio Contact – ${name}`;

  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeMessageHtml = escapeHtml(message).replace(/\r?\n/g, '<br />');

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; background: #FAF8F5; border: 1px solid #E5E0D8; border-radius: 16px; overflow: hidden;">
      <div style="background: #121212; padding: 24px 28px; border-bottom: 3px solid #FF5A1F;">
        <p style="margin: 0; color: #FF763C; font-size: 11px; letter-spacing: 0.18em; text-transform: uppercase;">Portfolio Contact Inquiry</p>
        <h1 style="margin: 8px 0 0; color: #FFFFFF; font-size: 20px; font-weight: 700;">New message from ${safeName}</h1>
      </div>
      <div style="padding: 28px; background: #FFFFFF; color: #121212;">
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
          <tr>
            <td style="padding: 8px 0; font-size: 12px; color: #57534E; width: 120px; text-transform: uppercase; letter-spacing: 0.08em;">Name</td>
            <td style="padding: 8px 0; font-size: 15px; font-weight: 600; color: #121212;">${safeName}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; font-size: 12px; color: #57534E; text-transform: uppercase; letter-spacing: 0.08em;">Email</td>
            <td style="padding: 8px 0; font-size: 15px; color: #E0440C;"><a href="mailto:${safeEmail}" style="color: #E0440C; text-decoration: none;">${safeEmail}</a></td>
          </tr>
        </table>
        <div style="border-top: 1px solid #E5E0D8; padding-top: 18px;">
          <p style="margin: 0 0 8px; font-size: 12px; color: #57534E; text-transform: uppercase; letter-spacing: 0.08em;">Project / Opportunity</p>
          <p style="margin: 0; font-size: 15px; line-height: 1.65; color: #121212;">${safeMessageHtml}</p>
        </div>
      </div>
      <div style="padding: 14px 28px; background: #FAF8F5; border-top: 1px solid #E5E0D8; font-size: 12px; color: #57534E;">
        Reply directly to this email to respond to ${safeName} (${safeEmail}).
      </div>
    </div>
  `.trim();

  const text = [
    'New Portfolio Contact Inquiry',
    '',
    `Name: ${name}`,
    `Email: ${email}`,
    '',
    'Project / Opportunity:',
    message,
  ].join('\n');

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: email,
        subject,
        html,
        text,
      }),
    });

    if (!response.ok) {
      let detail = '';
      try {
        const errJson = await response.json();
        detail = typeof errJson?.message === 'string' ? errJson.message : '';
      } catch {
        detail = '';
      }
      return res.status(502).json({
        error: detail
          ? `Unable to deliver message right now (${detail}). Please try again.`
          : 'Unable to deliver message right now. Please try again in a moment.',
      });
    }

    return res.status(200).json({
      ok: true,
      message: "Message sent successfully! I'll get back to you soon.",
    });
  } catch {
    return res.status(502).json({
      error: 'Network error while reaching the email service. Please try again.',
    });
  }
}
