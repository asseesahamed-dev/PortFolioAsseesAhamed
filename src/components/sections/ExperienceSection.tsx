import { Briefcase, Calendar, Cloud, MapPin } from 'lucide-react';
import { EXPERIENCES } from '../../data/portfolio';
import { GatherText } from '../motion/GatherText';
import { SectionHeading } from '../motion/SectionHeading';

export function ExperienceSection() {
  return (
    <section
      id="experience"
      className="relative scroll-mt-20 border-t border-border bg-white py-20 sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <SectionHeading index="07" label="Experience" icon={Briefcase} />
            <GatherText
              as="h2"
              text="Industry practice & cloud web delivery."
              accent="cloud web delivery"
              className="mt-4 font-display text-3xl font-bold tracking-tight text-ink sm:text-5xl"
            />
          </div>

          <GatherText
            as="p"
            text="Practical internship timeline with editable achievement slots reserved for verified project outcomes."
            delay={0.12}
            className="max-w-md text-sm leading-relaxed text-muted"
          />
        </div>

        <div className="mt-14 space-y-8">
          {EXPERIENCES.map((exp) => (
            <article
              key={exp.id}
              className="relative overflow-hidden rounded-[2.5rem] bg-ink p-8 text-canvas shadow-editorial sm:p-12"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-orange-500/20 blur-3xl"
              />

              <div className="relative grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
                <div className="lg:col-span-5">
                  <span className="inline-flex items-center gap-2 rounded-full border border-orange-500/40 bg-orange-500/15 px-3.5 py-1 font-mono text-[11px] uppercase tracking-widest text-orange-300">
                    <Calendar className="h-3.5 w-3.5" />
                    {exp.period}
                  </span>

                  <h3 className="mt-5 font-display text-3xl font-bold text-white">{exp.role}</h3>
                  <p className="mt-1 font-serif text-2xl italic text-orange-400">{exp.company}</p>

                  <div className="mt-5 flex flex-wrap gap-4 font-mono text-xs text-white/70">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-orange-400" />
                      {exp.mode}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Cloud className="h-3.5 w-3.5 text-orange-400" />
                      {exp.durationLabel}
                    </span>
                  </div>

                  <div className="mt-7 flex flex-wrap gap-2">
                    {exp.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 font-mono text-xs text-white/90"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-6 lg:col-span-7">
                  <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-md">
                    <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-orange-300">
                      Current Scope
                    </p>
                    <ul className="mt-4 space-y-3">
                      {exp.highlights.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-3 text-base leading-relaxed text-white/90"
                        >
                          <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-orange-500" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-3xl border border-dashed border-orange-400/35 bg-orange-500/5 p-6">
                    <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-orange-300">
                      Editable Responsibility Slots
                    </p>
                    <ul className="mt-3 space-y-2 font-mono text-xs leading-relaxed text-white/65">
                      {exp.editablePrompts.map((slot) => (
                        <li key={slot}>• {slot}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
