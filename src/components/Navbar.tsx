"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Download, Menu, Moon, ShieldCheck, Sun, X } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";
import { cn } from "@/lib/utils";
import type { ProfileData } from "@/types/portfolio";

const NAV_LINKS = [
  { id: "work", label: "Work" },
  { id: "insights", label: "Insights" },
  { id: "experience", label: "Experience" },
  { id: "capabilities", label: "Capabilities" },
  { id: "contact", label: "Contact" },
];

interface NavbarProps {
  profile: ProfileData;
}

export function Navbar({ profile }: NavbarProps) {
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname();
  const isHome = pathname === "/";

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("");

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      if (!isHome) {
        setActiveSection(pathname?.startsWith("/projects") ? "work" : "");
        return;
      }
      let current = "";
      for (const link of NAV_LINKS) {
        const el = document.getElementById(link.id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 190) {
            current = link.id;
          }
        }
      }
      setActiveSection(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isHome, pathname]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled
          ? "border-b border-[var(--border)] bg-[var(--bg)]/85 backdrop-blur-xl"
          : "bg-transparent"
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        {/* Brand with Studio Portrait Avatar */}
        <Link
          href={isHome ? "#top" : "/"}
          className="group flex items-center gap-3 text-sm font-semibold tracking-tight text-[var(--fg)]"
        >
          <span className="relative h-9 w-9 shrink-0">
            <span className="relative block h-9 w-9 overflow-hidden rounded-full border border-[var(--accent-border)] bg-[var(--bg-elevated)] ring-2 ring-transparent transition-all duration-300 group-hover:border-[var(--accent)] group-hover:ring-[var(--accent-soft)]">
              <Image
                src={profile.portraitPath}
                alt={profile.displayName}
                fill
                sizes="36px"
                className="object-cover object-top"
              />
            </span>
            <span
              aria-hidden="true"
              className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full border-2 border-[var(--bg)] bg-[var(--live)]"
            />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-sm font-semibold tracking-tight text-[var(--fg)]">
              {profile.displayName}
            </span>
            <span className="hidden font-mono text-[10px] text-[var(--fg-faint)] sm:inline-block">
              Senior Software Engineer
            </span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            const href = isHome ? `#${link.id}` : `/#${link.id}`;
            return (
              <Link
                key={link.id}
                href={href}
                className={cn(
                  "relative rounded-full px-3.5 py-1.5 text-xs font-medium tracking-wide transition-colors",
                  isActive
                    ? "text-[var(--fg)]"
                    : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-active-pill"
                    className="absolute inset-0 -z-10 rounded-full border border-[var(--border)] bg-[var(--bg-elevated)]"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Link
            href="/admin"
            aria-label="Open Admin Panel"
            title="Admin Studio"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <ShieldCheck className="h-4 w-4" />
          </Link>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--fg)]"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <a
            href={profile.cvPath}
            download="Malik-Nasser-Sayed-Ahmed-CV.pdf"
            className="hidden items-center gap-1.5 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3.5 py-2 text-xs font-medium text-[var(--fg)] transition-all hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[#0a0c10] sm:inline-flex"
          >
            <Download className="h-3.5 w-3.5" />
            <span>CV</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg)] md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="border-b border-[var(--border)] bg-[var(--bg)]/95 px-5 py-4 backdrop-blur-xl md:hidden"
          >
            <nav className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.id}
                  href={isHome ? `#${link.id}` : `/#${link.id}`}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-sm font-medium text-[var(--fg-muted)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--fg)]"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-[var(--fg-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--fg)]"
              >
                <ShieldCheck className="h-4 w-4 text-[var(--accent)]" />
                <span>Admin Studio</span>
              </Link>
              <a
                href={profile.cvPath}
                download="Malik-Nasser-Sayed-Ahmed-CV.pdf"
                onClick={() => setMobileOpen(false)}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] px-4 py-2.5 text-sm font-medium text-[var(--fg)]"
              >
                <Download className="h-4 w-4" />
                Download Resume (PDF)
              </a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
