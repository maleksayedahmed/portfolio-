"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import gsap from "gsap";
import {
  ArrowDownRight,
  ArrowUpRight,
  Download,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Star,
} from "lucide-react";
import { AmbientMeshCanvas } from "@/components/AmbientMeshCanvas";
import type { ProfileData } from "@/types/portfolio";

const ease = [0.22, 1, 0.36, 1] as const;

interface HeroSectionProps {
  profile: ProfileData;
}

function AnimatedMetricValue({
  fallback,
  target,
  suffix = "",
}: {
  fallback: string;
  target?: number;
  suffix?: string;
}) {
  const [display, setDisplay] = useState(fallback);
  const elRef = useRef<HTMLParagraphElement | null>(null);

  useEffect(() => {
    if (typeof target !== "number") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const obj = { val: 0 };
    const tween = gsap.to(obj, {
      val: target,
      duration: 1.4,
      delay: 0.35,
      ease: "power2.out",
      onUpdate: () => {
        setDisplay(`${Math.round(obj.val)}${suffix}`);
      },
    });
    return () => {
      tween.kill();
    };
  }, [target, suffix]);

  return (
    <p
      ref={elRef}
      className="font-serif text-3xl tracking-tight text-[var(--fg)] sm:text-[2.1rem]"
    >
      {display}
    </p>
  );
}

