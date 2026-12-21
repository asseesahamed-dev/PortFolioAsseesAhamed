import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ExternalLink, FolderGit2, Layers, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { PROFILE, PROJECTS } from '../../data/portfolio';
import type { ProjectItem } from '../../types/portfolio';
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference';
import { GatherText } from '../motion/GatherText';
import { SectionHeading } from '../motion/SectionHeading';
import { ProjectStage3D } from '../three/ProjectStage3D';

function ProjectProductFrame({
  project,
  index,
  onInspect,
}: {
  project: ProjectItem;
  index: number;
  onInspect: (project: ProjectItem) => void;
}) {
  const reducedMotion = useReducedMotionPreference();
  const [hovered, setHovered] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const isReversed = index % 2 === 1;

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 7, ry: nx * 9 });
  };

  return (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        setTilt({ rx: 0, ry: 0 });
      }}
      className="group grid grid-cols-1 items-center gap-8 rounded-[2.5rem] border border-border bg-white p-6 shadow-editorial transition hover:border-orange-500/35 sm:p-10 lg:grid-cols-12 lg:gap-12"
    >
      {/* 3D Perspective Stage */}
      <div
        onMouseMove={handleMove}
        className={`[perspective:1100px] lg:col-span-6 ${isReversed ? 'lg:order-2' : 'lg:order-1'}`}
      >
        <div
          className="transition-transform duration-300 ease-out"
          style={{
            transform: reducedMotion
              ? undefined
              : `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          }}
        >
          <ProjectStage3D project={project} hovered={hovered} />
        </div>
      </div>

      {/* Product Narrative */}
      <div className={`lg:col-span-6 ${isReversed ? 'lg:order-1' : 'lg:order-2'}`}>
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-orange-600">
            Project {project.index}
          </span>
          <span className="h-px flex-1 bg-border" />
          <span className="font-mono text-[11px] text-muted">{project.category}</span>
        </div>

        <GatherText
          as="h3"
          text={project.title}
          className="mt-4 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl"
        />
        <p className="mt-1 font-serif text-lg italic text-orange-600">{project.subtitle}</p>

        <GatherText
          as="p"
          text={project.description}
          delay={0.08}
          className="mt-4 text-sm leading-relaxed text-muted sm:text-base"
        />

        {/* Tech Stack */}
        <div className="mt-5 flex flex-wrap gap-2">
          {project.stack.map((tech) => (
            <span
              key={tech}
              className="rounded-full border border-border bg-canvas px-3 py-1 font-mono text-[11px] text-ink"
            >
              {tech}
            </span>
          ))}
        </div>

        {/* Actions */}
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onInspect(project)}
            data-cursor="Inspect"
            className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 font-display text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-orange-500"
          >
            Explore Showcase <ArrowUpRight className="h-4 w-4" />
          </button>

          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-orange-500/40 bg-orange-50 px-5 py-3 font-display text-xs font-semibold uppercase tracking-wider text-orange-700 transition hover:bg-orange-500 hover:text-white"
            >
              {project.liveLabel ?? 'Live Demo'} <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}

          {project.githubUrl ? (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-3 font-mono text-xs text-ink transition hover:border-ink"
            >
              <FolderGit2 className="h-4 w-4" /> GitHub
            </a>
          ) : (
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noopener noreferrer"
              title="Add specific repository URL in src/data/portfolio.ts"
              className="inline-flex items-center gap-2 rounded-full border border-dashed border-border px-4 py-3 font-mono text-[11px] text-muted transition hover:border-orange-500 hover:text-ink"
            >
              <FolderGit2 className="h-3.5 w-3.5" /> GitHub Profile
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export function ProjectShowcaseSection() {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  useEffect(() => {
    if (!selectedProject) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedProject]);

  return (
    <section id="projects" className="relative scroll-mt-20 border-t border-border bg-alabaster/50 py-20 sm:py-28 lg:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <SectionHeading index="04" label="Project Showcase" icon={Layers} />
            <GatherText
              as="h2"
              text="Engineered builds across AI, signal & SQL tooling."
              accent="AI, signal & SQL tooling"
              className="mt-4 font-display text-3xl font-bold tracking-tight text-ink sm:text-5xl"
            />
          </div>

          <GatherText
            as="p"
            text="Interactive 3D product showcases presenting real architecture, stack decisions, and verified capabilities—without invented metrics."
            delay={0.12}
            className="max-w-md text-sm leading-relaxed text-muted"
          />
        </div>

        <div className="mt-14 space-y-10">
          {PROJECTS.map((project, idx) => (
            <ProjectProductFrame
              key={project.id}
              project={project}
              index={idx}
              onInspect={setSelectedProject}
            />
          ))}
        </div>
      </div>

      {/* Expandable Case Study Showcase Modal */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[95] flex items-center justify-center bg-ink/70 p-4 backdrop-blur-md sm:p-6"
            data-lenis-prevent
            onClick={() => setSelectedProject(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.97 }}
              transition={{ duration: 0.28 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="project-modal-title"
              className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[2rem] border border-border bg-white p-6 shadow-editorial sm:p-10"
              data-lenis-prevent
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="font-mono text-xs uppercase tracking-[0.22em] text-orange-600">
                    {selectedProject.index} · {selectedProject.category}
                  </span>
                  <h3
                    id="project-modal-title"
                    className="mt-2 font-display text-2xl font-bold text-ink sm:text-3xl"
                  >
                    {selectedProject.title}
                  </h3>
                  <p className="font-serif text-lg italic text-orange-600">
                    {selectedProject.subtitle}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  aria-label="Close project details"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-ink transition hover:border-orange-500 hover:text-orange-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-6">
                <ProjectStage3D project={selectedProject} hovered forceMount />
              </div>

              <p className="mt-6 text-base leading-relaxed text-muted">
                {selectedProject.description}
              </p>

              <div className="mt-6">
                <h4 className="font-mono text-xs uppercase tracking-[0.2em] text-ink">
                  Key Features &amp; Scope
                </h4>
                <ul className="mt-3 space-y-2.5">
                  {selectedProject.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-3 text-sm leading-relaxed text-muted"
                    >
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-orange-500" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6">
                <h4 className="font-mono text-xs uppercase tracking-[0.2em] text-ink">
                  Technology Stack
                </h4>
                <div className="mt-3 flex flex-wrap gap-2">
                  {selectedProject.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-border bg-canvas px-3.5 py-1.5 font-mono text-xs text-ink"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {selectedProject.placeholderNotes && selectedProject.placeholderNotes.length > 0 && (
                <div className="mt-6 rounded-2xl border border-dashed border-orange-500/40 bg-orange-50/50 p-4">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-orange-700">
                    Editable Portfolio Placeholders
                  </p>
                  <ul className="mt-2 space-y-1 font-mono text-xs text-muted">
                    {selectedProject.placeholderNotes.map((note) => (
                      <li key={note}>• {note}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-border pt-6">
                {selectedProject.liveUrl && (
                  <a
                    href={selectedProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-6 py-3 font-display text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-orange-600"
                  >
                    {selectedProject.liveLabel ?? 'Open Live Demo'}{' '}
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}
                <a
                  href={selectedProject.githubUrl ?? PROFILE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-ink/20 px-6 py-3 font-display text-xs font-semibold uppercase tracking-wider text-ink transition hover:border-orange-500 hover:text-orange-600"
                >
                  <FolderGit2 className="h-4 w-4" />
                  {selectedProject.githubUrl ? 'View Repository' : 'GitHub Profile'}
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
