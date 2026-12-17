# Malik Nasser Sayed Ahmed — Portfolio & Admin Studio

Personal portfolio, dedicated case-study engine, interactive data visualizations, and full Admin Studio built with **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS v4**, **Framer Motion**, **GSAP**, **Lenis**, **Recharts**, and **Canvas Confetti**.

## Key Features

- **Header Avatar & Studio Portrait** — Retouched studio portrait integrated in both the sticky header avatar (with live availability status) and editorial hero showcase.
- **Architectural Loading Screen & Smooth Motion** — Fast session preloader with orbital progress ring, Lenis inertia smooth scrolling, top scroll progress ribbon, mouse-reactive Hero constellation canvas, 3D tilt + spotlight project cards, GSAP ScrollTrigger reveals, and golden confetti on message submission.
- **Real Projects & Dedicated Detail Pages (`/projects/[slug]`)** — Showcases real production projects from `D:\8TH\laravel` (**OMNIA HIS**, **GYMNEX**, **Warraq**, **Aqar Vision**, **SMARTUP CRM**, **WhatsApp Gateway**, **Paw & Claw**, **Pickchance.com**, **IoT Safety**, **Mailroom**, plus **Basira** draft ready in Admin) with real product screenshots, fullscreen lightbox galleries, and bespoke SVG architecture schematics.
- **Engineering Visualizations (`#insights`)** — Interactive Recharts Bar Chart of real Eloquent domain model scale, Engineering Discipline Radar Chart, and an interactive MENA regional delivery network map.
- **Admin Studio & Live Message Inbox (`/admin`)** — Signed HTTP-only cookie authentication to manage projects (create, edit, publish/hide drafts, upload screenshots), edit experience & profile links, export JSON backups, and read/manage messages submitted directly from the Contact form.

## Local Development

```bash
npm install
npm run dev
```

- **Public Portfolio:** http://localhost:3000
- **Admin Studio:** http://localhost:3000/admin (default local password: `malik2026`)

## Deploy to Vercel

1. Push this directory to GitHub and import into [vercel.com/new](https://vercel.com/new).
2. Add Environment Variables in **Vercel Project Settings → Environment Variables** (see `.env.example`):
   - `ADMIN_PASSWORD` — your strong admin password
   - `ADMIN_SESSION_SECRET` — random 32+ character string
   - *(Optional, recommended for permanent cloud Admin edits & Contact Inbox on Vercel)* Add **Upstash Redis** from Vercel Marketplace so `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` are set automatically. Without Redis, local development persists to `data/*.json` and Vercel runs on the bundled seed + temporary memory fallback (with JSON backup export inside `/admin`).
3. Click **Deploy** — zero build configuration required.
