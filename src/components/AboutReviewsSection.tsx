"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Award,
  Github,
  Globe2,
  Linkedin,
  ShieldCheck,
  Star,
} from "lucide-react";
import type { ProfileData } from "@/types/portfolio";

interface AboutReviewsSectionProps {
  profile: ProfileData;
}

export function AboutReviewsSection({ profile }: AboutReviewsSectionProps) {
  return (
    <section id="about" className="border-b border-[var(--border)] py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-7"
          >
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)]">
              05 // About &amp; Verification
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.025em] text-[var(--fg)] sm:text-4xl">
              Pragmatic engineering built on{" "}
              <span className="font-serif font-normal italic text-[var(--accent)]">
                reliability &amp; trust
              </span>
              .
            </h2>

            <div className="mt-6 space-y-4 text-base leading-relaxed text-[var(--fg-muted)]">
              {profile.aboutNarrative.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5">
                <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--accent)]">
                  <Globe2 className="h-3.5 w-3.5" />
                  <span>Languages</span>
                </div>
                <div className="mt-4 space-y-3">
                  {profile.languages.map((lang) => (
                    <div
                      key={lang.name}
                      className="flex items-center justify-between gap-4 border-b border-[var(--border)] pb-2.5 last:border-b-0 last:pb-0"
                    >
                      <div className="flex shrink-0 items-center gap-2.5">
                        <span className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--fg)]">
                          {lang.code}
                        </span>
                        <span className="text-sm font-medium text-[var(--fg)]">
                          {lang.name}
                        </span>
                      </div>
                      <span className="text-right font-mono text-xs text-[var(--fg-muted)]">
                        {lang.level}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5">
                <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--accent)]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Core Strengths</span>
                </div>
                <ul className="mt-4 space-y-2 text-xs leading-relaxed text-[var(--fg-muted)]">
                  <li className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                    End-to-End Platform &amp; API Ownership
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                    Backend Team Leadership &amp; Code Reviews
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                    Bilingual Arabic (RTL) &amp; English Architecture
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                    Clear Client &amp; Stakeholder Communication
                  </li>
                </ul>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, delay: 0.08 }}
            className="space-y-4 lg:col-span-5"
          >
            {/* Mostaql Reviews Feature Card */}
            <div
              className="relative overflow-hidden rounded-2xl border border-[var(--accent-border)] bg-[var(--bg-elevated)] p-6 sm:p-7"
              style={{ boxShadow: "var(--shadow-card)" }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-16 -right-16 h-44 w-44 rounded-full bg-[var(--accent)] opacity-[0.12] blur-3xl"
              />

              <div className="relative">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 py-1 font-mono text-[11px] font-medium text-[var(--accent)]">
                    <Award className="h-3.5 w-3.5" />
                    VERIFIED CLIENT REVIEWS
                  </span>
                  <div className="flex items-center gap-0.5 text-[var(--accent)]" aria-hidden="true">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                </div>

                <h3 className="mt-5 text-xl font-semibold tracking-tight text-[var(--fg)]">
                  Independent Track Record on Mostaql
                </h3>

                <p className="mt-2.5 text-sm leading-relaxed text-[var(--fg-muted)]">
                  Alongside full-time senior engineering roles, I have delivered custom Laravel
                  SaaS platforms, APIs, and AI integrations to direct clients since{" "}
                  <strong className="font-medium text-[var(--fg)]">July 2019</strong>. Inspect
                  my verified client ratings directly on Mostaql.
                </p>

                <a
                  href={profile.mostaqlUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--fg)] px-5 py-3 text-sm font-medium text-[var(--bg)] transition-opacity hover:opacity-90"
                >
                  <span>Check Out My Reviews on Mostaql</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </div>

            {/* LinkedIn & GitHub Verification Cards */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg)] text-[var(--accent)]">
                      <Linkedin className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[var(--fg)]">LinkedIn</p>
                      <p className="font-mono text-[11px] text-[var(--fg-faint)]">
                        /in/malek-sayed-ahmed
                      </p>
                    </div>
                  </div>

                  <a
                    href={profile.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--border-strong)] px-3.5 py-1.5 text-xs font-medium text-[var(--fg)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    <span>Connect</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>

              {profile.githubUrl && (
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg)] text-[var(--accent)]">
                        <Github className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[var(--fg)]">GitHub</p>
                        <p className="font-mono text-[11px] text-[var(--fg-faint)]">
                          @maleksayedahmed
                        </p>
                      </div>
                    </div>

                    <a
                      href={profile.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-[var(--border-strong)] px-3.5 py-1.5 text-xs font-medium text-[var(--fg)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                      <span>Explore</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
