# Assees Ahamed A — 3D Interactive Developer Portfolio

An immersive, single-page 3D interactive software developer portfolio built with React, TypeScript, Vite, Tailwind CSS, Three.js (`@react-three/fiber` & `@react-three/drei`), GSAP ScrollTrigger, Framer Motion, and Lenis smooth scrolling.

## Continuous 8-Section Architecture

1. **01 — Cinematic Hero**: Mouse-reactive 3D backdrop sculpture, interactive 3D depth portrait frame (`FloatingPortrait3D`), animated typography, and resume PDF download.
2. **02 — About Me**: Interactive multi-chapter narrative exploring academic foundation, AI/ML engineering, and continuous builder mindset.
3. **03 — Technical Universe**: Interactive 3D orbital constellation (`TechnicalUniverseScene`) synchronized with Programming, Web Development, Database, AI & Machine Learning, Tools, and Core CS Foundations.
4. **04 — Project Showcase**: Alternating 3D perspective product showcases (`Skillora — AI Interviewer`, `VoxSense — Voice Gender Recognition`, `SQL Query Linter and Style Fixer`) with interactive 3D stages, GitHub repository links, and expandable case study modal.
5. **05 — Education & Journey**: GSAP ScrollTrigger animated spine timeline covering higher secondary, B.E. CSE (Anna University, CGPA 8.33), certifications, and internship.
6. **06 — Certifications & Achievements**: 3D tilt certificate gallery with category filtering and modal lightbox featuring 8 verified scans (`Java Training` & `Python 3.4.3 Training` from IIT Bombay, `Java`, `Python`, `C`, `C++` from IAFC, and `Claude 101` & `Claude Code 101` from Anthropic).
7. **07 — Experience**: Dedicated spotlight for the `YugaYatra Retail (OPC) Pvt. Ltd.` Web Development Internship (`Dec 2026 – Feb 2027`, Remote).
8. **08 — Contact / Let's Connect**: Interactive 3D cute white robot (`ContactRobotScene`) that starts asleep on the floor, wakes with glowing cyan eyes & energy particles on click, stands up, waves hello, picks up the floating star-sealed email envelope, and launches `mailto:` when clicked — alongside direct links, resume download, and Formspree/mailto contact form.

## Technology Stack

- **Core**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS
- **3D WebGL**: Three.js, `@react-three/fiber`, `@react-three/drei`
- **Motion & Scroll**: GSAP + ScrollTrigger, Framer Motion, Lenis
- **Icons**: Lucide React

## Adding Your Real Assets (Zero Fake Placeholders, Zero 404s)

A lightweight Vite plugin (`scripts/vite-plugin-portfolio-assets.js`) scans `public/assets/` automatically at dev and build time. Until you drop a real image into place, no broken image requests or 404 console errors are issued—and the moment you add a file, the portfolio renders it automatically.

- **Profile Portrait**: Place your real portrait image at `public/assets/profile-portrait.jpg`. Until placed, the hero stage displays an architectural monogram frame with a local preview picker (never an AI-generated face).
- **Certificate Scans**: Authentic certificates placed under `public/assets/certificates/`:
  - `java-iit-bombay.jpg` (included — IIT Bombay Spoken Tutorial, 92.50%)
  - `java-programming.jpg` (included — IAFC, Grade A+)
  - `python-iit-bombay.jpg` (included — IIT Bombay Spoken Tutorial, 80.00%)
  - `python-programming.jpg` (included — IAFC, Grade A+)
  - `c-programming.jpg` (included — IAFC, Grade A+)
  - `cpp-programming.jpg` (included — IAFC, Grade A+)
  - `claude-101.jpg` (included — Anthropic, May 1, 2026)
  - `claude-code-101.jpg` (included — Anthropic, May 2, 2026)
- **Project Thumbnails & Demo Media**: Included under `public/assets/projects/` (`skillora.mp4`, `voice-gender.mp4` with `voice-gender.jpg` poster, `sql-query-linter.mp4`) — all muted, looping, inline `2.00x` demos. When omitted, interactive 3D WebGL scenes render automatically.
- **Resume PDF**: Included at `public/Assees_Ahamed_A_Resume.pdf`.
- **Editable Details**: Update repository links, project notes, or internship deliverables in `src/data/portfolio.ts`.

## Key Engineering Highlights

- **Zero-404 Asset Discovery**: Custom virtual module (`virtual:portfolio-assets`) auto-detects authentic images placed in `public/assets/` without code changes.
- **WebGL Context Safety**: `ProjectStage3D` mounts WebGL canvases on demand via `IntersectionObserver` to stay safely under browser WebGL context limits, with `webglcontextlost` fallback guards on every 3D scene.
- **Accessible Motion & Modals**: Respects `prefers-reduced-motion`, supports `Escape` key closing with body scroll lock and `data-lenis-prevent` on modals, and provides keyboard-accessible controls throughout.
- **Recruiter Quick Actions**: One-click email copy, direct LinkedIn/GitHub links, instant resume PDF download, and Formspree/mailto inquiry form.

## Local Development

```bash
npm install
npm run dev
```

Build and type-check for production:

```bash
npm run lint
npm run build
npm run preview
```

## Environment Variables (Real Email Delivery via Resend)

The contact form submits securely to the Vercel Serverless Function at `api/contact.js` (`POST /api/contact`), keeping all secrets strictly on the server (zero API keys in frontend code).

1. Create a free account and API key at [Resend](https://resend.com/api-keys).
2. Copy `.env.example` to `.env.local` for local testing with `vercel dev`, or add these variables in **Vercel Project Settings → Environment Variables**:

```env
RESEND_API_KEY=re_xxxxxxxxxxxxxxxxx
CONTACT_TO_EMAIL=asseesahamed@gmail.com
RESEND_FROM_EMAIL="Portfolio Contact <onboarding@resend.dev>"
```

Do not prefix `RESEND_API_KEY` with `VITE_`, and never commit `.env` or private API keys to GitHub.

> Note: With Resend's default `onboarding@resend.dev` sender, emails can be delivered directly to the email address tied to your Resend account (`asseesahamed@gmail.com`). To send from a custom address, verify your domain inside Resend and update `RESEND_FROM_EMAIL`.

## Deploying to GitHub & Vercel

1. Initialize and push to GitHub:
   ```bash
   git init
   git add .
   git commit -m "feat: 3D interactive developer portfolio"
   git branch -M main
   git remote add origin https://github.com/AsseesAhamed/<repo-name>.git
   git push -u origin main
   ```
2. Import the repository in **Vercel** (`vercel.json` is pre-configured for Vite SPA routing and immutable asset caching).
3. Optionally add `VITE_FORMSPREE_ENDPOINT` in Vercel Project Settings → Environment Variables.
