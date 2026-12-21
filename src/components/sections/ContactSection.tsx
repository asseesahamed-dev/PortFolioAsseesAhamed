import {
  AlertCircle,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Github,
  Linkedin,
  Loader2,
  Mail,
  RotateCcw,
  Send,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { PROFILE } from '../../data/portfolio';
import { GatherText } from '../motion/GatherText';
import { MagneticButton } from '../motion/MagneticButton';
import { SectionHeading } from '../motion/SectionHeading';
import { ContactRobotScene } from '../three/ContactRobotScene';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

function validateContactForm(data: {
  name: string;
  email: string;
  message: string;
}): FormErrors {
  const errors: FormErrors = {};
  const trimmedName = data.name.trim();
  const trimmedEmail = data.email.trim();
  const trimmedMessage = data.message.trim();

  if (trimmedName.length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }
  if (!trimmedEmail) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_REGEX.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address (e.g., name@company.com).';
  }
  if (trimmedMessage.length < 10) {
    errors.message = 'Please share a brief description (at least 10 characters).';
  }
  return errors;
}

export function ContactSection() {
  const formRef = useRef<HTMLFormElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const submittingRef = useRef(false);

  const [formData, setFormData] = useState({ name: '', email: '', message: '', website: '' });
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'sent' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [formHighlight, setFormHighlight] = useState(false);

  const handleFocusMessageForm = () => {
    const formEl = formRef.current;
    if (!formEl) return;
    formEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setFormHighlight(true);
    window.setTimeout(() => {
      nameInputRef.current?.focus({ preventScroll: true });
    }, 500);
    window.setTimeout(() => {
      setFormHighlight(false);
    }, 2000);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      setCopiedEmail(false);
    }
  };

  const submitInquiry = async () => {
    // Hard guard against duplicate submissions from rapid clicks or Enter repeats
    if (submittingRef.current) return;

    const validationErrors = validateContactForm(formData);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      setStatus('error');
      setStatusMessage('Please fix the highlighted fields before sending.');
      return;
    }

    submittingRef.current = true;
    setStatus('submitting');
    setStatusMessage('');

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 12000);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          message: formData.message.trim(),
          website: formData.website,
        }),
        signal: controller.signal,
      });

      const contentType = res.headers.get('content-type') || '';
      let payload: { ok?: boolean; message?: string; error?: string } = {};
      if (contentType.includes('application/json')) {
        try {
          payload = await res.json();
        } catch {
          payload = {};
        }
      }

      if (!res.ok) {
        const fallbackMsg =
          res.status === 404 || !contentType.includes('application/json')
            ? 'Email backend endpoint (/api/contact) is not running on this static preview server. Deploy on Vercel or run `vercel dev` with RESEND_API_KEY configured.'
            : 'Unable to send your message right now. Please try again.';
        setStatus('error');
        setStatusMessage(payload.error || fallbackMsg);
        return;
      }

      setStatus('sent');
      setStatusMessage("Message sent successfully! I'll get back to you soon.");
      setErrors({});
      setFormData({ name: '', email: '', message: '', website: '' });
    } catch (err) {
      const isTimeout = err instanceof Error && err.name === 'AbortError';
      setStatus('error');
      setStatusMessage(
        isTimeout
          ? 'Request timed out while sending your message. Please try again.'
          : 'Network error while sending your message. Please check your connection and retry.'
      );
    } finally {
      window.clearTimeout(timeoutId);
      submittingRef.current = false;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void submitInquiry();
  };

  const isSubmitting = status === 'submitting';

  return (
    <section
      id="contact"
      className="relative scroll-mt-20 overflow-hidden bg-ink pt-20 pb-12 text-canvas sm:pt-28 lg:pt-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-96 w-96 -translate-x-1/2 rounded-full bg-orange-500/15 blur-3xl"
      />

      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
          {/* Left Headline + 3D Interactive Sculpture + Direct Channels */}
          <div className="space-y-8 lg:col-span-6">
            <div>
              <SectionHeading index="08" label="Let's Connect" icon={Mail} dark />
              <GatherText
                as="h2"
                text="Have an Interesting Problem? Let's Build Something."
                accent="Let's Build Something."
                accentClassName="font-serif italic font-normal text-orange-400"
                className="mt-4 font-display text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl"
              />
            </div>

            <ContactRobotScene onFocusMessageForm={handleFocusMessageForm} />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="group flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-5 py-4 transition hover:border-orange-500/60 hover:bg-white/10">
                <a href={`mailto:${PROFILE.email}`} className="flex min-w-0 flex-1 items-center gap-3">
                  <Mail className="h-4 w-4 shrink-0 text-orange-400" />
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-white/50">
                      Email
                    </p>
                    <p className="truncate text-sm font-medium text-white">{PROFILE.email}</p>
                  </div>
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                  title={copiedEmail ? 'Email copied' : 'Copy email'}
                  className="ml-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/75 transition hover:border-orange-500 hover:bg-orange-500 hover:text-white"
                >
                  {copiedEmail ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>

              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-5 py-4 transition hover:border-orange-500/60 hover:bg-white/10"
              >
                <div className="flex items-center gap-3">
                  <Linkedin className="h-4 w-4 text-orange-400" />
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-white/50">
                      LinkedIn
                    </p>
                    <p className="text-sm font-medium text-white">in/AsseesAhamed</p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-white/50 transition group-hover:text-orange-400" />
              </a>

              <a
                href={PROFILE.github}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-5 py-4 transition hover:border-orange-500/60 hover:bg-white/10"
              >
                <div className="flex items-center gap-3">
                  <Github className="h-4 w-4 text-orange-400" />
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-white/50">
                      GitHub
                    </p>
                    <p className="text-sm font-medium text-white">github.com/AsseesAhamed</p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-white/50 transition group-hover:text-orange-400" />
              </a>

              <a
                href={PROFILE.resumeUrl}
                download="Assees_Ahamed_A_Resume.pdf"
                className="group flex items-center justify-between rounded-2xl border border-orange-500/40 bg-orange-500/15 px-5 py-4 transition hover:bg-orange-500"
              >
                <div className="flex items-center gap-3">
                  <Download className="h-4 w-4 text-orange-300 group-hover:text-white" />
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-orange-200 group-hover:text-white/80">
                      Resume PDF
                    </p>
                    <p className="text-sm font-semibold text-white">Download CV</p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-orange-200 group-hover:text-white" />
              </a>
            </div>
          </div>

          {/* Right Interactive Contact Form */}
          <div className="lg:col-span-6">
            <form
              id="contact-form"
              ref={formRef}
              onSubmit={handleSubmit}
              noValidate
              className={`rounded-[2.25rem] border bg-white/[0.04] p-7 backdrop-blur-xl transition duration-500 sm:p-10 ${
                formHighlight
                  ? 'border-cyan-400 shadow-[0_0_40px_rgba(34,211,238,0.28)]'
                  : 'border-white/10'
              }`}
            >
              {/* Hidden spam honeypot field */}
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={formData.website}
                onChange={(e) => setFormData((prev) => ({ ...prev, website: e.target.value }))}
                className="pointer-events-none fixed -left-[9999px] h-0 w-0 opacity-0"
              />

              <div className="flex items-center justify-between">
                <h3 className="font-display text-2xl font-bold text-white">Send a Message</h3>
                <span className="inline-flex items-center gap-2 font-mono text-[11px] text-orange-300">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-orange-500" />
                  Available for Internships &amp; SDE Roles
                </span>
              </div>

              <div className="mt-7 space-y-5">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block font-mono text-xs uppercase tracking-wider text-white/70"
                  >
                    Your Name
                  </label>
                  <input
                    ref={nameInputRef}
                    id="contact-name"
                    type="text"
                    required
                    disabled={isSubmitting}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'contact-name-error' : undefined}
                    value={formData.name}
                    onChange={(e) => {
                      const value = e.target.value;
                      setFormData((prev) => ({ ...prev, name: value }));
                      if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    placeholder="Recruiter or Engineering Manager"
                    className={`mt-2 w-full rounded-2xl border bg-black/30 px-4 py-3.5 text-sm text-white placeholder:text-white/35 focus:outline-none disabled:opacity-60 ${
                      errors.name
                        ? 'border-red-400 focus:border-red-400'
                        : 'border-white/15 focus:border-orange-500'
                    }`}
                  />
                  {errors.name && (
                    <p id="contact-name-error" className="mt-1.5 font-mono text-[11px] text-red-300">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block font-mono text-xs uppercase tracking-wider text-white/70"
                  >
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    disabled={isSubmitting}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'contact-email-error' : undefined}
                    value={formData.email}
                    onChange={(e) => {
                      const value = e.target.value;
                      setFormData((prev) => ({ ...prev, email: value }));
                      if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    placeholder="you@company.com"
                    className={`mt-2 w-full rounded-2xl border bg-black/30 px-4 py-3.5 text-sm text-white placeholder:text-white/35 focus:outline-none disabled:opacity-60 ${
                      errors.email
                        ? 'border-red-400 focus:border-red-400'
                        : 'border-white/15 focus:border-orange-500'
                    }`}
                  />
                  {errors.email && (
                    <p id="contact-email-error" className="mt-1.5 font-mono text-[11px] text-red-300">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block font-mono text-xs uppercase tracking-wider text-white/70"
                  >
                    Project or Opportunity
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    required
                    disabled={isSubmitting}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={errors.message ? 'contact-message-error' : undefined}
                    value={formData.message}
                    onChange={(e) => {
                      const value = e.target.value;
                      setFormData((prev) => ({ ...prev, message: value }));
                      if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                    }}
                    placeholder="Tell me about the role, team, or problem we can solve together..."
                    className={`mt-2 w-full resize-none rounded-2xl border bg-black/30 px-4 py-3.5 text-sm text-white placeholder:text-white/35 focus:outline-none disabled:opacity-60 ${
                      errors.message
                        ? 'border-red-400 focus:border-red-400'
                        : 'border-white/15 focus:border-orange-500'
                    }`}
                  />
                  {errors.message && (
                    <p
                      id="contact-message-error"
                      className="mt-1.5 font-mono text-[11px] text-red-300"
                    >
                      {errors.message}
                    </p>
                  )}
                </div>

                <MagneticButton
                  type="submit"
                  disabled={isSubmitting}
                  cursorLabel="Send"
                  className="inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-orange-500 px-7 py-4 font-display text-sm font-semibold text-white shadow-ember transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-75"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Sending Message...
                    </>
                  ) : status === 'sent' ? (
                    <>
                      <Check className="h-4 w-4" />
                      Message Sent
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Initiate Conversation
                    </>
                  )}
                </MagneticButton>

                {statusMessage && (
                  <div
                    role={status === 'error' ? 'alert' : 'status'}
                    aria-live="polite"
                    className={`flex flex-wrap items-start justify-between gap-3 rounded-2xl border px-4 py-3 font-mono text-xs leading-relaxed ${
                      status === 'error'
                        ? 'border-red-400/35 bg-red-500/10 text-red-200'
                        : 'border-emerald-400/35 bg-emerald-500/10 text-emerald-200'
                    }`}
                  >
                    <span className="flex min-w-0 flex-1 items-start gap-2">
                      {status === 'error' ? (
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" />
                      ) : (
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                      )}
                      <span>{statusMessage}</span>
                    </span>
                    {status === 'error' && (
                      <button
                        type="button"
                        onClick={() => void submitInquiry()}
                        className="inline-flex shrink-0 items-center gap-1 rounded-full border border-red-300/40 px-3 py-1 text-[11px] font-medium text-red-100 transition hover:bg-red-400/20"
                      >
                        <RotateCcw className="h-3 w-3" />
                        Retry
                      </button>
                    )}
                  </div>
                )}
              </div>
            </form>
          </div>
        </div>

        {/* Minimal Footer */}
        <footer className="mt-20 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 font-mono text-xs text-white/50 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {PROFILE.name}. Crafted as a continuous 3D web experience.
          </p>
          <p>{PROFILE.phone} · {PROFILE.location}</p>
        </footer>
      </div>
    </section>
  );
}
