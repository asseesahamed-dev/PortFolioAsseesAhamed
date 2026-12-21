import { motion } from 'framer-motion';
import { Atom, Cpu, Database, Globe, Terminal, Wrench } from 'lucide-react';
import { useState } from 'react';
import { SKILL_GROUPS } from '../../data/portfolio';
import { GatherText } from '../motion/GatherText';
import { SectionHeading } from '../motion/SectionHeading';
import { TechnicalUniverseScene } from '../three/TechnicalUniverseScene';

const GROUP_ICONS: Record<string, typeof Cpu> = {
  programming: Terminal,
  web: Globe,
  database: Database,
  'ai-ml': Atom,
  tools: Wrench,
};

const CORE_CONCEPTS = ['OOP', 'DBMS', 'Data Structures', 'Computer Networks'];

export function TechnicalUniverseSection() {
  const [activeGroupId, setActiveGroupId] = useState(SKILL_GROUPS[0].id);
  const activeGroup = SKILL_GROUPS.find((g) => g.id === activeGroupId) ?? SKILL_GROUPS[0];

  return (
    <section id="skills" className="relative scroll-mt-20 border-t border-border bg-canvas py-20 sm:py-28 lg:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <SectionHeading index="03" label="Technical Universe" icon={Cpu} />
            <GatherText
              as="h2"
              text="An interactive constellation of core technologies."
              accent="core technologies"
              className="mt-4 font-display text-3xl font-bold tracking-tight text-ink sm:text-5xl"
            />
          </div>

          <GatherText
            as="p"
            text="Select any orbital domain in the 3D scene or filter bar to inspect technologies across systems programming, full-stack web, databases, and applied AI."
            delay={0.12}
            className="max-w-md text-sm leading-relaxed text-muted"
          />
        </div>

        {/* Category Orbit Pills */}
        <div
          role="tablist"
          aria-label="Technology categories"
          className="mt-10 flex flex-wrap gap-2.5"
        >
          {SKILL_GROUPS.map((group) => {
            const Icon = GROUP_ICONS[group.id] ?? Cpu;
            const active = group.id === activeGroupId;
            return (
              <button
                key={group.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setActiveGroupId(group.id)}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 font-display text-sm font-medium transition ${
                  active
                    ? 'border-[#121212] bg-[#121212] text-white shadow-editorial'
                    : 'border-[#E5E0D8] bg-white text-[#121212] hover:border-[#FF5A1F] hover:text-[#E0440C]'
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? 'text-orange-400' : 'text-orange-500'}`} />
                {group.label}
              </button>
            );
          })}
        </div>

        {/* 3D Orbital Canvas + Spatial Technology Inspector */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
          <div className="lg:col-span-6">
            <TechnicalUniverseScene
              activeGroupId={activeGroupId}
              onSelectGroup={setActiveGroupId}
            />
          </div>

          <div className="flex flex-col justify-between rounded-[2rem] border border-border bg-white p-7 shadow-editorial sm:p-9 lg:col-span-6">
            <div>
              <div className="flex items-center justify-between gap-4">
                <span className="rounded-full bg-orange-50 px-3.5 py-1 font-mono text-[11px] font-medium uppercase tracking-widest text-orange-600">
                  {activeGroup.label}
                </span>
                <span className="font-mono text-xs text-muted">
                  {activeGroup.items.length} technologies
                </span>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-muted">{activeGroup.tagline}</p>

              <motion.div
                key={activeGroup.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2"
              >
                {activeGroup.items.map((tech) => (
                  <div
                    key={tech.name}
                    className="group rounded-2xl border border-border/80 bg-canvas/70 p-4 transition hover:-translate-y-0.5 hover:border-orange-500/45 hover:bg-white hover:shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display text-base font-semibold text-ink group-hover:text-orange-600">
                        {tech.name}
                      </span>
                      <span className="h-2 w-2 rounded-full bg-orange-500/40 transition group-hover:bg-orange-500" />
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted">{tech.context}</p>
                  </div>
                ))}
              </motion.div>
            </div>

            {/* Core CS Concepts Strip (from Resume) */}
            <div className="mt-8 border-t border-border pt-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
                Core Computer Science Foundations
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {CORE_CONCEPTS.map((concept) => (
                  <span
                    key={concept}
                    className="rounded-full border border-border bg-alabaster/70 px-3.5 py-1.5 font-mono text-xs text-ink"
                  >
                    {concept}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
