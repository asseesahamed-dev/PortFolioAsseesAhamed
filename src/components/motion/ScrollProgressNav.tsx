import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { PROFILE } from '../../data/portfolio';
import { MagneticButton } from './MagneticButton';

const NAV_ITEMS = [
  { id: 'hero', label: '01 Intro' },
  { id: 'about', label: '02 About' },
  { id: 'skills', label: '03 Universe' },
  { id: 'projects', label: '04 Projects' },
  { id: 'journey', label: '05 Journey' },
  { id: 'certifications', label: '06 Certs' },
  { id: 'experience', label: '07 Experience' },
  { id: 'contact', label: '08 Connect' },
];

interface ScrollProgressNavProps {
  onNavigate: (id: string) => void;
}

export function ScrollProgressNav({ onNavigate }: ScrollProgressNavProps) {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState('hero');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const updateProgress = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const value = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
      setScrollProgress(value);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { threshold: [0.15, 0.35, 0.6] }
    );

    NAV_ITEMS.forEach((item) => {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    });

    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();

    return () => {
      window.removeEventListener('scroll', updateProgress);
      observer.disconnect();
    };
  }, []);

  const handleSelect = (id: string) => {
    setActiveSection(id);
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <>
      {/* Top Scroll Progress Bar */}
      <div className="pointer-events-none fixed left-0 right-0 top-0 z-[80] h-[3px] bg-transparent">
        <div
          className="h-full bg-gradient-to-r from-orange-500 via-orange-400 to-ink transition-[width] duration-75"
          style={{ width: `${scrollProgress * 100}%` }}
        />
      </div>

      {/* Floating Header */}
      <header className="fixed left-0 right-0 top-4 z-[60] px-4 sm:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => handleSelect('hero')}
            className="glass-panel group flex items-center gap-2.5 rounded-full px-4 py-2 text-left shadow-sm transition hover:border-orange-500/40"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink font-display text-xs font-bold text-canvas transition group-hover:bg-orange-500">
              {PROFILE.initials}
            </span>
            <span className="hidden font-display text-sm font-semibold tracking-tight text-ink sm:inline">
              {PROFILE.name}
            </span>
          </button>

          {/* Desktop Pill Nav */}
          <nav
            aria-label="Primary sections"
            className="glass-panel hidden items-center gap-1 rounded-full p-1.5 shadow-sm lg:flex"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`relative rounded-full px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors duration-200 ${
                    active
                      ? 'bg-[#121212] text-white shadow-sm'
                      : 'text-[#57534E] hover:bg-black/5 hover:text-[#121212]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <MagneticButton
              href={PROFILE.resumeUrl}
              download="Assees_Ahamed_A_Resume.pdf"
              cursorLabel="PDF"
              className="hidden items-center gap-1.5 rounded-full bg-orange-500 px-4 py-2 font-display text-xs font-semibold uppercase tracking-wider text-white shadow-ember transition hover:bg-orange-600 sm:inline-flex"
            >
              Resume <ArrowUpRight className="h-3.5 w-3.5" />
            </MagneticButton>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="glass-panel flex h-10 w-10 items-center justify-center rounded-full text-ink shadow-sm lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer + Backdrop */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-[65] bg-ink/40 backdrop-blur-sm lg:hidden"
              aria-hidden="true"
            />
            <motion.div
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              className="fixed inset-x-4 top-20 z-[70] rounded-3xl border border-border bg-white p-5 shadow-editorial lg:hidden"
            >
              <nav aria-label="Mobile sections" className="grid grid-cols-2 gap-2">
                {NAV_ITEMS.map((item) => {
                  const active = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelect(item.id)}
                      className={`rounded-2xl px-4 py-3 text-left font-mono text-xs uppercase tracking-wider transition ${
                        active
                          ? 'bg-[#121212] text-white'
                          : 'bg-alabaster text-[#121212] hover:bg-orange-50 hover:text-orange-600'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </nav>
              <div className="mt-4 border-t border-border pt-4">
                <a
                  href={PROFILE.resumeUrl}
                  download="Assees_Ahamed_A_Resume.pdf"
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-orange-500 px-4 py-3 font-display text-sm font-semibold text-white"
                >
                  Download Resume <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
