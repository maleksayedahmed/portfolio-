"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Activity, Cpu, Globe2, Layers, MapPin } from "lucide-react";
import type { DomainMetric, ProjectItem } from "@/types/portfolio";

gsap.registerPlugin(ScrollTrigger);

interface VisualAnalyticsSectionProps {
  projects: ProjectItem[];
  domainRadar: DomainMetric[];
}

const REGION_NODES = [
  {
    id: "gaza",
    city: "Gaza",
    country: "Palestine",
    x: 155,
    y: 94,
    years: "2021 – 2022",
    focus: "IoT Safety, Robotics, Computer System Engineering & Backend Foundations",
    role: "IoT & Backend Engineer",
  },
  {
    id: "cairo",
    city: "Cairo",
    country: "Egypt",
    x: 112,
    y: 124,
    years: "2024 – 2026",
    focus: "Backend Team Lead (Pickchance.com B2B) & Warraq Flutter Marketplace API",
    role: "Team Lead · Architect",
  },
  {
    id: "riyadh",
    city: "Riyadh",
    country: "Saudi Arabia",
    x: 274,
    y: 162,
    years: "2024 – 2026",
    focus: "Travel Ticket Booking, Paw & Claw (42 Models), Aqar Vision & NPHIES Healthcare",
    role: "Backend Engineer",
  },
  {
    id: "abudhabi",
    city: "Abu Dhabi",
    country: "UAE",
    x: 378,
    y: 168,
    years: "Aug 2025 – Present",
    focus: "Sole End-to-End Platform Ownership at UCG, OMNIA HIS (106 Models) & SaaS Systems",
    role: "Senior Backend Developer",
    current: true,
  },
  {
    id: "muscat",
    city: "Muscat",
    country: "Oman",
    x: 428,
    y: 196,
    years: "2022 – 2023",
    focus: "Future Technomedia Laravel & Custom CMS Platforms, API Integrations & Security",
    role: "Backend Developer",
  },
];