export function HeroSection({ profile }: HeroSectionProps) {
  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-[var(--border)] pt-28 pb-16 sm:pt-32 sm:pb-24"
    >
      {/* Interactive constellation canvas + architectural grid */}
      <div
        aria-hidden="true"
        className="bg-architectural-grid pointer-events-none absolute inset-0 opacity-65 [mask-image:radial-gradient(ellipse_at_top,black_25%,transparent_80%)]"
      />
      <AmbientMeshCanvas />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 right-1/4 h-[440px] w-[620px] rounded-full bg-[var(--accent)] opacity-[0.075] blur-[120px]"
      />

      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Narrative Column */}
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease }}
              className="mb-6 inline-flex max-w-full items-center gap-2.5 rounded-full border border-[var(--border)] bg-[var(--bg-elevated)]/90 px-3.5 py-1.5 backdrop-blur-sm"
            >
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--live)] opacity-70" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--live)]" />
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--fg-muted)]">
                {profile.availability}
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.08, ease }}
              className="text-4xl font-semibold leading-[1.06] tracking-[-0.03em] text-[var(--fg)] sm:text-5xl lg:text-[3.55rem]"
            >
              Engineering{" "}
              <span className="font-serif font-normal italic text-[var(--accent)]">
                scalable backends
              </span>
              , AI workflows &amp; resilient digital platforms.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.16, ease }}
              className="mt-6 max-w-2xl text-base leading-relaxed text-[var(--fg-muted)] sm:text-lg"
            >
              I&apos;m{" "}
              <strong className="font-medium text-[var(--fg)]">{profile.fullName}</strong> —{" "}
              {profile.heroSummary}
            </motion.p>

            {/* Primary CTA Row */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.24, ease }}
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              <a
                href="#work"
                className="group inline-flex items-center gap-2 rounded-full bg-[var(--fg)] px-6 py-3 text-sm font-medium text-[var(--bg)] transition-transform duration-200 hover:-translate-y-0.5"
              >
                <span>Explore Real Projects</span>
                <ArrowDownRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </a>

              <a
                href="#contact"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-5 py-3 text-sm font-medium text-[var(--fg)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <span>Send a Message</span>
              </a>

              <a
                href={profile.cvPath}
                download="Malik-Nasser-Sayed-Ahmed-CV.pdf"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] px-4 py-3 text-sm font-medium text-[var(--fg-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--fg)]"
              >
                <Download className="h-4 w-4" />
                <span>Resume PDF</span>
              </a>
            </motion.div>

            {/* Quick Verified Links */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.65, delay: 0.34, ease }}
              className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2.5 border-t border-[var(--border)] pt-6 text-xs text-[var(--fg-muted)]"
            >
              {profile.githubUrl && (
                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--fg)]"
                >
                  <Github className="h-3.5 w-3.5 text-[var(--accent)]" />
                  <span>GitHub</span>
                  <ArrowUpRight className="h-3 w-3 opacity-60" />
                </a>
              )}

              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--fg)]"
              >
                <Linkedin className="h-3.5 w-3.5 text-[var(--accent)]" />
                <span>LinkedIn</span>
                <ArrowUpRight className="h-3 w-3 opacity-60" />
              </a>

              <a
                href={profile.mostaqlUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--fg)]"
              >
                <Star className="h-3.5 w-3.5 text-[var(--accent)]" />
                <span>Mostaql Reviews</span>
                <ArrowUpRight className="h-3 w-3 opacity-60" />
              </a>

              <a
                href={`mailto:${profile.email}`}
                className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--fg)]"
              >
                <Mail className="h-3.5 w-3.5 text-[var(--accent)]" />
                <span className="font-mono text-[11px]">{profile.email}</span>
              </a>
            </motion.div>
          </div>

          {/* Right Editorial Portrait Column */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.14, ease }}
            className="mx-auto w-full max-w-[390px] lg:col-span-5 lg:max-w-none"
          >
            <div className="relative">
              {/* Architectural corner ticks */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-2.5 -left-2.5 h-5 w-5 border-t border-l border-[var(--accent)]/60"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-2.5 -right-2.5 h-5 w-5 border-t border-r border-[var(--accent)]/60"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-2.5 -left-2.5 h-5 w-5 border-b border-l border-[var(--accent)]/60"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-2.5 -bottom-2.5 h-5 w-5 border-r border-b border-[var(--accent)]/60"
              />

              {/* Framed Portrait Container */}
              <div
                className="group relative overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[#11141b]"
                style={{ boxShadow: "var(--shadow-card)" }}
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden">
                  <Image
                    src={profile.portraitPath}
                    alt={`${profile.fullName} — Senior Backend & Full-Stack Software Engineer`}
                    fill
                    priority
                    sizes="(max-width: 1024px) 390px, 440px"
                    className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#090b0f] via-[#090b0f]/65 to-transparent"
                  />

                  <div className="absolute top-3.5 right-3.5 left-3.5 flex items-center justify-between">
                    <span className="rounded-full border border-white/15 bg-black/45 px-2.5 py-1 font-mono text-[10px] tracking-wider text-white/85 backdrop-blur-md">
                      PORTFOLIO // 2026
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/45 px-2.5 py-1 font-mono text-[10px] text-white/85 backdrop-blur-md">
                      <MapPin className="h-3 w-3 text-[#d8a657]" />
                      UAE
                    </span>
                  </div>

                  <div className="absolute inset-x-3.5 bottom-3.5 rounded-xl border border-white/12 bg-black/55 p-3.5 backdrop-blur-md">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold tracking-tight text-[#f3f0e8]">
                          {profile.fullName}
                        </p>
                        <p className="mt-0.5 text-xs text-[#b5b8c2]">
                          Senior Backend Developer · UCG Abu Dhabi
                        </p>
                      </div>
                      <span className="shrink-0 rounded-md border border-[#d8a657]/40 bg-[#d8a657]/15 px-2 py-0.5 font-mono text-[10px] font-medium text-[#e5be7a]">
                        CSE
                      </span>
                    </div>
                    <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-white/10 pt-2.5 font-mono text-[10px] text-[#c7c9d1]">
                      <span>Laravel 13</span>
                      <span className="text-white/30">/</span>
                      <span>Filament 5</span>
                      <span className="text-white/30">/</span>
                      <span>Reverb</span>
                      <span className="text-white/30">/</span>
                      <span>AI SDK</span>
                      <span className="text-white/30">/</span>
                      <span>AWS &amp; IoT</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Architectural Animated Metrics Strip */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.32, ease }}
          className="mt-14 grid grid-cols-2 divide-y divide-[var(--border)] overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)]/80 backdrop-blur-md sm:grid-cols-4 sm:divide-x sm:divide-y-0"
        >
          {profile.metrics.map((metric) => (
            <div key={metric.label} className="p-5 sm:p-6">
              <AnimatedMetricValue
                fallback={metric.value}
                target={metric.numericTarget}
                suffix={metric.suffix}
              />
              <p className="mt-1 text-xs font-semibold tracking-wide text-[var(--fg)]">
                {metric.label}
              </p>
              <p className="mt-0.5 font-mono text-[11px] text-[var(--fg-faint)]">
                {metric.detail}
              </p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
