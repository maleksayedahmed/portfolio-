"use client";

import React from "react";
import type { DiagramVariant } from "@/types/portfolio";

interface ArchitectureDiagramProps {
  variant: DiagramVariant;
}

export function ArchitectureDiagram({ variant }: ArchitectureDiagramProps) {
  switch (variant) {
    case "omnia-his":
      return (
        <svg viewBox="0 0 420 180" className="h-full w-full" role="img" aria-label="OMNIA Hospital Information System architecture">
          <defs>
            <pattern id="dots-omnia" width="16" height="16" patternUnits="userSpaceOnUse">
              <circle cx="1.5" cy="1.5" r="0.9" fill="currentColor" opacity="0.14" />
            </pattern>
          </defs>
          <rect width="420" height="180" fill="url(#dots-omnia)" />
          <path d="M108 58 H156 M108 122 H156 M264 68 H308 M264 114 H308" stroke="var(--accent)" strokeWidth="1.4" strokeDasharray="3 3" />
          <g transform="translate(18 36)">
            <rect width="90" height="44" rx="8" fill="var(--bg-elevated)" stroke="var(--border-strong)" />
            <text x="45" y="20" textAnchor="middle" fill="var(--fg)" fontSize="9.5" fontWeight="600">Patient Portal</text>
            <text x="45" y="33" textAnchor="middle" fill="var(--fg-faint)" fontSize="8" fontFamily="monospace">46 REST APIs</text>
          </g>
          <g transform="translate(18 100)">
            <rect width="90" height="44" rx="8" fill="var(--bg-elevated)" stroke="var(--accent-border)" />
            <text x="45" y="20" textAnchor="middle" fill="var(--fg)" fontSize="9.5" fontWeight="600">OmniaAI Orb</text>
            <text x="45" y="33" textAnchor="middle" fill="var(--accent)" fontSize="8" fontFamily="monospace">Voice · AI SDK</text>
          </g>
          <g transform="translate(156 38)">
            <rect width="108" height="104" rx="10" fill="var(--bg-elevated)" stroke="var(--accent)" strokeWidth="1.5" />
            <text x="54" y="22" textAnchor="middle" fill="var(--accent)" fontSize="8" fontFamily="monospace">106 MODELS</text>
            <text x="54" y="44" textAnchor="middle" fill="var(--fg)" fontSize="11.5" fontWeight="700">OMNIA HIS</text>
            <text x="54" y="60" textAnchor="middle" fill="var(--fg-muted)" fontSize="8.2">EMR · Beds · Labs</text>
            <text x="54" y="73" textAnchor="middle" fill="var(--fg-muted)" fontSize="8.2">HR · ERP Finance</text>
            <rect x="14" y="82" width="80" height="14" rx="4" fill="var(--accent-soft)" />
            <text x="54" y="92" textAnchor="middle" fill="var(--accent)" fontSize="7.6" fontFamily="monospace">LARAVEL 13</text>
          </g>
          <g transform="translate(308 46)">
            <rect width="94" height="42" rx="8" fill="var(--bg-elevated)" stroke="var(--border-strong)" />
            <text x="47" y="19" textAnchor="middle" fill="var(--fg)" fontSize="9.5" fontWeight="600">Saudi NPHIES</text>
            <text x="47" y="32" textAnchor="middle" fill="var(--fg-faint)" fontSize="8" fontFamily="monospace">Waseel Batches</text>
          </g>
          <g transform="translate(308 98)">
            <rect width="94" height="42" rx="8" fill="var(--bg-elevated)" stroke="var(--border-strong)" />
            <text x="47" y="19" textAnchor="middle" fill="var(--fg)" fontSize="9.5" fontWeight="600">WhatsApp OTP</text>
            <text x="47" y="32" textAnchor="middle" fill="var(--fg-faint)" fontSize="8" fontFamily="monospace">Patient Alerts</text>
          </g>
        </svg>
      );

    case "gymnex-saas":
      return (
        <svg viewBox="0 0 420 180" className="h-full w-full" role="img" aria-label="GYMNEX multi-tenant gym SaaS architecture">
          <defs>
            <pattern id="dots-gym" width="16" height="16" patternUnits="userSpaceOnUse">
              <circle cx="1.5" cy="1.5" r="0.9" fill="currentColor" opacity="0.14" />
            </pattern>
          </defs>
          <rect width="420" height="180" fill="url(#dots-gym)" />
          <path d="M210 68 V106 M88 106 H332 M88 106 V120 M210 106 V120 M332 106 V120" stroke="var(--accent)" strokeWidth="1.4" />
          <g transform="translate(115 20)">
            <rect width="190" height="48" rx="10" fill="var(--bg-elevated)" stroke="var(--accent)" strokeWidth="1.5" />
            <text x="95" y="21" textAnchor="middle" fill="var(--fg)" fontSize="11" fontWeight="600">GYMNEX SaaS Control</text>
            <text x="95" y="36" textAnchor="middle" fill="var(--accent)" fontSize="8.2" fontFamily="monospace">PLANS · BILLING · AUDIT LOG</text>
          </g>
          {[
            { x: 26, title: "Gym Tenant A", sub: "Barcode Scan" },
            { x: 148, title: "Gym Tenant B", sub: "4-Role RBAC" },
            { x: 270, title: "Gym Tenant C", sub: "LTR / RTL UI" },
          ].map((t) => (
            <g key={t.title} transform={`translate(${t.x} 120)`}>
              <rect width="124" height="42" rx="8" fill="var(--bg-elevated)" stroke="var(--border-strong)" />
              <text x="62" y="18" textAnchor="middle" fill="var(--fg)" fontSize="9.5" fontWeight="600">{t.title}</text>
              <text x="62" y="32" textAnchor="middle" fill="var(--fg-faint)" fontSize="8" fontFamily="monospace">{t.sub}</text>
            </g>
          ))}
        </svg>
      );

    case "warraq-api":
      return (
        <svg viewBox="0 0 420 180" className="h-full w-full" role="img" aria-label="Warraq contract-first mobile API architecture">
          <defs>
            <pattern id="dots-warraq" width="16" height="16" patternUnits="userSpaceOnUse">
              <circle cx="1.5" cy="1.5" r="0.9" fill="currentColor" opacity="0.14" />
            </pattern>
          </defs>
          <rect width="420" height="180" fill="url(#dots-warraq)" />
          <path d="M110 90 H156 M264 66 H308 M264 114 H308" stroke="var(--accent)" strokeWidth="1.4" />
          <g transform="translate(20 52)">
            <rect width="90" height="76" rx="9" fill="var(--bg-elevated)" stroke="var(--border-strong)" />
            <text x="45" y="25" textAnchor="middle" fill="var(--fg-faint)" fontSize="8" fontFamily="monospace">FLUTTER APP</text>
            <text x="45" y="45" textAnchor="middle" fill="var(--fg)" fontSize="10.5" fontWeight="600">Warraq</text>
            <text x="45" y="61" textAnchor="middle" fill="var(--accent)" fontSize="8" fontFamily="monospace">OpenAPI Spec</text>
          </g>
          <g transform="translate(156 42)">
            <rect width="108" height="96" rx="10" fill="var(--bg-elevated)" stroke="var(--accent)" strokeWidth="1.5" />
            <text x="54" y="22" textAnchor="middle" fill="var(--accent)" fontSize="8" fontFamily="monospace">CONTRACT API</text>
            <text x="54" y="44" textAnchor="middle" fill="var(--fg)" fontSize="11" fontWeight="600">Laravel 13</text>
            <text x="54" y="60" textAnchor="middle" fill="var(--fg-muted)" fontSize="8.2">Offers &amp; Deals</text>
            <rect x="14" y="72" width="80" height="14" rx="4" fill="var(--accent-soft)" />
            <text x="54" y="82" textAnchor="middle" fill="var(--accent)" fontSize="7.6" fontFamily="monospace">FILAMENT 5</text>
          </g>
          <g transform="translate(308 44)">
            <rect width="94" height="42" rx="8" fill="var(--bg-elevated)" stroke="var(--border-strong)" />
            <text x="47" y="19" textAnchor="middle" fill="var(--fg)" fontSize="9.5" fontWeight="600">Reverb WS</text>
            <text x="47" y="32" textAnchor="middle" fill="var(--fg-faint)" fontSize="8" fontFamily="monospace">Deal Chat</text>
          </g>
          <g transform="translate(308 98)">
            <rect width="94" height="42" rx="8" fill="var(--bg-elevated)" stroke="var(--border-strong)" />
            <text x="47" y="19" textAnchor="middle" fill="var(--fg)" fontSize="9.5" fontWeight="600">Firebase</text>
            <text x="47" y="32" textAnchor="middle" fill="var(--fg-faint)" fontSize="8" fontFamily="monospace">OTP &amp; Push</text>
          </g>
        </svg>
      );

    case "aqar-proptech":
      return (
        <svg viewBox="0 0 420 180" className="h-full w-full" role="img" aria-label="Aqar Vision real estate marketplace architecture">
          <defs>
            <pattern id="dots-aqar" width="16" height="16" patternUnits="userSpaceOnUse">
              <circle cx="1.5" cy="1.5" r="0.9" fill="currentColor" opacity="0.14" />
            </pattern>
          </defs>
          <rect width="420" height="180" fill="url(#dots-aqar)" />
          <line x1="78" y1="88" x2="342" y2="88" stroke="var(--accent)" strokeWidth="1.5" />
          {[
            { x: 24, step: "01", title: "Owner", sub: "2-Step Listing" },
            { x: 120, step: "02", title: "License", sub: "Agent / Agency" },
            { x: 216, step: "03", title: "Map Search", sub: "Livewire 3" },
            { x: 312, step: "04", title: "AI Chat", sub: "OpenAI Sync" },
          ].map((node, i) => (
            <g key={node.step} transform={`translate(${node.x} 52)`}>
              <rect width="84" height="72" rx="9" fill="var(--bg-elevated)" stroke={i === 2 ? "var(--accent)" : "var(--border-strong)"} strokeWidth={i === 2 ? "1.5" : "1"} />
              <text x="42" y="20" textAnchor="middle" fill="var(--accent)" fontSize="8.5" fontFamily="monospace">STEP {node.step}</text>
              <text x="42" y="40" textAnchor="middle" fill="var(--fg)" fontSize="10.2" fontWeight="600">{node.title}</text>
              <text x="42" y="56" textAnchor="middle" fill="var(--fg-faint)" fontSize="8" fontFamily="monospace">{node.sub}</text>
            </g>
          ))}
        </svg>
      );

    case "smartup-crm":
      return (
        <svg viewBox="0 0 420 180" className="h-full w-full" role="img" aria-label="SMARTUP CRM pipeline and invoicing flow">
          <defs>
            <pattern id="dots-crm" width="16" height="16" patternUnits="userSpaceOnUse">
              <circle cx="1.5" cy="1.5" r="0.9" fill="currentColor" opacity="0.14" />
            </pattern>
          </defs>
          <rect width="420" height="180" fill="url(#dots-crm)" />
          <line x1="78" y1="86" x2="342" y2="86" stroke="var(--accent)" strokeWidth="1.5" />
          {[
            { x: 22, step: "LEAD", title: "Auto Route", sub: "By Category" },
            { x: 118, step: "MEET", title: "Google + AI", sub: "Fireflies Hook" },
            { x: 214, step: "DEAL", title: "QR Quote", sub: "mPDF / Excel" },
            { x: 310, step: "EXEC", title: "Projects", sub: "Tasks & KPIs" },
          ].map((node, i) => (
            <g key={node.step} transform={`translate(${node.x} 50)`}>
              <rect width="86" height="72" rx="9" fill="var(--bg-elevated)" stroke={i === 2 ? "var(--accent)" : "var(--border-strong)"} strokeWidth={i === 2 ? "1.5" : "1"} />
              <text x="43" y="20" textAnchor="middle" fill="var(--accent)" fontSize="8" fontFamily="monospace">{node.step}</text>
              <text x="43" y="40" textAnchor="middle" fill="var(--fg)" fontSize="10.2" fontWeight="600">{node.title}</text>
              <text x="43" y="56" textAnchor="middle" fill="var(--fg-faint)" fontSize="8" fontFamily="monospace">{node.sub}</text>
            </g>
          ))}
        </svg>
      );

    case "whatsapp-gateway":
      return (
        <svg viewBox="0 0 420 180" className="h-full w-full" role="img" aria-label="WhatsApp Gateway decoupled Laravel and Node.js Baileys architecture">
          <defs>
            <pattern id="dots-wa" width="16" height="16" patternUnits="userSpaceOnUse">
              <circle cx="1.5" cy="1.5" r="0.9" fill="currentColor" opacity="0.14" />
            </pattern>
          </defs>
          <rect width="420" height="180" fill="url(#dots-wa)" />
          <path d="M126 90 H164 M264 90 H300" stroke="var(--accent)" strokeWidth="1.5" strokeDasharray="4 3" />
          <g transform="translate(20 48)">
            <rect width="106" height="84" rx="9" fill="var(--bg-elevated)" stroke="var(--border-strong)" />
            <text x="53" y="23" textAnchor="middle" fill="var(--fg-faint)" fontSize="8" fontFamily="monospace">SAAS PLANE</text>
            <text x="53" y="43" textAnchor="middle" fill="var(--fg)" fontSize="10.5" fontWeight="600">Laravel 13</text>
            <text x="53" y="59" textAnchor="middle" fill="var(--fg-muted)" fontSize="8.2">Livewire · Reverb</text>
            <text x="53" y="73" textAnchor="middle" fill="var(--accent)" fontSize="7.8" fontFamily="monospace">API Keys &amp; Plans</text>
          </g>
          <g transform="translate(164 42)">
            <rect width="100" height="96" rx="10" fill="var(--bg-elevated)" stroke="var(--accent)" strokeWidth="1.5" />
            <text x="50" y="22" textAnchor="middle" fill="var(--accent)" fontSize="8" fontFamily="monospace">SESSION NODE</text>
            <text x="50" y="45" textAnchor="middle" fill="var(--fg)" fontSize="10.5" fontWeight="600">Node + Baileys</text>
            <text x="50" y="62" textAnchor="middle" fill="var(--fg-muted)" fontSize="8.2">HMAC · IP Allow</text>
            <rect x="14" y="73" width="72" height="14" rx="4" fill="var(--accent-soft)" />
            <text x="50" y="83" textAnchor="middle" fill="var(--accent)" fontSize="7.5" fontFamily="monospace">DOCKER / PM2</text>
          </g>
          <g transform="translate(300 48)">
            <rect width="100" height="84" rx="9" fill="var(--bg-elevated)" stroke="var(--border-strong)" />
            <circle cx="20" cy="22" r="3.5" fill="var(--live)" />
            <text x="58" y="25" textAnchor="middle" fill="var(--fg)" fontSize="9.2" fontWeight="600">WhatsApp</text>
            <text x="50" y="46" textAnchor="middle" fill="var(--fg-muted)" fontSize="8.2">Multi-Number QR</text>
            <text x="50" y="61" textAnchor="middle" fill="var(--fg-muted)" fontSize="8.2">Bulk &amp; Webhooks</text>
            <text x="50" y="75" textAnchor="middle" fill="var(--fg-faint)" fontSize="7.8" fontFamily="monospace">REST API v1</text>
          </g>
        </svg>
      );

    case "clinic-suite":
      return (
        <svg viewBox="0 0 420 180" className="h-full w-full" role="img" aria-label="Paw and Claw veterinary and pet care architecture">
          <defs>
            <pattern id="dots-clinic" width="16" height="16" patternUnits="userSpaceOnUse">
              <circle cx="1.5" cy="1.5" r="0.9" fill="currentColor" opacity="0.14" />
            </pattern>
          </defs>
          <rect width="420" height="180" fill="url(#dots-clinic)" />
          <path d="M210 74 V112 M90 112 H330 M90 112 V124 M210 112 V124 M330 112 V124" stroke="var(--accent)" strokeWidth="1.4" />
          <g transform="translate(110 24)">
            <rect width="200" height="50" rx="10" fill="var(--bg-elevated)" stroke="var(--accent)" strokeWidth="1.4" />
            <text x="100" y="22" textAnchor="middle" fill="var(--fg)" fontSize="11" fontWeight="600">Paw &amp; Claw · 42 Models</text>
            <text x="100" y="38" textAnchor="middle" fill="var(--accent)" fontSize="8.5" fontFamily="monospace">~100 MOBILE API ROUTES</text>
          </g>
          {[
            { x: 34, title: "Vet Bookings", sub: "Time Slots & EMR" },
            { x: 154, title: "Pet Commerce", sub: "Cart & Coupons" },
            { x: 274, title: "Push Engine", sub: "FCM + OneSignal" },
          ].map((mod) => (
            <g key={mod.title} transform={`translate(${mod.x} 124)`}>
              <rect width="112" height="40" rx="8" fill="var(--bg-elevated)" stroke="var(--border-strong)" />
              <text x="56" y="18" textAnchor="middle" fill="var(--fg)" fontSize="9.5" fontWeight="600">{mod.title}</text>
              <text x="56" y="31" textAnchor="middle" fill="var(--fg-faint)" fontSize="8" fontFamily="monospace">{mod.sub}</text>
            </g>
          ))}
        </svg>
      );

    case "pickchance-b2b":
      return (
        <svg viewBox="0 0 420 180" className="h-full w-full" role="img" aria-label="Pickchance B2B marketplace backend architecture">
          <defs>
            <pattern id="dots-b2b" width="16" height="16" patternUnits="userSpaceOnUse">
              <circle cx="1.5" cy="1.5" r="0.9" fill="currentColor" opacity="0.14" />
            </pattern>
          </defs>
          <rect width="420" height="180" fill="url(#dots-b2b)" />
          <path d="M114 90 H156 M264 90 H306" stroke="var(--accent)" strokeWidth="1.4" />
          <g transform="translate(22 38)">
            <rect width="92" height="104" rx="10" fill="var(--bg-elevated)" stroke="var(--border-strong)" />
            <text x="46" y="26" textAnchor="middle" fill="var(--fg-faint)" fontSize="8" fontFamily="monospace">B2B ACTORS</text>
            <rect x="12" y="36" width="68" height="24" rx="5" fill="var(--bg-subtle)" />
            <text x="46" y="51" textAnchor="middle" fill="var(--fg)" fontSize="8.8">Suppliers</text>
            <rect x="12" y="68" width="68" height="24" rx="5" fill="var(--bg-subtle)" />
            <text x="46" y="83" textAnchor="middle" fill="var(--fg)" fontSize="8.8">Buyers</text>
          </g>
          <g transform="translate(156 34)">
            <rect width="108" height="112" rx="10" fill="var(--bg-elevated)" stroke="var(--accent)" strokeWidth="1.5" />
            <text x="54" y="23" textAnchor="middle" fill="var(--accent)" fontSize="8.2" fontFamily="monospace">TEAM-LED CORE</text>
            <text x="54" y="45" textAnchor="middle" fill="var(--fg)" fontSize="11.5" fontWeight="600">Pickchance</text>
            <text x="54" y="61" textAnchor="middle" fill="var(--fg-muted)" fontSize="8.5">Laravel MVC</text>
            <line x1="16" y1="72" x2="92" y2="72" stroke="var(--border)" />
            <text x="54" y="88" textAnchor="middle" fill="var(--fg-faint)" fontSize="8" fontFamily="monospace">Code Reviews</text>
            <text x="54" y="101" textAnchor="middle" fill="var(--fg-faint)" fontSize="8" fontFamily="monospace">Verification</text>
          </g>
          <g transform="translate(306 38)">
            <rect width="92" height="104" rx="10" fill="var(--bg-elevated)" stroke="var(--border-strong)" />
            <text x="46" y="26" textAnchor="middle" fill="var(--fg-faint)" fontSize="8" fontFamily="monospace">SERVICES</text>
            <rect x="12" y="36" width="68" height="24" rx="5" fill="var(--accent-soft)" />
            <text x="46" y="51" textAnchor="middle" fill="var(--accent)" fontSize="8.5">Secure APIs</text>
            <rect x="12" y="68" width="68" height="24" rx="5" fill="var(--bg-subtle)" />
            <text x="46" y="83" textAnchor="middle" fill="var(--fg)" fontSize="8.5">Payments</text>
          </g>
        </svg>
      );

    case "iot-systems":
      return (
        <svg viewBox="0 0 420 180" className="h-full w-full" role="img" aria-label="IoT data center safety, security robotics and indoor navigation">
          <defs>
            <pattern id="dots-iot" width="16" height="16" patternUnits="userSpaceOnUse">
              <circle cx="1.5" cy="1.5" r="0.9" fill="currentColor" opacity="0.14" />
            </pattern>
          </defs>
          <rect width="420" height="180" fill="url(#dots-iot)" />
          <circle cx="115" cy="90" r="54" fill="none" stroke="var(--accent)" strokeOpacity="0.22" strokeDasharray="3 4" />
          <circle cx="115" cy="90" r="34" fill="none" stroke="var(--accent)" strokeOpacity="0.38" />
          <circle cx="115" cy="90" r="10" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.4" />
          <circle cx="144" cy="64" r="3.5" fill="var(--live)" />
          <circle cx="84" cy="112" r="3.5" fill="var(--accent)" />
          <text x="115" y="160" textAnchor="middle" fill="var(--fg-faint)" fontSize="8" fontFamily="monospace">INDOOR POSITIONING · TELEMETRY</text>
          <path d="M169 90 H218" stroke="var(--accent)" strokeWidth="1.4" strokeDasharray="3 3" />
          <g transform="translate(218 28)">
            <rect width="176" height="36" rx="8" fill="var(--bg-elevated)" stroke="var(--border-strong)" />
            <circle cx="16" cy="18" r="3.5" fill="var(--live)" />
            <text x="30" y="16" fill="var(--fg)" fontSize="9.5" fontWeight="600">Data Center Safety</text>
            <text x="30" y="28" fill="var(--fg-faint)" fontSize="8" fontFamily="monospace">AWS Lambda · Alerts</text>
          </g>
          <g transform="translate(218 72)">
            <rect width="176" height="36" rx="8" fill="var(--bg-elevated)" stroke="var(--accent-border)" />
            <circle cx="16" cy="18" r="3.5" fill="var(--accent)" />
            <text x="30" y="16" fill="var(--fg)" fontSize="9.5" fontWeight="600">Security Robotics</text>
            <text x="30" y="28" fill="var(--fg-faint)" fontSize="8" fontFamily="monospace">C++ / Python Control</text>
          </g>
          <g transform="translate(218 116)">
            <rect width="176" height="36" rx="8" fill="var(--bg-elevated)" stroke="var(--border-strong)" />
            <circle cx="16" cy="18" r="3.5" fill="var(--fg-muted)" />
            <text x="30" y="16" fill="var(--fg)" fontSize="9.5" fontWeight="600">Indoor Navigation</text>
            <text x="30" y="28" fill="var(--fg-faint)" fontSize="8" fontFamily="monospace">Spatial Routing Engine</text>
          </g>
        </svg>
      );

    case "mailroom-smtp":
      return (
        <svg viewBox="0 0 420 180" className="h-full w-full" role="img" aria-label="Mailroom local PHP SMTP catch-all architecture">
          <defs>
            <pattern id="dots-mail" width="16" height="16" patternUnits="userSpaceOnUse">
              <circle cx="1.5" cy="1.5" r="0.9" fill="currentColor" opacity="0.14" />
            </pattern>
          </defs>
          <rect width="420" height="180" fill="url(#dots-mail)" />
          <path d="M118 90 H160 M264 90 H304" stroke="var(--accent)" strokeWidth="1.4" />
          <g transform="translate(20 52)">
            <rect width="98" height="76" rx="9" fill="var(--bg-elevated)" stroke="var(--border-strong)" />
            <text x="49" y="26" textAnchor="middle" fill="var(--fg-faint)" fontSize="8" fontFamily="monospace">LOCAL APPS</text>
            <text x="49" y="45" textAnchor="middle" fill="var(--fg)" fontSize="10" fontWeight="600">SMTP Port</text>
            <text x="49" y="61" textAnchor="middle" fill="var(--accent)" fontSize="8" fontFamily="monospace">mailroom link</text>
          </g>
          <g transform="translate(160 44)">
            <rect width="104" height="92" rx="10" fill="var(--bg-elevated)" stroke="var(--accent)" strokeWidth="1.5" />
            <text x="52" y="22" textAnchor="middle" fill="var(--accent)" fontSize="8" fontFamily="monospace">ZERO DEPS</text>
            <text x="52" y="44" textAnchor="middle" fill="var(--fg)" fontSize="11" fontWeight="600">Mailroom</text>
            <text x="52" y="60" textAnchor="middle" fill="var(--fg-muted)" fontSize="8.2">PHP 8.1 + SQLite</text>
            <text x="52" y="76" textAnchor="middle" fill="var(--fg-faint)" fontSize="7.8" fontFamily="monospace">102KB / Alt Lint</text>
          </g>
          <g transform="translate(304 52)">
            <rect width="96" height="76" rx="9" fill="var(--bg-elevated)" stroke="var(--border-strong)" />
            <text x="48" y="26" textAnchor="middle" fill="var(--fg-faint)" fontSize="8" fontFamily="monospace">SANDBOX UI</text>
            <text x="48" y="45" textAnchor="middle" fill="var(--fg)" fontSize="9.8" fontWeight="600">Web Inbox</text>
            <text x="48" y="61" textAnchor="middle" fill="var(--fg-muted)" fontSize="8">Desktop / Mobile</text>
          </g>
        </svg>
      );

    case "basira-ai":
    default:
      return (
        <svg viewBox="0 0 420 180" className="h-full w-full" role="img" aria-label="Basira Arabic AI decision support architecture">
          <defs>
            <pattern id="dots-basira" width="16" height="16" patternUnits="userSpaceOnUse">
              <circle cx="1.5" cy="1.5" r="0.9" fill="currentColor" opacity="0.14" />
            </pattern>
          </defs>
          <rect width="420" height="180" fill="url(#dots-basira)" />
          <path d="M126 90 H164 M262 66 H298 M262 114 H298" stroke="var(--accent)" strokeWidth="1.4" />
          <g transform="translate(22 50)">
            <rect width="104" height="80" rx="9" fill="var(--bg-elevated)" stroke="var(--border-strong)" />
            <text x="52" y="24" textAnchor="middle" fill="var(--fg-faint)" fontSize="8" fontFamily="monospace">DATA LAYER</text>
            <text x="52" y="44" textAnchor="middle" fill="var(--fg)" fontSize="10" fontWeight="600">41 Models</text>
            <text x="52" y="59" textAnchor="middle" fill="var(--fg-muted)" fontSize="8.2">Excel Importers</text>
          </g>
          <g transform="translate(164 42)">
            <rect width="98" height="96" rx="10" fill="var(--bg-elevated)" stroke="var(--accent)" strokeWidth="1.5" />
            <text x="49" y="24" textAnchor="middle" fill="var(--accent)" fontSize="8.2" fontFamily="monospace">BASIRA AI</text>
            <text x="49" y="47" textAnchor="middle" fill="var(--fg)" fontSize="10.8" fontWeight="600">AI Analyst</text>
            <text x="49" y="63" textAnchor="middle" fill="var(--fg-muted)" fontSize="8.5">Tool Calls</text>
            <rect x="14" y="73" width="70" height="14" rx="4" fill="var(--accent-soft)" />
            <text x="49" y="83" textAnchor="middle" fill="var(--accent)" fontSize="7.6" fontFamily="monospace">VOICE · RTL</text>
          </g>
          <g transform="translate(298 44)">
            <rect width="100" height="40" rx="8" fill="var(--bg-elevated)" stroke="var(--border-strong)" />
            <text x="50" y="18" textAnchor="middle" fill="var(--fg)" fontSize="9.2" fontWeight="600">Live Charts</text>
            <text x="50" y="31" textAnchor="middle" fill="var(--fg-faint)" fontSize="7.8" fontFamily="monospace">Drill-Down KPI</text>
          </g>
          <g transform="translate(298 96)">
            <rect width="100" height="40" rx="8" fill="var(--bg-elevated)" stroke="var(--border-strong)" />
            <text x="50" y="18" textAnchor="middle" fill="var(--fg)" fontSize="9.2" fontWeight="600">Saved Reports</text>
            <text x="50" y="31" textAnchor="middle" fill="var(--fg-faint)" fontSize="7.8" fontFamily="monospace">Arabic Executive</text>
          </g>
        </svg>
      );
  }
}