export function VisualAnalyticsSection({
  projects,
  domainRadar,
}: VisualAnalyticsSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [activeRegionId, setActiveRegionId] = useState("abudhabi");
  const [chartsMounted, setChartsMounted] = useState(false);

  useEffect(() => {
    setChartsMounted(true);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.from(".viz-card", {
        y: 28,
        opacity: 0,
        duration: 0.7,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 80%",
          once: true,
        },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  const scaleChartData = useMemo(() => {
    const mapped = projects
      .filter((p) => (p.modelCount ?? 0) > 0)
      .map((p) => ({
        name: p.title.split("—")[0].trim().slice(0, 14),
        fullTitle: p.title,
        models: p.modelCount ?? 0,
        category: p.category,
      }))
      .sort((a, b) => b.models - a.models)
      .slice(0, 7);

    // Ensure Dal Academy (45 models from D:\8TH\laravel) is represented if room
    if (mapped.length < 7) {
      mapped.push({
        name: "Dal Academy",
        fullTitle: "Dal Academy — E-Learning LMS",
        models: 45,
        category: "SaaS & Platforms",
      });
    }
    return mapped.sort((a, b) => b.models - a.models);
  }, [projects]);

  const activeRegion =
    REGION_NODES.find((r) => r.id === activeRegionId) ?? REGION_NODES[3];

  return (
    <section
      id="insights"
      ref={sectionRef}
      className="border-b border-[var(--border)] bg-[var(--bg-subtle)]/35 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Header */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)]">
              02 // Engineering Visualizations
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.025em] text-[var(--fg)] sm:text-4xl">
              Architecture depth{" "}
              <span className="font-serif font-normal italic text-[var(--accent)]">
                measured in production
              </span>
              .
            </h2>
          </div>

          <p className="max-w-md text-sm leading-relaxed text-[var(--fg-muted)]">
            Interactive telemetry across my real production repositories — domain model scale,
            multi-discipline engineering depth, and regional delivery footprint across MENA.
          </p>
        </div>

        {/* Top 2 Interactive Charts */}
        <div className="mt-12 grid gap-6 lg:grid-cols-12">
          {/* Bar Chart: Real Domain Model Complexity */}
          <div
            className="viz-card rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 lg:col-span-7"
            style={{ boxShadow: "var(--shadow-card)" }}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[var(--accent)]">
                  <Layers className="h-3.5 w-3.5" />
                  <span>Production Codebase Scale</span>
                </div>
                <h3 className="mt-1.5 text-lg font-semibold text-[var(--fg)]">
                  Domain Models per Shipped System
                </h3>
                <p className="mt-0.5 text-xs text-[var(--fg-muted)]">
                  Verified Eloquent model counts across real production Laravel architectures
                </p>
              </div>
              <span className="rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2.5 py-1 font-mono text-[10px] text-[var(--accent)]">
                REAL METRICS
              </span>
            </div>

            <div className="mt-6 h-[270px] w-full">
              {chartsMounted && (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={scaleChartData}
                    margin={{ top: 10, right: 10, left: -18, bottom: 8 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="var(--border)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="name"
                      interval={0}
                      tick={{ fill: "var(--fg-muted)", fontSize: 10 }}
                      axisLine={{ stroke: "var(--border)" }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: "var(--fg-faint)", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      cursor={{ fill: "var(--accent-soft)" }}
                      contentStyle={{
                        backgroundColor: "var(--bg-elevated)",
                        border: "1px solid var(--accent-border)",
                        borderRadius: "12px",
                        fontSize: "12px",
                        color: "var(--fg)",
                      }}
                      formatter={(value) => [`${value} Eloquent Models`, "Domain Scale"]}
                    />
                    <Bar dataKey="models" radius={[8, 8, 2, 2]} maxBarSize={44}>
                      {scaleChartData.map((entry, idx) => (
                        <Cell
                          key={entry.name}
                          fill={idx === 0 ? "var(--accent)" : "var(--accent)"}
                          fillOpacity={idx === 0 ? 1 : Math.max(0.42, 0.88 - idx * 0.08)}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Radar Chart: Multi-Discipline Depth */}
          <div
            className="viz-card rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 lg:col-span-5"
            style={{ boxShadow: "var(--shadow-card)" }}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[var(--accent)]">
                  <Cpu className="h-3.5 w-3.5" />
                  <span>Capability Profile</span>
                </div>
                <h3 className="mt-1.5 text-lg font-semibold text-[var(--fg)]">
                  Engineering Discipline Radar
                </h3>
                <p className="mt-0.5 text-xs text-[var(--fg-muted)]">
                  Balanced depth from core Laravel APIs to AI, RTL UI &amp; IoT
                </p>
              </div>
              <Activity className="h-4 w-4 text-[var(--accent)]" />
            </div>

            <div className="mt-4 h-[280px] w-full">
              {chartsMounted && (
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="68%" data={domainRadar}>
                    <PolarGrid stroke="var(--border-strong)" />
                    <PolarAngleAxis
                      dataKey="domain"
                      tick={{ fill: "var(--fg-muted)", fontSize: 10.5 }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--bg-elevated)",
                        border: "1px solid var(--accent-border)",
                        borderRadius: "12px",
                        fontSize: "12px",
                        color: "var(--fg)",
                      }}
                      formatter={(value) => [`${value}%`, "Proficiency Index"]}
                    />
                    <Radar
                      name="Malik"
                      dataKey="score"
                      stroke="var(--accent)"
                      strokeWidth={2}
                      fill="var(--accent)"
                      fillOpacity={0.24}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>

        {/* Interactive MENA Delivery Network Visualization */}
        <div
          className="viz-card mt-6 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)]"
          style={{ boxShadow: "var(--shadow-card)" }}
        >
          <div className="grid lg:grid-cols-12">
            {/* Left Interactive Network SVG */}
            <div className="relative border-b border-[var(--border)] bg-[var(--bg)]/60 p-6 lg:col-span-7 lg:border-r lg:border-b-0">
              <div className="flex items-center justify-between">
                <div className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[var(--accent)]">
                  <Globe2 className="h-3.5 w-3.5" />
                  <span>Interactive MENA Engineering Network</span>
                </div>
                <span className="font-mono text-[10px] text-[var(--fg-faint)]">
                  SELECT A CITY NODE
                </span>
              </div>

              <svg
                viewBox="0 0 520 250"
                className="mt-4 h-56 w-full sm:h-64"
                role="img"
                aria-label="Interactive regional delivery network across Gaza, Cairo, Riyadh, Abu Dhabi, and Muscat"
              >
                <defs>
                  <pattern id="map-dots" width="18" height="18" patternUnits="userSpaceOnUse">
                    <circle cx="2" cy="2" r="0.9" fill="currentColor" opacity="0.14" />
                  </pattern>
                </defs>
                <rect width="520" height="250" rx="14" fill="url(#map-dots)" />

                {/* Connecting trajectory arcs */}
                <path
                  d="M155 94 Q130 112 112 124"
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="1.4"
                  strokeDasharray="4 4"
                  opacity="0.7"
                />
                <path
                  d="M112 124 Q195 130 274 162"
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="1.6"
                  opacity="0.75"
                />
                <path
                  d="M274 162 Q325 148 378 168"
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="1.9"
                />
                <path
                  d="M378 168 Q405 182 428 196"
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                  opacity="0.75"
                />
                <path
                  d="M155 94 Q285 95 378 168"
                  fill="none"
                  stroke="var(--fg-faint)"
                  strokeWidth="1"
                  strokeDasharray="2 5"
                  opacity="0.4"
                />

                {/* Interactive City Nodes */}
                {REGION_NODES.map((node) => {
                  const isActive = node.id === activeRegion.id;
                  return (
                    <g
                      key={node.id}
                      transform={`translate(${node.x}, ${node.y})`}
                      onClick={() => setActiveRegionId(node.id)}
                      onMouseEnter={() => setActiveRegionId(node.id)}
                      className="cursor-pointer"
                    >
                      {isActive && (
                        <circle
                          r="18"
                          fill="var(--accent)"
                          opacity="0.16"
                        />
                      )}
                      <circle
                        r={isActive ? "9" : "6"}
                        fill="var(--bg-elevated)"
                        stroke={node.current ? "var(--live)" : "var(--accent)"}
                        strokeWidth={isActive ? "2.4" : "1.8"}
                      />
                      <circle
                        r="2.8"
                        fill={node.current ? "var(--live)" : "var(--accent)"}
                      />
                      <text
                        y={node.id === "gaza" ? -14 : 24}
                        textAnchor="middle"
                        fill={isActive ? "var(--fg)" : "var(--fg-muted)"}
                        fontSize={isActive ? "11.5" : "10"}
                        fontWeight={isActive ? "700" : "500"}
                      >
                        {node.city}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Right Active Region Inspector */}
            <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 py-1 font-mono text-[11px] text-[var(--accent)]">
                    <MapPin className="h-3 w-3" />
                    {activeRegion.city}, {activeRegion.country}
                  </span>
                  {activeRegion.current && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-1 font-mono text-[10px] text-[var(--live)]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--live)]" />
                      CURRENT BASE
                    </span>
                  )}
                </div>

                <motion.div
                  key={activeRegion.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  <p className="mt-4 font-mono text-xs text-[var(--fg-faint)]">
                    {activeRegion.years} · {activeRegion.role}
                  </p>
                  <h3 className="mt-2 text-xl font-semibold tracking-tight text-[var(--fg)]">
                    Regional Impact in {activeRegion.city}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--fg-muted)]">
                    {activeRegion.focus}
                  </p>
                </motion.div>
              </div>

              {/* Quick city switcher pills */}
              <div className="mt-6 flex flex-wrap gap-1.5 border-t border-[var(--border)] pt-5">
                {REGION_NODES.map((node) => (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setActiveRegionId(node.id)}
                    className={`rounded-full border px-3 py-1 font-mono text-[11px] transition-colors ${
                      node.id === activeRegion.id
                        ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--fg)]"
                        : "border-[var(--border)] bg-[var(--bg)] text-[var(--fg-muted)] hover:border-[var(--border-strong)]"
                    }`}
                  >
                    {node.city}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
