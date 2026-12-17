"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ImageIcon, Layers } from "lucide-react";
import { ArchitectureDiagram } from "@/components/ArchitectureDiagram";
import { TiltSpotlightCard } from "@/components/TiltSpotlightCard";
import { cn } from "@/lib/utils";
import type { ProjectCategory, ProjectItem } from "@/types/portfolio";

const CATEGORIES: ProjectCategory[] = [
  "All",
  "Healthcare & AI",
  "SaaS & Platforms",
  "CRM & Business",
  "Mobile & APIs",
  "IoT & DevTools",
];

interface WorkSectionProps {
  projects: ProjectItem[];
}

export function WorkSection({ projects }: WorkSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<ProjectCategory>("All");

  const visibleProjects = projects.filter((p) => p.isPublished);
  const filteredProjects =
    selectedCategory === "All"
      ? visibleProjects
      : visibleProjects.filter(
          (p) => p.category === selectedCategory || p.tags.includes(selectedCategory)
        );

  return (
    <section id="work" className="border-b border-[var(--border)] py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Section Header */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)]">
              01 // Real Production Systems &amp; Case Studies
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.025em] text-[var(--fg)] sm:text-4xl">
              Production systems shipped{" "}
              <span className="font-serif font-normal italic text-[var(--accent)]">
                end to end
              </span>
              .
            </h2>
          </div>

          <p className="max-w-md text-sm leading-relaxed text-[var(--fg-muted)]">
            Real platforms built from the ground up — with real product screens, domain models,
            and architecture details. Open any project to explore its full dedicated case study.
          </p>
        </div>

        {/* Category Filters */}
        <div
          role="tablist"
          aria-label="Filter projects by domain"
          className="mt-9 flex flex-wrap gap-2"
        >
          {CATEGORIES.map((category) => {
            const isSelected = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedCategory(category)}
                className={cn(
                  "relative rounded-full border px-4 py-2 text-xs font-medium transition-colors",
                  isSelected
                    ? "border-[var(--accent)] text-[var(--fg)]"
                    : "border-[var(--border)] bg-[var(--bg-elevated)]/60 text-[var(--fg-muted)] hover:border-[var(--border-strong)] hover:text-[var(--fg)]"
                )}
              >
                {isSelected && (
                  <motion.span
                    layoutId="work-filter-pill"
                    className="absolute inset-0 -z-10 rounded-full bg-[var(--accent-soft)]"
                    transition={{ type: "spring", stiffness: 360, damping: 32 }}
                  />
                )}
                {category}
              </button>
            );
          })}
        </div>

        {/* Project Cards Grid */}
        <motion.div layout className="mt-10 grid gap-6 md:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project) => (
              <motion.div
                key={project.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.38 }}
              >
                <TiltSpotlightCard className="group flex h-full flex-col rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] transition-colors duration-300 hover:border-[var(--accent-border)] focus-within:ring-2 focus-within:ring-[var(--accent)]">
                  {/* Visual Preview Area: Real Screenshot OR Custom Architecture Schematic */}
                  <div className="relative h-56 overflow-hidden border-b border-[var(--border)] bg-[var(--bg-subtle)]/80">
                    {project.coverImage ? (
                      <>
                        <Image
                          src={project.coverImage}
                          alt={project.title}
                          fill
                          sizes="(max-width: 768px) 100vw, 540px"
                          className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090b0f]/80 via-[#090b0f]/15 to-[#090b0f]/45"
                        />
                        <div className="absolute top-3 right-3 left-3 z-20 flex items-center justify-between gap-2">
                          <span className="rounded-full border border-white/15 bg-black/55 px-2.5 py-1 font-mono text-[10px] font-medium text-white/90 backdrop-blur-md">
                            SYS-{project.index}
                          </span>
                          <span className="rounded-full border border-[#d8a657]/45 bg-black/60 px-2.5 py-1 font-mono text-[10px] font-medium text-[#e9c585] backdrop-blur-md">
                            {project.highlightMetric.value}
                          </span>
                        </div>
                        {project.gallery.length > 0 && (
                          <div className="absolute right-3 bottom-3 z-20 inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/60 px-2.5 py-1 font-mono text-[10px] text-white/90 backdrop-blur-md">
                            <ImageIcon className="h-3 w-3 text-[#d8a657]" />
                            <span>
                              {project.gallery.length}{" "}
                              {project.gallery.length === 1 ? "Screen" : "Screens"}
                            </span>
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="h-full p-3">
                        <div className="flex items-center justify-between px-1 pb-1">
                          <span className="font-mono text-[11px] font-medium text-[var(--fg-faint)]">
                            SYS-{project.index}
                          </span>
                          <span className="rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[10px] font-medium text-[var(--accent)]">
                            {project.highlightMetric.value}
                          </span>
                        </div>
                        <div className="h-[176px] w-full text-[var(--fg)] transition-transform duration-500 group-hover:scale-[1.015]">
                          <ArchitectureDiagram variant={project.diagram} />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Card Body */}
                  <article className="relative flex flex-1 flex-col p-6">
                    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 font-mono text-[11px] text-[var(--fg-faint)]">
                      <span className="inline-flex flex-wrap items-center gap-1.5 text-[var(--fg-muted)]">
                        <span className="font-semibold text-[var(--fg)]">
                          {project.organization}
                        </span>
                        <span>·</span>
                        <span>{project.location}</span>
                      </span>
                      <span className="shrink-0">{project.period}</span>
                    </div>

                    <h3 className="mt-3 text-xl font-semibold tracking-tight text-[var(--fg)] transition-colors group-hover:text-[var(--accent)]">
                      {project.title}
                    </h3>

                    <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[var(--fg-muted)]">
                      {project.summary}
                    </p>

                    {/* Tech Stack */}
                    <div className="mt-5 flex flex-wrap gap-1.5">
                      {project.stack.slice(0, 5).map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md border border-[var(--border)] bg-[var(--bg)]/70 px-2.5 py-1 font-mono text-[11px] text-[var(--fg-muted)]"
                        >
                          {tech}
                        </span>
                      ))}
                      {project.stack.length > 5 && (
                        <span className="rounded-md border border-[var(--border)] px-2 py-1 font-mono text-[11px] text-[var(--fg-faint)]">
                          +{project.stack.length - 5}
                        </span>
                      )}
                    </div>

                    {/* Dedicated Page Link (stretches cleanly over card) */}
                    <div className="mt-5 flex items-center justify-between border-t border-[var(--border)] pt-4">
                      <Link
                        href={`/projects/${project.slug}`}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--fg)] transition-colors after:absolute after:inset-0 group-hover:text-[var(--accent)] focus:outline-none"
                      >
                        <Layers className="h-3.5 w-3.5" />
                        <span>Open Full Case Study</span>
                      </Link>
                      <ArrowUpRight className="h-4 w-4 text-[var(--fg-muted)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)]" />
                    </div>
                  </article>
                </TiltSpotlightCard>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
