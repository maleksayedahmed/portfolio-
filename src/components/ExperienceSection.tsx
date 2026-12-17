"use client";

import React from "react";
import { motion } from "framer-motion";
import { Briefcase, GraduationCap, MapPin } from "lucide-react";
import type { ExperienceItem, ProfileData } from "@/types/portfolio";

const FOOTPRINT = [
  { city: "Abu Dhabi", country: "UAE", role: "Senior Backend · UCG" },
  { city: "Riyadh", country: "Saudi Arabia", role: "Backend · Futuresword" },
  { city: "Cairo", country: "Egypt", role: "Team Lead · Pickchance" },
  { city: "Muscat", country: "Oman", role: "Backend · Future Technomedia" },
  { city: "Gaza", country: "Palestine", role: "IoT & Backend Foundations" },
];

interface ExperienceSectionProps {
  experiences: ExperienceItem[];
  profile: ProfileData;
}

export function ExperienceSection({
  experiences,
  profile,
}: ExperienceSectionProps) {
  const featuredRoles = experiences.filter((e) => e.featured);
  const foundationRoles = experiences.filter((e) => !e.featured);

  return (
    <section id="experience" className="border-b border-[var(--border)] py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Header */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)]">
              03 // Career Trajectory
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.025em] text-[var(--fg)] sm:text-4xl">
              Five years building across{" "}
              <span className="font-serif font-normal italic text-[var(--accent)]">
                MENA &amp; remote teams
              </span>
              .
            </h2>
          </div>

          <p className="max-w-md text-sm leading-relaxed text-[var(--fg-muted)]">
            From foundational IoT &amp; PHP roles to leading a B2B backend squad in Cairo,
            shipping travel &amp; healthcare platforms in Riyadh, and independently owning full
            platform architecture in Abu Dhabi.
          </p>
        </div>

        {/* Regional Footprint Ribbon */}
        <div className="mt-10 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
          {FOOTPRINT.map((place, idx) => (
            <div
              key={place.city}
              className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)]/75 px-4 py-3"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--fg)]">
                  <MapPin className="h-3 w-3 text-[var(--accent)]" />
                  {place.city}
                </span>
                <span className="font-mono text-[10px] text-[var(--fg-faint)]">
                  0{idx + 1}
                </span>
              </div>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-[var(--fg-faint)]">
                {place.country}
              </p>
              <p className="mt-1.5 text-[11px] text-[var(--fg-muted)]">{place.role}</p>
            </div>
          ))}
        </div>

        {/* Featured Senior & Core Experience Ledger */}
        <div className="mt-12 divide-y divide-[var(--border)] overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)]">
          {featuredRoles.map((exp, idx) => (
            <motion.div
              key={exp.id}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.05 }}
              className="grid gap-6 p-6 sm:p-8 lg:grid-cols-12"
            >
              <div className="lg:col-span-4">
                <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1 font-mono text-[11px] text-[var(--fg-muted)]">
                  {idx === 0 && (
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--live)]" />
                  )}
                  <span>{exp.period}</span>
                </div>

                <h3 className="mt-3.5 text-xl font-semibold tracking-tight text-[var(--fg)]">
                  {exp.role}
                </h3>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-[var(--accent)]">
                  <Briefcase className="h-3.5 w-3.5" />
                  <span>{exp.company}</span>
                </p>
                <p className="mt-1 font-mono text-xs text-[var(--fg-faint)]">
                  {exp.location}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {exp.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-[var(--border)] bg-[var(--bg)]/80 px-2 py-0.5 font-mono text-[10.5px] text-[var(--fg-muted)]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-8">
                <p className="text-sm font-medium leading-relaxed text-[var(--fg)]">
                  {exp.summary}
                </p>

                <ul className="mt-4 space-y-2.5">
                  {exp.highlights.map((bullet) => (
                    <li
                      key={bullet}
                      className="flex items-start gap-3 text-sm leading-relaxed text-[var(--fg-muted)]"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]"
                      />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Earlier Foundations & Freelancing Grid */}
        {foundationRoles.length > 0 && (
          <div className="mt-8">
            <p className="mb-4 font-mono text-xs uppercase tracking-[0.14em] text-[var(--fg-faint)]">
              Foundations, IoT &amp; Continuous Freelancing
            </p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {foundationRoles.map((exp) => (
                <div
                  key={exp.id}
                  className="flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)]/70 p-5 transition-colors hover:border-[var(--border-strong)]"
                >
                  <span className="font-mono text-[10.5px] text-[var(--accent)]">
                    {exp.period}
                  </span>
                  <h4 className="mt-2 text-sm font-semibold text-[var(--fg)]">
                    {exp.role}
                  </h4>
                  <p className="mt-0.5 text-xs font-medium text-[var(--fg-muted)]">
                    {exp.company}
                  </p>
                  <p className="mt-2.5 flex-1 text-xs leading-relaxed text-[var(--fg-faint)]">
                    {exp.summary}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-1">
                    {exp.stack.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="rounded border border-[var(--border)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--fg-muted)]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Education Architectural Banner */}
        <div className="mt-8 rounded-2xl border border-[var(--accent-border)] bg-[var(--accent-soft)]/50 p-6 sm:p-7">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--accent-border)] bg-[var(--bg-elevated)] text-[var(--accent)]">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--accent)]">
                  Education · {profile.education.period}
                </p>
                <h3 className="mt-1 text-lg font-semibold text-[var(--fg)]">
                  {profile.education.degree}
                </h3>
                <p className="text-sm text-[var(--fg-muted)]">
                  {profile.education.institution} · {profile.education.location}
                </p>
              </div>
            </div>
            <p className="max-w-sm text-xs leading-relaxed text-[var(--fg-muted)] sm:text-right">
              {profile.education.focus}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
