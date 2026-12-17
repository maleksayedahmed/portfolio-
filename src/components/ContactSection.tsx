"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Github,
  Linkedin,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  ShieldCheck,
  Star,
} from "lucide-react";
import type { ProfileData } from "@/types/portfolio";

const INQUIRY_TYPES = [
  "Senior Backend / Full-Stack Role",
  "Custom Laravel / SaaS Platform",
  "AI Integration & Automation",
  "IoT / Technical Consultation",
];

interface ContactSectionProps {
  profile: ProfileData;
}

export function ContactSection({ profile }: ContactSectionProps) {
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [company, setCompany] = useState("");
  const [scope, setScope] = useState(INQUIRY_TYPES[0]);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitState, setSubmitState] = useState<{
    kind: "idle" | "success" | "error";
    text?: string;
  }>({ kind: "idle" });

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitState({ kind: "idle" });

    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email: senderEmail,
          company,
          topic: scope,
          message,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };

      if (!res.ok || !json.ok) {
        setSubmitState({
          kind: "error",
          text: json.error || "Could not send message. Please check your inputs.",
        });
        return;
      }

      setSubmitState({
        kind: "success",
        text: "Message delivered directly to Malik's inbox! Expect a reply within 24 hours.",
      });
      setName("");
      setSenderEmail("");
      setCompany("");
      setMessage("");

      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        void confetti({
          particleCount: 55,
          spread: 68,
          origin: { y: 0.72 },
          colors: ["#d8a657", "#f3f0e8", "#22c55e", "#a66f22"],
        });
      }
    } catch {
      setSubmitState({
        kind: "error",
        text: "Network issue while sending. You can also reach me via WhatsApp or Email on the left.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleWhatsAppFallback = () => {
    const cleanName = name.trim() || "Prospective Partner";
    const text = encodeURIComponent(
      `Name: ${cleanName}\nTopic: ${scope}\n\n${
        message.trim() ||
        "Hello Malik, I came across your portfolio and would love to discuss working together."
      }`
    );
    window.open(`${profile.whatsappHref}?text=${text}`, "_blank", "noopener,noreferrer");
  };

  return (
    <>
      <section id="contact" className="relative overflow-hidden py-20 sm:py-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 left-1/3 h-[380px] w-[520px] rounded-full bg-[var(--accent)] opacity-[0.07] blur-[120px]"
        />

        <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            {/* Left Direct Channels */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-5"
            >
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)]">
                06 // Start a Conversation
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-[-0.025em] text-[var(--fg)] sm:text-4xl">
                Let&apos;s build something{" "}
                <span className="font-serif font-normal italic text-[var(--accent)]">
                  dependable
                </span>
                .
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[var(--fg-muted)]">
                Send a message directly to my portfolio inbox below — or connect immediately via
                email, WhatsApp, GitHub, or LinkedIn.
              </p>

              <div className="mt-8 space-y-3">
                {/* Email with instant copy */}
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]">
                      <Mail className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--fg-faint)]">
                        Direct Email
                      </p>
                      <a
                        href={`mailto:${profile.email}`}
                        className="block truncate text-sm font-medium text-[var(--fg)] hover:text-[var(--accent)]"
                      >
                        {profile.email}
                      </a>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-1.5 font-mono text-[11px] text-[var(--fg)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[var(--live)]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Phone / WhatsApp */}
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg)] text-[var(--accent)]">
                      <Phone className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--fg-faint)]">
                        Phone &amp; WhatsApp
                      </p>
                      <a
                        href={profile.phoneHref}
                        className="font-mono text-sm font-medium text-[var(--fg)] hover:text-[var(--accent)]"
                      >
                        {profile.phoneDisplay}
                      </a>
                    </div>
                  </div>
                  <a
                    href={profile.whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-1.5 font-mono text-[11px] text-[var(--fg)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>WhatsApp</span>
                  </a>
                </div>

                {/* Location & CV Download */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4">
                    <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[var(--fg-faint)]">
                      <MapPin className="h-3 w-3 text-[var(--accent)]" />
                      <span>Location</span>
                    </div>
                    <p className="mt-1.5 text-xs font-medium text-[var(--fg)]">
                      Abu Dhabi, UAE
                    </p>
                    <p className="text-[11px] text-[var(--fg-faint)]">Remote Friendly</p>
                  </div>

                  <a
                    href={profile.cvPath}
                    download="Malik-Nasser-Sayed-Ahmed-CV.pdf"
                    className="group flex flex-col justify-between rounded-2xl border border-[var(--accent-border)] bg-[var(--accent-soft)] p-4 transition-colors hover:border-[var(--accent)]"
                  >
                    <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-[var(--accent)]">
                      <span>Full Resume</span>
                      <Download className="h-3.5 w-3.5 transition-transform group-hover:translate-y-0.5" />
                    </div>
                    <div className="mt-1.5">
                      <p className="text-xs font-semibold text-[var(--fg)]">Download CV</p>
                      <p className="text-[11px] text-[var(--fg-muted)]">PDF · 3 Pages</p>
                    </div>
                  </a>
                </div>
              </div>
            </motion.div>

            {/* Right Live Inbox Form */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.5, delay: 0.08 }}
              className="lg:col-span-7"
            >
              <form
                onSubmit={handleSubmit}
                className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 sm:p-8"
                style={{ boxShadow: "var(--shadow-card)" }}
              >
                <div className="flex items-center justify-between border-b border-[var(--border)] pb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-[var(--fg)]">
                      Send a Direct Message
                    </h3>
                    <p className="mt-0.5 text-xs text-[var(--fg-muted)]">
                      Saved directly to my Admin Inbox — I typically respond within 24 hours.
                    </p>
                  </div>
                  <span className="hidden items-center gap-1.5 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2.5 py-1 font-mono text-[10px] text-[var(--accent)] sm:inline-flex">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--live)]" />
                    LIVE INBOX
                  </span>
                </div>

                {/* Inquiry Type Selector */}
                <fieldset className="mt-5">
                  <legend className="block font-mono text-[11px] uppercase tracking-wider text-[var(--fg-faint)]">
                    What are we discussing?
                  </legend>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {INQUIRY_TYPES.map((option) => {
                      const active = scope === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setScope(option)}
                          className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                            active
                              ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--fg)]"
                              : "border-[var(--border)] bg-[var(--bg)] text-[var(--fg-muted)] hover:border-[var(--border-strong)] hover:text-[var(--fg)]"
                          }`}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block font-mono text-[11px] uppercase tracking-wider text-[var(--fg-faint)]"
                    >
                      Your Name *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g., Sarah Al Mansoori"
                      className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--fg)] placeholder:text-[var(--fg-faint)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block font-mono text-[11px] uppercase tracking-wider text-[var(--fg-faint)]"
                    >
                      Your Email *
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={senderEmail}
                      onChange={(e) => setSenderEmail(e.target.value)}
                      placeholder="name@company.com"
                      className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--fg)] placeholder:text-[var(--fg-faint)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="mt-4">
                  <label
                    htmlFor="contact-company"
                    className="block font-mono text-[11px] uppercase tracking-wider text-[var(--fg-faint)]"
                  >
                    Company / Organization (optional)
                  </label>
                  <input
                    id="contact-company"
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Company or team name"
                    className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--fg)] placeholder:text-[var(--fg-faint)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>

                <div className="mt-4">
                  <label
                    htmlFor="contact-message"
                    className="block font-mono text-[11px] uppercase tracking-wider text-[var(--fg-faint)]"
                  >
                    Project or Role Details *
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share a quick overview of the role, platform goals, timeline, or technical stack..."
                    className="mt-1.5 w-full resize-none rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--fg)] placeholder:text-[var(--fg-faint)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--fg)] px-5 py-3 text-sm font-medium text-[var(--bg)] transition-opacity hover:opacity-90 disabled:opacity-60 sm:flex-none"
                  >
                    <Send className="h-4 w-4" />
                    <span>{submitting ? "Sending..." : "Send to Inbox"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleWhatsAppFallback}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-5 py-3 text-sm font-medium text-[var(--fg)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] sm:flex-none"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Send via WhatsApp</span>
                  </button>
                </div>

                {submitState.kind === "success" && (
                  <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-3 text-xs text-[var(--fg)]">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--live)]" />
                    <span>{submitState.text}</span>
                  </div>
                )}

                {submitState.kind === "error" && (
                  <div className="mt-4 rounded-xl border border-red-500/35 bg-red-500/10 px-4 py-3 text-xs text-red-400">
                    {submitState.text}
                  </div>
                )}
              </form>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Architectural Footer */}
      <footer className="border-t border-[var(--border)] bg-[var(--bg-elevated)]/40 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-5 sm:flex-row sm:items-center sm:px-8">
          <div>
            <p className="text-sm font-semibold text-[var(--fg)]">
              {profile.fullName}
            </p>
            <p className="mt-1 font-mono text-xs text-[var(--fg-faint)]">
              © {new Date().getFullYear()} · Senior Backend &amp; Full-Stack Software Engineer ·
              Abu Dhabi, UAE
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs text-[var(--fg-muted)]">
            {profile.githubUrl && (
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 transition-colors hover:text-[var(--fg)]"
              >
                <Github className="h-3.5 w-3.5" />
                <span>GitHub</span>
                <ArrowUpRight className="h-3 w-3 opacity-60" />
              </a>
            )}
            <a
              href={profile.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 transition-colors hover:text-[var(--fg)]"
            >
              <Linkedin className="h-3.5 w-3.5" />
              <span>LinkedIn</span>
              <ArrowUpRight className="h-3 w-3 opacity-60" />
            </a>
            <a
              href={profile.mostaqlUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 transition-colors hover:text-[var(--fg)]"
            >
              <Star className="h-3.5 w-3.5" />
              <span>Mostaql</span>
              <ArrowUpRight className="h-3 w-3 opacity-60" />
            </a>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 transition-colors hover:text-[var(--accent)]"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Admin</span>
            </Link>
            <a
              href="#top"
              className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent)] hover:underline"
            >
              Back to top ↑
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
