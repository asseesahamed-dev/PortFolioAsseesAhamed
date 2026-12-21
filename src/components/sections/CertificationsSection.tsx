import { AnimatePresence, motion } from 'framer-motion';
import { Award, CheckCircle2, Eye, FileBadge2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { resolveAsset } from '../../data/assets';
import { CERTIFICATIONS } from '../../data/portfolio';
import type { CertificationItem } from '../../types/portfolio';
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference';
import { GatherText } from '../motion/GatherText';
import { SectionHeading } from '../motion/SectionHeading';

const CATEGORIES = ['All', 'Languages', 'AI Systems'] as const;

function CertificatePlaque({
  cert,
  onOpen,
}: {
  cert: CertificationItem;
  onOpen: (cert: CertificationItem) => void;
}) {
  const reducedMotion = useReducedMotionPreference();
  const bundledImage = resolveAsset(cert.image);
  const [imageMissing, setImageMissing] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const hasImage = Boolean(bundledImage) && !imageMissing;

  const handleMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 9, ry: nx * 11 });
  };

  return (
    <div className="[perspective:1000px]">
      <button
        type="button"
        onClick={() => onOpen(cert)}
        onMouseMove={handleMove}
        onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
        data-cursor="View"
        style={{
          transform: reducedMotion
            ? undefined
            : `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        }}
        className="group flex h-full w-full flex-col justify-between rounded-[1.85rem] border border-border bg-white p-5 text-left shadow-sm transition duration-300 hover:border-orange-500/45 hover:shadow-editorial"
      >
        <div>
          {/* Visual / Real Certificate Image Slot (uncropped for both portrait & landscape scans) */}
          <div className="relative mb-5 aspect-[4/3] w-full overflow-hidden rounded-2xl border border-border/80 bg-white">
            {hasImage ? (
              <img
                src={bundledImage}
                alt={`${cert.title} certificate`}
                onError={() => setImageMissing(true)}
                className="h-full w-full object-contain p-1.5 transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full w-full flex-col justify-between p-4">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-white px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest text-orange-600 shadow-sm">
                    {cert.category}
                  </span>
                  <FileBadge2 className="h-5 w-5 text-orange-500/80" />
                </div>
                <div>
                  <p className="font-display text-lg font-bold text-ink">{cert.title}</p>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-muted">
                    Credential Record · Image Slot Ready
                  </p>
                </div>
              </div>
            )}

            <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-ink/85 px-2.5 py-1 font-mono text-[10px] text-white opacity-0 backdrop-blur-sm transition group-hover:opacity-100">
              <Eye className="h-3 w-3 text-orange-400" /> Inspect
            </span>
          </div>

          <div className="flex items-start justify-between gap-2">
            <h3 className="font-display text-lg font-bold leading-snug text-ink group-hover:text-orange-600">
              {cert.title}
            </h3>
            {!cert.isEditablePlaceholder && (
              <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-orange-500" />
            )}
          </div>

          {(cert.issuer || cert.issuedDate) && (
            <p className="mt-1 font-mono text-[10px] font-medium uppercase tracking-wider text-orange-600">
              {[cert.issuer, cert.issuedDate].filter(Boolean).join(' · ')}
            </p>
          )}

          <p className="mt-2 text-xs leading-relaxed text-muted">{cert.verifiedSummary}</p>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-border/80 pt-3 font-mono text-[10px] uppercase tracking-widest text-muted">
          <span>{cert.isEditablePlaceholder ? 'Editable Slot' : 'Verified Certificate'}</span>
          <span className="text-orange-600">{cert.category}</span>
        </div>
      </button>
    </div>
  );
}

export function CertificationsSection() {
  const [filter, setFilter] = useState<(typeof CATEGORIES)[number]>('All');
  const [activeCert, setActiveCert] = useState<CertificationItem | null>(null);
  const [modalImageMissing, setModalImageMissing] = useState(false);

  const activeModalImage = resolveAsset(activeCert?.image);

  useEffect(() => {
    if (!activeCert) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveCert(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeCert]);

  const visibleCerts =
    filter === 'All'
      ? CERTIFICATIONS
      : CERTIFICATIONS.filter((c) => c.category === filter);

  return (
    <section
      id="certifications"
      className="relative scroll-mt-20 border-t border-border bg-canvas py-20 sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <SectionHeading index="06" label="Certifications & Achievements" icon={Award} />
            <GatherText
              as="h2"
              text="Verified foundations & continuous credentials."
              accent="continuous credentials"
              className="mt-4 font-display text-3xl font-bold tracking-tight text-ink sm:text-5xl"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setFilter(category)}
                className={`rounded-full px-4 py-2 font-mono text-xs uppercase tracking-wider transition ${
                  filter === category
                    ? 'bg-ink text-white'
                    : 'border border-border bg-white text-muted hover:border-orange-500/50 hover:text-ink'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <motion.div
          layout
          className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          <AnimatePresence mode="popLayout">
            {visibleCerts.map((cert) => (
              <motion.div
                key={cert.id}
                layout
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.25 }}
                className="h-full"
              >
                <CertificatePlaque
                  cert={cert}
                  onOpen={(item) => {
                    setModalImageMissing(false);
                    setActiveCert(item);
                  }}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Certificate Lightbox Modal */}
      <AnimatePresence>
        {activeCert && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[95] flex items-center justify-center bg-ink/75 p-4 backdrop-blur-md"
            data-lenis-prevent
            onClick={() => setActiveCert(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 16 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="cert-modal-title"
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[2rem] border border-border bg-white p-6 shadow-editorial sm:p-8"
              data-lenis-prevent
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="font-mono text-xs uppercase tracking-[0.22em] text-orange-600">
                    {[activeCert.category, activeCert.issuer, activeCert.issuedDate]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                  <h3
                    id="cert-modal-title"
                    className="mt-1 font-display text-2xl font-bold text-ink"
                  >
                    {activeCert.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveCert(null)}
                  aria-label="Close certificate preview"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-ink hover:border-orange-500"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-white p-2">
                {activeModalImage && !modalImageMissing ? (
                  <img
                    src={activeModalImage}
                    alt={`${activeCert.title} certificate`}
                    onError={() => setModalImageMissing(true)}
                    className="max-h-[65vh] w-full object-contain"
                  />
                ) : (
                  <div className="p-8 text-center">
                    <FileBadge2 className="mx-auto h-10 w-10 text-orange-500" />
                    <p className="mt-3 font-display text-lg font-semibold text-ink">
                      Certificate Image Not Yet Added
                    </p>
                    <p className="mt-2 font-mono text-xs text-muted">
                      To display the authentic scan here without generating fake certificates, place
                      your file at{' '}
                      <code className="text-orange-600">
                        public{activeCert.image ?? '/assets/certificates/your-cert.png'}
                      </code>
                    </p>
                  </div>
                )}
              </div>

              <p className="mt-5 text-sm leading-relaxed text-muted">
                {activeCert.verifiedSummary}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
