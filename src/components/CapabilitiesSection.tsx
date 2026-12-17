"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Cloud,
  Cpu,
  Database,
  Layout,
  Server,
  Users,
} from "lucide-react";
import type { CapabilityGroup, ProfileData } from "@/types/portfolio";

const ICON_MAP: Record<string, React.ReactNode> = {
  backend: <Server className="h-4 w-4" />,
  databases: <Database className="h-4 w-4" />,
  "ai-cloud": <Cloud className="h-4 w-4" />,
  frontend: <Layout className="h-4 w-4" />,
  domains: <Cpu className="h-4 w-4" />,
  leadership: <Users className="h-4 w-4" />,
};

interface CapabilitiesSectionProps {
  capabilities: CapabilityGroup[];
  profile: ProfileData;
}

export function CapabilitiesSection({
  capabilities,
  profile,
}: CapabilitiesSectionProps) {
  return (
    <section id="capabilities" className="border-b border-[var(--border)] py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)]">
              04 // Technical Matrix
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.025em] text-[var(--fg)] sm:text-4xl">
              Full-stack craft with{" "}
              <span className="font-serif font-normal italic text-[var(--accent)]">
                systems depth
              </span>
              .
            </h2>
          </div>

          <p className="max-w-md text-sm leading-relaxed text-[var(--fg-muted)]">
            Grounded in Laravel 10–13, PHP 8.4, Filament, Reverb, Livewire, Python, AWS Lambda,
            and Linux operations — complemented by bilingual RTL/LTR UI and real IoT systems.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {capabilities.map((group, idx) => (
            <motion.div
              key={group.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.04 }}
              className="group flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 transition-colors hover:border-[var(--accent-border)]"
              style={{ boxShadow: "var(--shadow-card)" }}
            >
              <div className="flex items-center justify-between">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]">
                  {ICON_MAP[group.id] ?? <Server className="h-4 w-4" />}
                </div>
                <span className="font-mono text-xs text-[var(--fg-faint)]">
                  {group.index}
                </span>
              </div>

              <h3 className="mt-4 text-lg font-semibold tracking-tight text-[var(--fg)]">
                {group.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[var(--fg-muted)]">
                {group.subtitle}
              </p>

              <div className="mt-5 flex flex-wrap gap-1.5 border-t border-[var(--border)] pt-4">
                {group.items.map((item) => (
                  <span
                    key={item}
                    className="rounded-lg border border-[var(--border)] bg-[var(--bg)]/80 px-2.5 py-1 font-mono text-[11px] text-[var(--fg)] transition-colors group-hover:border-[var(--border-strong)]"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-14">
          <p className="mb-5 font-mono text-xs uppercase tracking-[0.14em] text-[var(--fg-faint)]">
            How I Architect &amp; Ship Software
          </p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {profile.principles.map((principle) => (
              <div
                key={principle.index}
                className="rounded-2xl border border-[var(--border)] bg-[var(--bg-subtle)]/55 p-5"
              >
                <span className="font-mono text-xs font-medium text-[var(--accent)]">
                  {principle.index}
                </span>
                <h4 className="mt-2.5 text-sm font-semibold text-[var(--fg)]">
                  {principle.title}
                </h4>
                <p className="mt-2 text-xs leading-relaxed text-[var(--fg-muted)]">
                  {principle.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
