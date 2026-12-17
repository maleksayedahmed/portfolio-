"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Calendar,
  CheckCircle2,
  Github,
  Layers,
  MapPin,
  Maximize2,
  X,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { ArchitectureDiagram } from "@/components/ArchitectureDiagram";
import type { ProfileData, ProjectImage, ProjectItem } from "@/types/portfolio";

interface ProjectDetailViewProps {
  project: ProjectItem;
  profile: ProfileData;
  prevProject: ProjectItem | null;
  nextProject: ProjectItem | null;
}

export function ProjectDetailView({
  project,
  profile,
  prevProject,
  nextProject,
}: ProjectDetailViewProps) {
  const images: ProjectImage[] =
    project.gallery.length > 0
      ? project.gallery
      : project.coverImage
        ? [{ src: project.coverImage, alt: project.title }]
        : [];

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
    };
    if (lightboxOpen) {
      window.addEventListener("keydown", onKeyDown);
    }
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxOpen]);

  const activeImage = images[activeImageIdx] ?? null;

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)]">
      <Navbar profile={profile} />

      <main className="pt-24 pb-20 sm:pt-28">
        {/* Top Breadcrumb & Hero */}
        <section className="relative overflow-hidden border-b border-[var(--border)] pb-14">
          <div
            aria-hidden="true"
            className="bg-architectural-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_top,black_20%,transparent_78%)]"
          />

          <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <Link
                href="/#work"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-1.5 text-xs font-medium text-[var(--fg-muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--fg)]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to All Projects</span>
              </Link>

              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                <span className="rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-1 text-[var(--fg-muted)]">
                  SYS-{project.index} {"//"} {project.category.toUpperCase()}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 py-1 text-[var(--accent)]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--live)]" />
                  {project.status}
                </span>
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="mt-8"
            >
              <h1 className="max-w-4xl text-3xl font-semibold leading-[1.08] tracking-[-0.03em] text-[var(--fg)] sm:text-5xl">
                {project.title}
              </h1>
              <p className="mt-4 max-w-3xl text-base leading-relaxed text-[var(--fg-muted)] sm:text-lg">
                {project.subtitle}
              </p>

              {/* Metadata & Live Action Row */}
              <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-6">
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[var(--fg-muted)]">
                  <span className="inline-flex items-center gap-1.5">
                    <Briefcase className="h-3.5 w-3.5 text-[var(--accent)]" />
                    <strong className="font-medium text-[var(--fg)]">
                      {project.organization}
                    </strong>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-[var(--accent)]" />
                    <span>{project.location}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono">
                    <Calendar className="h-3.5 w-3.5 text-[var(--accent)]" />
                    <span>{project.period}</span>
                  </span>
                  <span className="rounded-md border border-[var(--border)] bg-[var(--bg-elevated)] px-2.5 py-1 font-mono text-[11px] text-[var(--fg)]">
                    {project.role}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {project.externalUrl && (
                    <a
                      href={project.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-[var(--fg)] px-5 py-2.5 text-xs font-medium text-[var(--bg)] transition-opacity hover:opacity-90"
                    >
                      <span>{project.externalLabel || "Visit Live Project"}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2.5 text-xs font-medium text-[var(--fg)] hover:border-[var(--accent)]"
                    >
                      <Github className="h-3.5 w-3.5" />
                      <span>Repository</span>
                    </a>
                  )}
                </div>
              </div>
            </motion.div>

            {/* Key Project Metrics */}
            {project.metrics.length > 0 && (
              <div className="mt-8 grid grid-cols-2 divide-y divide-[var(--border)] overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
                {project.metrics.map((m) => (
                  <div key={m.label} className="p-4 sm:p-5">
                    <p className="font-serif text-2xl text-[var(--fg)] sm:text-3xl">
                      {m.value}
                    </p>
                    <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-[var(--fg-faint)]">
                      {m.label}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Visual Showcase: Real Screenshots Gallery + Architecture Schematic */}
        <section className="mx-auto max-w-6xl px-5 pt-12 sm:px-8">
          {activeImage && (
            <div className="mb-10">
              <div className="flex items-center justify-between pb-3">
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--accent)]">
                  Product Screens &amp; Visual Proof
                </p>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-1 font-mono text-[11px] text-[var(--fg-muted)] hover:border-[var(--accent)] hover:text-[var(--fg)]"
                >
                  <Maximize2 className="h-3 w-3" />
                  <span>Zoom Fullscreen</span>
                </button>
              </div>

              <div
                onClick={() => setLightboxOpen(true)}
                className="group relative aspect-[16/9] w-full cursor-zoom-in overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[#0f1218]"
                style={{ boxShadow: "var(--shadow-card)" }}
              >
                <Image
                  src={activeImage.src}
                  alt={activeImage.alt}
                  fill
                  priority
                  sizes="(max-width: 1200px) 100vw, 1100px"
                  className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.015]"
                />
              </div>

              {activeImage.caption && (
                <p className="mt-3 text-xs leading-relaxed text-[var(--fg-muted)]">
                  {activeImage.caption}
                </p>
              )}

              {images.length > 1 && (
                <div className="mt-4 flex flex-wrap gap-3">
                  {images.map((img, idx) => (
                    <button
                      key={img.src}
                      type="button"
                      onClick={() => setActiveImageIdx(idx)}
                      className={`relative h-20 w-36 overflow-hidden rounded-xl border transition-all ${
                        idx === activeImageIdx
                          ? "border-[var(--accent)] ring-2 ring-[var(--accent-soft)]"
                          : "border-[var(--border)] opacity-70 hover:opacity-100"
                      }`}
                    >
                      <Image
                        src={img.src}
                        alt={img.alt}
                        fill
                        sizes="144px"
                        className="object-cover object-top"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Main 12-Column Editorial Breakdown */}
          <div className="grid gap-10 lg:grid-cols-12">
            {/* Left Deep Dive */}
            <div className="space-y-10 lg:col-span-8">
              {/* Overview */}
              <div>
                <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)]">
                  01 // System Overview
                </h2>
                <div className="mt-4 space-y-4 text-base leading-relaxed text-[var(--fg-muted)]">
                  {(project.overview.length > 0 ? project.overview : [project.summary]).map(
                    (para) => (
                      <p key={para}>{para}</p>
                    )
                  )}
                </div>
              </div>

              {/* System Architecture Diagram */}
              <div>
                <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)]">
                  <Layers className="h-3.5 w-3.5" />
                  <span>02 // System Architecture Schematic</span>
                </div>
                <div className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5">
                  <div className="h-56 w-full text-[var(--fg)] sm:h-64">
                    <ArchitectureDiagram variant={project.diagram} />
                  </div>
                </div>
              </div>

              {/* Challenge */}
              {project.challenge && (
                <div className="rounded-2xl border border-[var(--accent-border)] bg-[var(--accent-soft)]/50 p-6">
                  <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)]">
                    03 // Core Engineering Challenge
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--fg)]">
                    {project.challenge}
                  </p>
                </div>
              )}

              {/* Architecture Execution */}
              {project.architecture.length > 0 && (
                <div>
                  <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)]">
                    04 // Architecture &amp; Technical Execution
                  </h2>
                  <ul className="mt-4 space-y-3">
                    {project.architecture.map((point, idx) => (
                      <li
                        key={point}
                        className="flex gap-3.5 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4 text-sm leading-relaxed text-[var(--fg)]"
                      >
                        <span className="mt-0.5 font-mono text-xs font-semibold text-[var(--accent)]">
                          0{idx + 1}
                        </span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Key Features */}
              {project.features.length > 0 && (
                <div>
                  <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)]">
                    05 // Key Capabilities &amp; Modules
                  </h2>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {project.features.map((feat) => (
                      <div
                        key={feat}
                        className="flex items-start gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)]/80 p-3.5 text-xs leading-relaxed text-[var(--fg)]"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Sticky Engineering Specs Rail */}
            <aside className="space-y-5 lg:col-span-4">
              <div className="sticky top-24 space-y-5">
                {/* Tech Stack Card */}
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6">
                  <p className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--accent)]">
                    Technology Stack
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-1.5 font-mono text-xs text-[var(--fg)]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Deliverables */}
                {project.deliverables.length > 0 && (
                  <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6">
                    <p className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--accent)]">
                      Key Deliverables
                    </p>
                    <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-[var(--fg-muted)]">
                      {project.deliverables.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                          <span className="text-[var(--fg)]">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Direct CTA Card */}
                <div className="rounded-2xl border border-[var(--accent-border)] bg-[var(--accent-soft)] p-6">
                  <p className="text-base font-semibold text-[var(--fg)]">
                    Building a similar platform?
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--fg-muted)]">
                    Let&apos;s talk architecture, API design, or full-stack engineering for your
                    team.
                  </p>
                  <Link
                    href="/#contact"
                    className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--fg)] px-4 py-2.5 text-xs font-medium text-[var(--bg)] transition-opacity hover:opacity-90"
                  >
                    <span>Start a Conversation</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </aside>
          </div>

          {/* Previous / Next Project Navigation */}
          {(prevProject || nextProject) && (
            <nav
              aria-label="Adjacent case studies"
              className="mt-16 grid gap-4 border-t border-[var(--border)] pt-10 sm:grid-cols-2"
            >
              {prevProject ? (
                <Link
                  href={`/projects/${prevProject.slug}`}
                  className="group rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 transition-colors hover:border-[var(--accent-border)]"
                >
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[var(--fg-faint)]">
                    <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
                    Previous Project
                  </span>
                  <p className="mt-2 text-lg font-semibold text-[var(--fg)] group-hover:text-[var(--accent)]">
                    {prevProject.title}
                  </p>
                  <p className="mt-1 text-xs text-[var(--fg-muted)]">
                    {prevProject.category} · {prevProject.period}
                  </p>
                </Link>
              ) : (
                <div />
              )}

              {nextProject && (
                <Link
                  href={`/projects/${nextProject.slug}`}
                  className="group rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 text-right transition-colors hover:border-[var(--accent-border)]"
                >
                  <span className="inline-flex items-center justify-end gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[var(--fg-faint)]">
                    Next Project
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                  <p className="mt-2 text-lg font-semibold text-[var(--fg)] group-hover:text-[var(--accent)]">
                    {nextProject.title}
                  </p>
                  <p className="mt-1 text-xs text-[var(--fg-muted)]">
                    {nextProject.category} · {nextProject.period}
                  </p>
                </Link>
              )}
            </nav>
          )}
        </section>
      </main>

      {/* Fullscreen Image Lightbox */}
      <AnimatePresence>
        {lightboxOpen && activeImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/90 p-4 backdrop-blur-md sm:p-8"
            role="dialog"
            aria-modal="true"
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close fullscreen image"
              className="absolute top-5 right-5 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white hover:border-[#d8a657]"
            >
              <X className="h-5 w-5" />
            </button>
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[88vh] w-full max-w-6xl overflow-hidden rounded-2xl border border-white/15 bg-[#0a0c10]"
            >
              <div className="relative aspect-[16/10] w-full">
                <Image
                  src={activeImage.src}
                  alt={activeImage.alt}
                  fill
                  sizes="95vw"
                  className="object-contain"
                />
              </div>
              {activeImage.caption && (
                <p className="border-t border-white/10 bg-black/75 px-5 py-3 text-center text-xs text-white/85">
                  {activeImage.caption}
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
