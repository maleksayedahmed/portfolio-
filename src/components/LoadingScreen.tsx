"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { usePathname } from "next/navigation";

const BOOT_PHASES = [
  "INITIALIZING SYSTEMS",
  "LOADING CASE STUDIES",
  "MOUNTING VISUALIZATIONS",
  "READY",
];

export function LoadingScreen() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (pathname?.startsWith("/admin")) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    try {
      if (window.sessionStorage.getItem("malik_loader_seen") === "1") {
        return;
      }
      window.sessionStorage.setItem("malik_loader_seen", "1");
    } catch {
      return;
    }

    setVisible(true);
    let current = 0;
    const interval = window.setInterval(() => {
      current += Math.floor(Math.random() * 14) + 10;
      if (current >= 100) {
        current = 100;
        setProgress(100);
        window.clearInterval(interval);
        window.setTimeout(() => setVisible(false), 260);
      } else {
        setProgress(current);
      }
    }, 85);

    return () => window.clearInterval(interval);
  }, [pathname]);

  const phaseIndex = Math.min(
    BOOT_PHASES.length - 1,
    Math.floor((progress / 100) * BOOT_PHASES.length)
  );
  const circumference = 2 * Math.PI * 46;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          aria-hidden="true"
          initial={{ y: 0, opacity: 1 }}
          exit={{
            y: "-100%",
            transition: { duration: 0.65, ease: [0.76, 0, 0.24, 1] },
          }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#090b0f] text-[#f3f0e8]"
        >
          <div className="bg-architectural-grid pointer-events-none absolute inset-0 opacity-40" />

          <div className="relative flex flex-col items-center">
            {/* Orbital Avatar Ring */}
            <div className="relative flex h-28 w-28 items-center justify-center">
              <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="46"
                  fill="none"
                  stroke="rgba(243,240,232,0.1)"
                  strokeWidth="2"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="46"
                  fill="none"
                  stroke="#d8a657"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-[stroke-dashoffset] duration-150 ease-out"
                />
              </svg>

              <div className="relative h-20 w-20 overflow-hidden rounded-full border border-[#d8a657]/40">
                <Image
                  src="/images/malik-portrait.jpg"
                  alt=""
                  fill
                  priority
                  sizes="80px"
                  className="object-cover object-top"
                />
              </div>
            </div>

            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 text-lg font-semibold tracking-tight text-[#f3f0e8]"
            >
              Malik Sayed Ahmed
            </motion.p>
            <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.22em] text-[#d8a657]">
              {BOOT_PHASES[phaseIndex]}
            </p>

            {/* Progress Bar & Numeric Readout */}
            <div className="mt-6 flex w-56 items-center gap-3">
              <div className="h-[2px] flex-1 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full bg-[#d8a657] transition-all duration-150"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <span className="w-10 text-right font-mono text-xs text-[#a1a4ae]">
                {String(progress).padStart(2, "0")}%
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
