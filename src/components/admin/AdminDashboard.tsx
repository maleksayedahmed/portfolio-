"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Archive,
  ArrowUpRight,
  Briefcase,
  Check,
  CheckCircle2,
  Database,
  Download,
  Eye,
  EyeOff,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Moon,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  ShieldCheck,
  Star,
  Sun,
  Trash2,
  Upload,
  UserCog,
  X,
} from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";
import type {
  ContactMessage,
  DiagramVariant,
  ExperienceItem,
  PortfolioData,
  ProjectCategory,
  ProjectItem,
  StorageBackend,
} from "@/types/portfolio";

type AdminTab = "overview" | "messages" | "projects" | "experience" | "profile";

const CATEGORIES: Exclude<ProjectCategory, "All">[] = [
  "Healthcare & AI",
  "SaaS & Platforms",
  "CRM & Business",
  "Mobile & APIs",
  "IoT & DevTools",
];

const DIAGRAMS: DiagramVariant[] = [
  "omnia-his",
  "gymnex-saas",
  "warraq-api",
  "aqar-proptech",
  "smartup-crm",
  "whatsapp-gateway",
  "clinic-suite",
  "pickchance-b2b",
  "iot-systems",
  "mailroom-smtp",
  "basira-ai",
];

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 64);
}

function createBlankProject(nextIndex: number): ProjectItem {
  return {
    id: `prj_${Date.now()}`,
    slug: `new-project-${Date.now().toString().slice(-4)}`,
    index: String(nextIndex).padStart(2, "0"),
    title: "",
    subtitle: "",
    organization: "",
    location: "Abu Dhabi, UAE",
    period: "2026",
    role: "Full-Stack Architect",
    status: "Shipped",
    category: "SaaS & Platforms",
    tags: ["SaaS & Platforms"],
    diagram: "omnia-his",
    coverImage: "",
    gallery: [],
    summary: "",
    overview: [""],
    challenge: "",
    architecture: [""],
    features: [""],
    deliverables: [""],
    stack: ["Laravel", "PHP", "MySQL"],
    externalUrl: "",
    externalLabel: "Visit Live Project",
    githubUrl: "",
    highlightMetric: { label: "Scope", value: "Full-Stack Build" },
    metrics: [
      { label: "Stack", value: "Laravel" },
      { label: "Region", value: "MENA" },
    ],
    modelCount: 15,
    featured: true,
    isPublished: true,
  };
}

function createBlankExperience(): ExperienceItem {
  return {
    id: `exp_${Date.now()}`,
    role: "",
    company: "",
    location: "",
    countryCode: "AE",
    period: "2026 – Present",
    featured: true,
    summary: "",
    highlights: [""],
    stack: ["Laravel", "PHP"],
  };
}

export function AdminDashboard() {
  const { theme, toggleTheme } = useTheme();
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [usingDefaultPassword, setUsingDefaultPassword] = useState(false);
  const [storageBackend, setStorageBackend] = useState<StorageBackend>("local-json");

  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [portfolio, setPortfolio] = useState<PortfolioData | null>(null);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ kind: "ok" | "err"; text: string } | null>(
    null
  );

  // Inbox filter & selection
  const [msgFilter, setMsgFilter] = useState<"all" | "unread" | "read" | "archived">(
    "all"
  );
  const [selectedMsgId, setSelectedMsgId] = useState<string | null>(null);

  // Project editor state
  const [editingProject, setEditingProject] = useState<ProjectItem | null>(null);
  const [isNewProject, setIsNewProject] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Experience editor state
  const [editingExp, setEditingExp] = useState<ExperienceItem | null>(null);
  const [isNewExp, setIsNewExp] = useState(false);

  const showToast = useCallback((kind: "ok" | "err", text: string) => {
    setToast({ kind, text });
    window.setTimeout(() => setToast(null), 3600);
  }, []);

  const loadAdminData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [pRes, mRes] = await Promise.all([
        fetch("/api/portfolio?includeDrafts=true", { cache: "no-store" }),
        fetch("/api/messages", { cache: "no-store" }),
      ]);
      if (pRes.ok) {
        const pJson = (await pRes.json()) as {
          data: PortfolioData;
          storageBackend: StorageBackend;
        };
        setPortfolio(pJson.data);
        setStorageBackend(pJson.storageBackend);
      }
      if (mRes.ok) {
        const mJson = (await mRes.json()) as { messages: ContactMessage[] };
        setMessages(mJson.messages);
        if (mJson.messages.length > 0) {
          setSelectedMsgId((prev) => prev ?? mJson.messages[0].id);
        }
      }
    } catch {
      showToast("err", "Failed to load admin data.");
    } finally {
      setLoadingData(false);
    }
  }, [showToast]);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/auth/session", { cache: "no-store" });
        const json = (await res.json()) as {
          authenticated: boolean;
          storageBackend: StorageBackend;
          usingDefaultPassword: boolean;
        };
        setAuthenticated(json.authenticated);
        setStorageBackend(json.storageBackend);
        setUsingDefaultPassword(json.usingDefaultPassword);
        if (json.authenticated) {
          await loadAdminData();
        }
      } finally {
        setCheckingAuth(false);
      }
    })();
  }, [loadAdminData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setLoggingIn(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        setLoginError(err.error || "Invalid password.");
        return;
      }
      setAuthenticated(true);
      setPassword("");
      await loadAdminData();
    } catch {
      setLoginError("Could not sign in. Please try again.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setAuthenticated(false);
    setPortfolio(null);
    setMessages([]);
  };

  const persistPortfolio = async (next: PortfolioData, successMsg: string) => {
    setSaving(true);
    try {
      const res = await fetch("/api/portfolio", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      });
      if (!res.ok) {
        showToast("err", "Save failed. Please verify your session.");
        return false;
      }
      const json = (await res.json()) as {
        data: PortfolioData;
        storageBackend: StorageBackend;
      };
      setPortfolio(json.data);
      setStorageBackend(json.storageBackend);
      showToast("ok", successMsg);
      return true;
    } catch {
      showToast("err", "Network error while saving.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateMessageStatus = async (
    id: string,
    status: ContactMessage["status"]
  ) => {
    const res = await fetch(`/api/messages/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setMessages((prev) =>
        prev.map((m) => (m.id === id ? { ...m, status } : m))
      );
      showToast("ok", `Message marked as ${status}.`);
    }
  };

  const handleDeleteMessage = async (id: string) => {
    const res = await fetch(`/api/messages/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setMessages((prev) => {
        const next = prev.filter((m) => m.id !== id);
        if (selectedMsgId === id) {
          setSelectedMsgId(next[0]?.id ?? null);
        }
        return next;
      });
      showToast("ok", "Message deleted.");
    }
  };

  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: "cover" | "gallery"
  ) => {
    const file = e.target.files?.[0];
    if (!file || !editingProject) return;
    setUploadingImage(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: form });
      const json = (await res.json()) as { ok?: boolean; url?: string; error?: string };
      if (!res.ok || !json.url) {
        showToast("err", json.error || "Upload failed.");
        return;
      }
      if (target === "cover") {
        setEditingProject({ ...editingProject, coverImage: json.url });
      } else {
        setEditingProject({
          ...editingProject,
          gallery: [
            ...editingProject.gallery,
            { src: json.url, alt: editingProject.title || "Project preview", caption: "" },
          ],
        });
      }
      showToast("ok", "Image uploaded successfully.");
    } catch {
      showToast("err", "Upload failed.");
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  };

  const handleSaveProjectForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!portfolio || !editingProject) return;

    const cleanSlug =
      editingProject.slug.trim() || slugify(editingProject.title) || `project-${Date.now()}`;
    const cleaned: ProjectItem = {
      ...editingProject,
      slug: cleanSlug,
      tags: editingProject.tags.length > 0 ? editingProject.tags : [editingProject.category],
      overview: editingProject.overview.map((s) => s.trim()).filter(Boolean),
      architecture: editingProject.architecture.map((s) => s.trim()).filter(Boolean),
      features: editingProject.features.map((s) => s.trim()).filter(Boolean),
      deliverables: editingProject.deliverables.map((s) => s.trim()).filter(Boolean),
      stack: editingProject.stack.map((s) => s.trim()).filter(Boolean),
    };

    const nextProjects = isNewProject
      ? [cleaned, ...portfolio.projects]
      : portfolio.projects.map((p) => (p.id === cleaned.id ? cleaned : p));

    const reindexed = nextProjects.map((p, i) => ({
      ...p,
      index: String(i + 1).padStart(2, "0"),
    }));

    const ok = await persistPortfolio(
      { ...portfolio, projects: reindexed },
      isNewProject ? "Project created and published!" : "Project updated!"
    );
    if (ok) {
      setEditingProject(null);
      setIsNewProject(false);
    }
  };

  const handleDeleteProject = async (id: string) => {
    if (!portfolio) return;
    const nextProjects = portfolio.projects
      .filter((p) => p.id !== id)
      .map((p, i) => ({ ...p, index: String(i + 1).padStart(2, "0") }));
    await persistPortfolio(
      { ...portfolio, projects: nextProjects },
      "Project removed."
    );
  };

  const handleToggleProjectFlag = async (
    id: string,
    field: "isPublished" | "featured"
  ) => {
    if (!portfolio) return;
    const nextProjects = portfolio.projects.map((p) =>
      p.id === id ? { ...p, [field]: !p[field] } : p
    );
    await persistPortfolio(
      { ...portfolio, projects: nextProjects },
      field === "isPublished" ? "Project visibility updated." : "Featured flag updated."
    );
  };

  const handleSaveExperience = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!portfolio || !editingExp) return;
    const cleaned: ExperienceItem = {
      ...editingExp,
      highlights: editingExp.highlights.map((h) => h.trim()).filter(Boolean),
      stack: editingExp.stack.map((s) => s.trim()).filter(Boolean),
    };
    const nextExps = isNewExp
      ? [cleaned, ...portfolio.experiences]
      : portfolio.experiences.map((ex) => (ex.id === cleaned.id ? cleaned : ex));
    const ok = await persistPortfolio(
      { ...portfolio, experiences: nextExps },
      isNewExp ? "Experience added." : "Experience updated."
    );
    if (ok) {
      setEditingExp(null);
      setIsNewExp(false);
    }
  };

  const handleDeleteExperience = async (id: string) => {
    if (!portfolio) return;
    const nextExps = portfolio.experiences.filter((ex) => ex.id !== id);
    await persistPortfolio({ ...portfolio, experiences: nextExps }, "Experience deleted.");
  };

  const handleExportSnapshot = () => {
    if (!portfolio) return;
    const blob = new Blob([JSON.stringify(portfolio, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `malik-portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleResetToSeed = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/portfolio", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reset" }),
      });
      if (res.ok) {
        const json = (await res.json()) as { data: PortfolioData };
        setPortfolio(json.data);
        showToast("ok", "Portfolio reset to original seed data.");
      }
    } finally {
      setSaving(false);
    }
  };

  const unreadCount = useMemo(
    () => messages.filter((m) => m.status === "unread").length,
    [messages]
  );

  const filteredMessages = useMemo(() => {
    if (msgFilter === "all") return messages;
    return messages.filter((m) => m.status === msgFilter);
  }, [messages, msgFilter]);

  const selectedMessage = useMemo(
    () =>
      filteredMessages.find((m) => m.id === selectedMsgId) ??
      filteredMessages[0] ??
      null,
    [filteredMessages, selectedMsgId]
  );

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] text-[var(--fg)]">
        <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-widest text-[var(--fg-muted)]">
          <RefreshCw className="h-4 w-4 animate-spin text-[var(--accent)]" />
          <span>Verifying Admin Session...</span>
        </div>
      </div>
    );
  }

  // LOGIN GATE
  if (!authenticated) {
    return (
      <div className="bg-architectural-grid flex min-h-screen flex-col items-center justify-center bg-[var(--bg)] px-5 py-12 text-[var(--fg)]">
        <div
          className="w-full max-w-md rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-7 sm:p-8"
          style={{ boxShadow: "var(--shadow-card)" }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative h-11 w-11 overflow-hidden rounded-full border border-[var(--accent)]">
                <Image
                  src="/images/malik-portrait.jpg"
                  alt="Malik Sayed Ahmed"
                  fill
                  sizes="44px"
                  className="object-cover object-top"
                />
              </div>
              <div>
                <p className="text-sm font-semibold text-[var(--fg)]">Admin Studio</p>
                <p className="font-mono text-[11px] text-[var(--fg-faint)]">
                  Malik Sayed Ahmed · CMS
                </p>
              </div>
            </div>
            <Link
              href="/"
              className="rounded-full border border-[var(--border)] px-3 py-1 text-xs text-[var(--fg-muted)] hover:border-[var(--accent)] hover:text-[var(--fg)]"
            >
              ← Portfolio
            </Link>
          </div>

          <div className="mt-6 border-t border-[var(--border)] pt-6">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-[var(--accent)]">
              <Lock className="h-3 w-3" />
              <span>Protected Console</span>
            </div>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-[var(--fg)]">
              Sign in to manage portfolio &amp; inbox
            </h1>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--fg-muted)]">
              Manage live projects, upload screenshots, update experience &amp; profile copy, and
              respond to client messages.
            </p>

            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="admin-password"
                  className="block font-mono text-[11px] uppercase tracking-wider text-[var(--fg-faint)]"
                >
                  Admin Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  autoComplete="current-password"
                  required
                  autoFocus
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>

              {loginError && (
                <p className="rounded-xl border border-red-500/35 bg-red-500/10 px-3.5 py-2 text-xs text-red-400">
                  {loginError}
                </p>
              )}

              <button
                type="submit"
                disabled={loggingIn}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--fg)] px-5 py-3 text-sm font-medium text-[var(--bg)] transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>{loggingIn ? "Signing in..." : "Unlock Admin Studio"}</span>
              </button>
            </form>

            {usingDefaultPassword && (
              <div className="mt-5 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] p-3.5 text-xs leading-relaxed text-[var(--fg-muted)]">
                <span className="font-semibold text-[var(--fg)]">Local default password:</span>{" "}
                <code className="rounded bg-[var(--bg)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--accent)]">
                  malik2026
                </code>
                . Set <code className="font-mono text-[11px]">ADMIN_PASSWORD</code> in Vercel
                Environment Variables before deploying publicly.
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // AUTHENTICATED ADMIN DASHBOARD
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)]">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--bg)]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="relative h-9 w-9 overflow-hidden rounded-full border border-[var(--accent)]">
              <Image
                src="/images/malik-portrait.jpg"
                alt="Malik Sayed Ahmed"
                fill
                className="object-cover object-top"
              />
            </div>
            <div>
              <p className="text-sm font-semibold leading-tight text-[var(--fg)]">
                Malik Admin Studio
              </p>
              <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent)]">
                {storageBackend === "upstash-redis"
                  ? "Cloud Redis Storage"
                  : storageBackend === "local-json"
                    ? "Local JSON Storage"
                    : "Vercel Memory Mode"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-1.5 text-xs font-medium text-[var(--fg)] transition-colors hover:border-[var(--accent)]"
            >
              <span>View Site</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              onClick={loadAdminData}
              aria-label="Refresh data"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-muted)] hover:text-[var(--fg)]"
            >
              <RefreshCw className={`h-4 w-4 ${loadingData ? "animate-spin" : ""}`} />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-muted)] hover:text-[var(--fg)]"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--fg-muted)] hover:border-red-500/40 hover:text-red-400"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed right-5 bottom-5 z-50 flex items-center gap-2 rounded-xl border border-[var(--accent-border)] bg-[var(--bg-elevated)] px-4 py-3 text-xs font-medium text-[var(--fg)] shadow-2xl">
          <CheckCircle2
            className={`h-4 w-4 ${
              toast.kind === "ok" ? "text-[var(--live)]" : "text-red-400"
            }`}
          />
          <span>{toast.text}</span>
        </div>
      )}

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3">
          <nav className="flex flex-row gap-1.5 overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-2 lg:flex-col">
            {[
              { id: "overview" as const, label: "Overview", icon: LayoutDashboard },
              {
                id: "messages" as const,
                label: "Inbox Messages",
                icon: Inbox,
                badge: unreadCount,
              },
              {
                id: "projects" as const,
                label: "Projects",
                icon: FolderKanban,
                badge: portfolio?.projects.length,
              },
              {
                id: "experience" as const,
                label: "Experience",
                icon: Briefcase,
                badge: portfolio?.experiences.length,
              },
              { id: "profile" as const, label: "Profile & Links", icon: UserCog },
            ].map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex shrink-0 items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-xs font-medium transition-colors ${
                    active
                      ? "bg-[var(--accent-soft)] text-[var(--fg)] ring-1 ring-[var(--accent-border)]"
                      : "text-[var(--fg-muted)] hover:bg-[var(--bg)] hover:text-[var(--fg)]"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon
                      className={`h-4 w-4 ${
                        active ? "text-[var(--accent)]" : "text-[var(--fg-faint)]"
                      }`}
                    />
                    <span>{item.label}</span>
                  </span>
                  {typeof item.badge === "number" && item.badge > 0 && (
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${
                        item.id === "messages" && unreadCount > 0
                          ? "bg-[var(--accent)] font-semibold text-[#0a0c10]"
                          : "border border-[var(--border)] bg-[var(--bg)] text-[var(--fg-muted)]"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Storage Status Hint */}
          <div className="mt-4 hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4 text-xs lg:block">
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-[var(--accent)]">
              <Database className="h-3.5 w-3.5" />
              <span>Persistence Mode</span>
            </div>
            <p className="mt-2 leading-relaxed text-[var(--fg-muted)]">
              {storageBackend === "upstash-redis"
                ? "Connected to Upstash Redis / Vercel KV. All edits and contact messages persist globally."
                : storageBackend === "local-json"
                  ? "Saving directly to local data/ JSON files. On Vercel, connect free Upstash Redis env vars for cloud persistence."
                  : "Running on read-only Vercel serverless filesystem without Redis env vars. Add UPSTASH_REDIS_REST_URL & TOKEN in Vercel settings for permanent cloud writes."}
            </p>
            <button
              type="button"
              onClick={handleExportSnapshot}
              className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 font-mono text-[11px] text-[var(--fg)] hover:border-[var(--accent)]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export JSON Backup</span>
            </button>
          </div>
        </aside>

        {/* Main Panel */}
        <main className="lg:col-span-9">
          {!portfolio ? (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-10 text-center text-sm text-[var(--fg-muted)]">
              Loading portfolio records...
            </div>
          ) : (
            <>
              {/* OVERVIEW TAB */}
              {activeTab === "overview" && (
                <div className="space-y-6">
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5">
                      <p className="font-mono text-[11px] uppercase text-[var(--fg-faint)]">
                        Published Projects
                      </p>
                      <p className="mt-2 font-serif text-4xl text-[var(--fg)]">
                        {portfolio.projects.filter((p) => p.isPublished).length}
                      </p>
                      <p className="mt-1 text-xs text-[var(--fg-muted)]">
                        {portfolio.projects.filter((p) => !p.isPublished).length} hidden drafts
                      </p>
                    </div>

                    <div className="rounded-2xl border border-[var(--accent-border)] bg-[var(--accent-soft)] p-5">
                      <p className="font-mono text-[11px] uppercase text-[var(--accent)]">
                        Unread Messages
                      </p>
                      <p className="mt-2 font-serif text-4xl text-[var(--fg)]">
                        {unreadCount}
                      </p>
                      <p className="mt-1 text-xs text-[var(--fg-muted)]">
                        {messages.length} total inbox entries
                      </p>
                    </div>

                    <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5">
                      <p className="font-mono text-[11px] uppercase text-[var(--fg-faint)]">
                        Career Entries
                      </p>
                      <p className="mt-2 font-serif text-4xl text-[var(--fg)]">
                        {portfolio.experiences.length}
                      </p>
                      <p className="mt-1 text-xs text-[var(--fg-muted)]">
                        Across 5 MENA regions
                      </p>
                    </div>

                    <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5">
                      <p className="font-mono text-[11px] uppercase text-[var(--fg-faint)]">
                        Last Saved
                      </p>
                      <p className="mt-2 font-mono text-sm font-semibold text-[var(--fg)]">
                        {new Date(portfolio.updatedAt).toLocaleDateString()}
                      </p>
                      <p className="mt-1 font-mono text-[11px] text-[var(--fg-muted)]">
                        {new Date(portfolio.updatedAt).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6">
                    <h2 className="text-base font-semibold text-[var(--fg)]">
                      Quick Studio Actions
                    </h2>
                    <div className="mt-4 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab("projects");
                          setIsNewProject(true);
                          setEditingProject(
                            createBlankProject(portfolio.projects.length + 1)
                          );
                        }}
                        className="inline-flex items-center gap-2 rounded-xl bg-[var(--fg)] px-4 py-2.5 text-xs font-medium text-[var(--bg)]"
                      >
                        <Plus className="h-4 w-4" />
                        <span>Add New Project</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab("messages")}
                        className="inline-flex items-center gap-2 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] px-4 py-2.5 text-xs font-medium text-[var(--fg)]"
                      >
                        <Inbox className="h-4 w-4 text-[var(--accent)]" />
                        <span>Open Inbox ({unreadCount} unread)</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleExportSnapshot}
                        className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-4 py-2.5 text-xs font-medium text-[var(--fg)]"
                      >
                        <Download className="h-4 w-4" />
                        <span>Export Portfolio JSON</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleResetToSeed}
                        disabled={saving}
                        className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] px-4 py-2.5 text-xs font-medium text-[var(--fg-muted)] hover:border-red-500/40 hover:text-red-400"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Reset to Seed Defaults</span>
                      </button>
                    </div>
                  </div>

                  {/* Recent Messages Preview */}
                  <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6">
                    <div className="flex items-center justify-between">
                      <h2 className="text-base font-semibold text-[var(--fg)]">
                        Latest Inquiries
                      </h2>
                      <button
                        type="button"
                        onClick={() => setActiveTab("messages")}
                        className="font-mono text-xs text-[var(--accent)] hover:underline"
                      >
                        View all →
                      </button>
                    </div>
                    {messages.length === 0 ? (
                      <p className="mt-4 text-xs text-[var(--fg-muted)]">
                        No messages yet. Any inquiry submitted through the Contact form on your
                        homepage appears here automatically.
                      </p>
                    ) : (
                      <div className="mt-4 divide-y divide-[var(--border)]">
                        {messages.slice(0, 4).map((msg) => (
                          <button
                            key={msg.id}
                            type="button"
                            onClick={() => {
                              setSelectedMsgId(msg.id);
                              setActiveTab("messages");
                            }}
                            className="flex w-full items-center justify-between gap-4 py-3 text-left transition-colors hover:text-[var(--accent)]"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                {msg.status === "unread" && (
                                  <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
                                )}
                                <p className="truncate text-sm font-medium text-[var(--fg)]">
                                  {msg.name}
                                </p>
                                <span className="rounded-full border border-[var(--border)] px-2 py-0.5 font-mono text-[10px] text-[var(--fg-muted)]">
                                  {msg.topic}
                                </span>
                              </div>
                              <p className="mt-0.5 truncate text-xs text-[var(--fg-muted)]">
                                {msg.message}
                              </p>
                            </div>
                            <span className="shrink-0 font-mono text-[11px] text-[var(--fg-faint)]">
                              {new Date(msg.createdAt).toLocaleDateString()}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* MESSAGES INBOX TAB */}
              {activeTab === "messages" && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-semibold text-[var(--fg)]">
                        Messages Inbox
                      </h2>
                      <p className="text-xs text-[var(--fg-muted)]">
                        Direct submissions from your portfolio contact form.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(["all", "unread", "read", "archived"] as const).map((f) => (
                        <button
                          key={f}
                          type="button"
                          onClick={() => setMsgFilter(f)}
                          className={`rounded-full border px-3 py-1 font-mono text-[11px] capitalize ${
                            msgFilter === f
                              ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--fg)]"
                              : "border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-muted)]"
                          }`}
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                  </div>

                  {filteredMessages.length === 0 ? (
                    <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-12 text-center">
                      <Inbox className="mx-auto h-8 w-8 text-[var(--fg-faint)]" />
                      <p className="mt-3 text-sm font-medium text-[var(--fg)]">
                        No messages in &ldquo;{msgFilter}&rdquo;
                      </p>
                      <p className="mt-1 text-xs text-[var(--fg-muted)]">
                        Test submitting a message on the Contact section of your homepage to see
                        it arrive here in real time.
                      </p>
                    </div>
                  ) : (
                    <div className="grid gap-4 lg:grid-cols-12">
                      {/* Message List */}
                      <div className="max-h-[560px] divide-y divide-[var(--border)] overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] lg:col-span-5">
                        {filteredMessages.map((msg) => {
                          const selected = selectedMessage?.id === msg.id;
                          return (
                            <button
                              key={msg.id}
                              type="button"
                              onClick={() => {
                                setSelectedMsgId(msg.id);
                                if (msg.status === "unread") {
                                  void handleUpdateMessageStatus(msg.id, "read");
                                }
                              }}
                              className={`block w-full p-4 text-left transition-colors ${
                                selected
                                  ? "bg-[var(--accent-soft)]"
                                  : "hover:bg-[var(--bg)]/60"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="flex items-center gap-2 text-sm font-semibold text-[var(--fg)]">
                                  {msg.status === "unread" && (
                                    <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
                                  )}
                                  {msg.name}
                                </span>
                                <span className="font-mono text-[10px] text-[var(--fg-faint)]">
                                  {new Date(msg.createdAt).toLocaleDateString()}
                                </span>
                              </div>
                              <p className="mt-0.5 truncate font-mono text-[11px] text-[var(--accent)]">
                                {msg.topic}
                              </p>
                              <p className="mt-1 line-clamp-2 text-xs text-[var(--fg-muted)]">
                                {msg.message}
                              </p>
                            </button>
                          );
                        })}
                      </div>

                      {/* Message Detail */}
                      {selectedMessage && (
                        <div className="flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 lg:col-span-7">
                          <div>
                            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border)] pb-4">
                              <div>
                                <div className="flex items-center gap-2">
                                  <h3 className="text-lg font-semibold text-[var(--fg)]">
                                    {selectedMessage.name}
                                  </h3>
                                  <span className="rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[10px] uppercase text-[var(--accent)]">
                                    {selectedMessage.status}
                                  </span>
                                </div>
                                <p className="mt-1 font-mono text-xs text-[var(--fg-muted)]">
                                  {selectedMessage.email}
                                  {selectedMessage.company
                                    ? ` · ${selectedMessage.company}`
                                    : ""}
                                </p>
                              </div>
                              <span className="font-mono text-[11px] text-[var(--fg-faint)]">
                                {new Date(selectedMessage.createdAt).toLocaleString()}
                              </span>
                            </div>

                            <div className="mt-4 inline-flex rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1 font-mono text-xs text-[var(--fg)]">
                              Topic: {selectedMessage.topic}
                            </div>

                            <div className="mt-5 whitespace-pre-wrap rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-4 text-sm leading-relaxed text-[var(--fg)]">
                              {selectedMessage.message}
                            </div>
                          </div>

                          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-4">
                            <div className="flex flex-wrap gap-2">
                              <a
                                href={`mailto:${selectedMessage.email}?subject=${encodeURIComponent(
                                  `Re: ${selectedMessage.topic}`
                                )}`}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--fg)] px-4 py-2 text-xs font-medium text-[var(--bg)]"
                              >
                                <Mail className="h-3.5 w-3.5" />
                                <span>Reply via Email</span>
                              </a>
                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateMessageStatus(
                                    selectedMessage.id,
                                    selectedMessage.status === "unread" ? "read" : "unread"
                                  )
                                }
                                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] px-3 py-2 text-xs text-[var(--fg)]"
                              >
                                <Check className="h-3.5 w-3.5" />
                                <span>
                                  {selectedMessage.status === "unread"
                                    ? "Mark Read"
                                    : "Mark Unread"}
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateMessageStatus(selectedMessage.id, "archived")
                                }
                                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] px-3 py-2 text-xs text-[var(--fg-muted)] hover:text-[var(--fg)]"
                              >
                                <Archive className="h-3.5 w-3.5" />
                                <span>Archive</span>
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleDeleteMessage(selectedMessage.id)}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/30 px-3 py-2 text-xs text-red-400 hover:bg-red-500/10"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>Delete</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* PROJECTS MANAGER TAB */}
              {activeTab === "projects" && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-semibold text-[var(--fg)]">
                        Projects Manager ({portfolio.projects.length})
                      </h2>
                      <p className="text-xs text-[var(--fg-muted)]">
                        Publish drafts, upload real screenshots, and edit dedicated project
                        pages.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setIsNewProject(true);
                        setEditingProject(
                          createBlankProject(portfolio.projects.length + 1)
                        );
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--fg)] px-4 py-2.5 text-xs font-medium text-[var(--bg)]"
                    >
                      <Plus className="h-4 w-4" />
                      <span>New Project</span>
                    </button>
                  </div>

                  {/* Project Editor Modal/Card */}
                  {editingProject && (
                    <form
                      onSubmit={handleSaveProjectForm}
                      className="rounded-2xl border border-[var(--accent-border)] bg-[var(--bg-elevated)] p-6 space-y-5"
                    >
                      <div className="flex items-center justify-between border-b border-[var(--border)] pb-4">
                        <h3 className="text-base font-semibold text-[var(--fg)]">
                          {isNewProject ? "Create Project" : `Edit: ${editingProject.title}`}
                        </h3>
                        <button
                          type="button"
                          onClick={() => setEditingProject(null)}
                          className="rounded-lg border border-[var(--border)] p-1.5 text-[var(--fg-muted)] hover:text-[var(--fg)]"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="block font-mono text-[10px] uppercase text-[var(--fg-faint)]">
                            Title *
                          </label>
                          <input
                            required
                            value={editingProject.title}
                            onChange={(e) =>
                              setEditingProject({
                                ...editingProject,
                                title: e.target.value,
                                slug: isNewProject
                                  ? slugify(e.target.value)
                                  : editingProject.slug,
                              })
                            }
                            className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--fg)]"
                          />
                        </div>
                        <div>
                          <label className="block font-mono text-[10px] uppercase text-[var(--fg-faint)]">
                            URL Slug (/projects/slug) *
                          </label>
                          <input
                            required
                            value={editingProject.slug}
                            onChange={(e) =>
                              setEditingProject({
                                ...editingProject,
                                slug: slugify(e.target.value),
                              })
                            }
                            className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 font-mono text-xs text-[var(--fg)]"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block font-mono text-[10px] uppercase text-[var(--fg-faint)]">
                            Subtitle
                          </label>
                          <input
                            value={editingProject.subtitle}
                            onChange={(e) =>
                              setEditingProject({
                                ...editingProject,
                                subtitle: e.target.value,
                              })
                            }
                            className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--fg)]"
                          />
                        </div>
                        <div>
                          <label className="block font-mono text-[10px] uppercase text-[var(--fg-faint)]">
                            Category
                          </label>
                          <select
                            value={editingProject.category}
                            onChange={(e) => {
                              const cat = e.target.value as Exclude<ProjectCategory, "All">;
                              setEditingProject({
                                ...editingProject,
                                category: cat,
                                tags: [cat],
                              });
                            }}
                            className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--fg)]"
                          >
                            {CATEGORIES.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block font-mono text-[10px] uppercase text-[var(--fg-faint)]">
                            Architecture Diagram Preset
                          </label>
                          <select
                            value={editingProject.diagram}
                            onChange={(e) =>
                              setEditingProject({
                                ...editingProject,
                                diagram: e.target.value as DiagramVariant,
                              })
                            }
                            className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 font-mono text-xs text-[var(--fg)]"
                          >
                            {DIAGRAMS.map((d) => (
                              <option key={d} value={d}>
                                {d}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block font-mono text-[10px] uppercase text-[var(--fg-faint)]">
                            Organization / Client
                          </label>
                          <input
                            value={editingProject.organization}
                            onChange={(e) =>
                              setEditingProject({
                                ...editingProject,
                                organization: e.target.value,
                              })
                            }
                            className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--fg)]"
                          />
                        </div>
                        <div>
                          <label className="block font-mono text-[10px] uppercase text-[var(--fg-faint)]">
                            Period &amp; Role
                          </label>
                          <div className="mt-1 grid grid-cols-2 gap-2">
                            <input
                              value={editingProject.period}
                              placeholder="2026"
                              onChange={(e) =>
                                setEditingProject({
                                  ...editingProject,
                                  period: e.target.value,
                                })
                              }
                              className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs text-[var(--fg)]"
                            />
                            <input
                              value={editingProject.role}
                              placeholder="Solo Architect"
                              onChange={(e) =>
                                setEditingProject({
                                  ...editingProject,
                                  role: e.target.value,
                                })
                              }
                              className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs text-[var(--fg)]"
                            />
                          </div>
                        </div>

                        {/* Cover Image URL + Upload */}
                        <div className="sm:col-span-2">
                          <label className="block font-mono text-[10px] uppercase text-[var(--fg-faint)]">
                            Cover Image Path or URL
                          </label>
                          <div className="mt-1 flex flex-wrap gap-2">
                            <input
                              value={editingProject.coverImage || ""}
                              placeholder="/images/projects/omnia-portal.png or https://..."
                              onChange={(e) =>
                                setEditingProject({
                                  ...editingProject,
                                  coverImage: e.target.value,
                                })
                              }
                              className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 font-mono text-xs text-[var(--fg)]"
                            />
                            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3.5 py-2 text-xs font-medium text-[var(--fg)]">
                              <Upload className="h-3.5 w-3.5 text-[var(--accent)]" />
                              <span>{uploadingImage ? "Uploading..." : "Upload Cover"}</span>
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => handleImageUpload(e, "cover")}
                              />
                            </label>
                            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3.5 py-2 text-xs font-medium text-[var(--fg)]">
                              <Plus className="h-3.5 w-3.5" />
                              <span>Add Gallery Image</span>
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => handleImageUpload(e, "gallery")}
                              />
                            </label>
                          </div>
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block font-mono text-[10px] uppercase text-[var(--fg-faint)]">
                            Summary *
                          </label>
                          <textarea
                            rows={2}
                            required
                            value={editingProject.summary}
                            onChange={(e) =>
                              setEditingProject({
                                ...editingProject,
                                summary: e.target.value,
                              })
                            }
                            className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--fg)]"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block font-mono text-[10px] uppercase text-[var(--fg-faint)]">
                            Tech Stack (comma separated)
                          </label>
                          <input
                            value={editingProject.stack.join(", ")}
                            onChange={(e) =>
                              setEditingProject({
                                ...editingProject,
                                stack: e.target.value.split(",").map((s) => s.trim()),
                              })
                            }
                            className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 font-mono text-xs text-[var(--fg)]"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block font-mono text-[10px] uppercase text-[var(--fg-faint)]">
                            Key Features (one per line)
                          </label>
                          <textarea
                            rows={4}
                            value={editingProject.features.join("\n")}
                            onChange={(e) =>
                              setEditingProject({
                                ...editingProject,
                                features: e.target.value.split("\n"),
                              })
                            }
                            className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs text-[var(--fg)]"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block font-mono text-[10px] uppercase text-[var(--fg-faint)]">
                            Architecture Highlights (one per line)
                          </label>
                          <textarea
                            rows={3}
                            value={editingProject.architecture.join("\n")}
                            onChange={(e) =>
                              setEditingProject({
                                ...editingProject,
                                architecture: e.target.value.split("\n"),
                              })
                            }
                            className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs text-[var(--fg)]"
                          />
                        </div>

                        <div>
                          <label className="block font-mono text-[10px] uppercase text-[var(--fg-faint)]">
                            Live URL (optional)
                          </label>
                          <input
                            value={editingProject.externalUrl || ""}
                            placeholder="https://..."
                            onChange={(e) =>
                              setEditingProject({
                                ...editingProject,
                                externalUrl: e.target.value,
                              })
                            }
                            className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 font-mono text-xs text-[var(--fg)]"
                          />
                        </div>

                        <div>
                          <label className="block font-mono text-[10px] uppercase text-[var(--fg-faint)]">
                            Domain Model Count (for analytics chart)
                          </label>
                          <input
                            type="number"
                            value={editingProject.modelCount ?? 0}
                            onChange={(e) =>
                              setEditingProject({
                                ...editingProject,
                                modelCount: Number(e.target.value) || 0,
                              })
                            }
                            className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 font-mono text-xs text-[var(--fg)]"
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
                        <div className="flex items-center gap-4 text-xs">
                          <label className="inline-flex cursor-pointer items-center gap-2">
                            <input
                              type="checkbox"
                              checked={editingProject.isPublished}
                              onChange={(e) =>
                                setEditingProject({
                                  ...editingProject,
                                  isPublished: e.target.checked,
                                })
                              }
                            />
                            <span>Published</span>
                          </label>
                          <label className="inline-flex cursor-pointer items-center gap-2">
                            <input
                              type="checkbox"
                              checked={editingProject.featured}
                              onChange={(e) =>
                                setEditingProject({
                                  ...editingProject,
                                  featured: e.target.checked,
                                })
                              }
                            />
                            <span>Featured</span>
                          </label>
                        </div>

                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingProject(null)}
                            className="rounded-xl border border-[var(--border)] px-4 py-2 text-xs text-[var(--fg-muted)]"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={saving}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--fg)] px-5 py-2 text-xs font-medium text-[var(--bg)]"
                          >
                            <Save className="h-3.5 w-3.5" />
                            <span>{saving ? "Saving..." : "Save Project"}</span>
                          </button>
                        </div>
                      </div>
                    </form>
                  )}

                  {/* Projects Table List */}
                  <div className="divide-y divide-[var(--border)] overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)]">
                    {portfolio.projects.map((prj) => (
                      <div
                        key={prj.id}
                        className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center"
                      >
                        <div className="flex items-center gap-3.5">
                          <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--bg)]">
                            {prj.coverImage ? (
                              <Image
                                src={prj.coverImage}
                                alt={prj.title}
                                fill
                                sizes="80px"
                                className="object-cover"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center font-mono text-[10px] text-[var(--accent)]">
                                SYS-{prj.index}
                              </div>
                            )}
                          </div>
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-semibold text-[var(--fg)]">
                                {prj.title}
                              </span>
                              {!prj.isPublished && (
                                <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] text-amber-400">
                                  DRAFT
                                </span>
                              )}
                              {prj.featured && (
                                <Star className="h-3.5 w-3.5 fill-[var(--accent)] text-[var(--accent)]" />
                              )}
                            </div>
                            <p className="mt-0.5 font-mono text-[11px] text-[var(--fg-muted)]">
                              /projects/{prj.slug} · {prj.category}
                            </p>
                            {prj.adminNote && (
                              <p className="mt-1 text-[11px] text-amber-400/90">
                                Note: {prj.adminNote}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            href={`/projects/${prj.slug}`}
                            target="_blank"
                            className="rounded-lg border border-[var(--border)] p-2 text-[var(--fg-muted)] hover:border-[var(--accent)] hover:text-[var(--fg)]"
                            title="Open Project Page"
                          >
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </Link>
                          <button
                            type="button"
                            onClick={() =>
                              handleToggleProjectFlag(prj.id, "isPublished")
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-2.5 py-1.5 font-mono text-[11px] text-[var(--fg)] hover:border-[var(--accent)]"
                          >
                            {prj.isPublished ? (
                              <>
                                <Eye className="h-3.5 w-3.5 text-[var(--live)]" />
                                <span>Live</span>
                              </>
                            ) : (
                              <>
                                <EyeOff className="h-3.5 w-3.5 text-[var(--fg-faint)]" />
                                <span>Hidden</span>
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setIsNewProject(false);
                              setEditingProject(prj);
                            }}
                            className="rounded-lg border border-[var(--border)] p-2 text-[var(--fg)] hover:border-[var(--accent)]"
                            title="Edit Project"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProject(prj.id)}
                            className="rounded-lg border border-red-500/30 p-2 text-red-400 hover:bg-red-500/10"
                            title="Delete Project"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* EXPERIENCE TAB */}
              {activeTab === "experience" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-lg font-semibold text-[var(--fg)]">
                        Career Experience
                      </h2>
                      <p className="text-xs text-[var(--fg-muted)]">
                        Update roles, dates, and regional achievements.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setIsNewExp(true);
                        setEditingExp(createBlankExperience());
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--fg)] px-4 py-2 text-xs font-medium text-[var(--bg)]"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Add Role</span>
                    </button>
                  </div>

                  {editingExp && (
                    <form
                      onSubmit={handleSaveExperience}
                      className="space-y-4 rounded-2xl border border-[var(--accent-border)] bg-[var(--bg-elevated)] p-6"
                    >
                      <div className="grid gap-3 sm:grid-cols-2">
                        <input
                          required
                          placeholder="Role Title"
                          value={editingExp.role}
                          onChange={(e) =>
                            setEditingExp({ ...editingExp, role: e.target.value })
                          }
                          className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm"
                        />
                        <input
                          required
                          placeholder="Company"
                          value={editingExp.company}
                          onChange={(e) =>
                            setEditingExp({ ...editingExp, company: e.target.value })
                          }
                          className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm"
                        />
                        <input
                          placeholder="Location (e.g. Abu Dhabi, UAE)"
                          value={editingExp.location}
                          onChange={(e) =>
                            setEditingExp({ ...editingExp, location: e.target.value })
                          }
                          className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm"
                        />
                        <input
                          placeholder="Period (e.g. Aug 2025 – Present)"
                          value={editingExp.period}
                          onChange={(e) =>
                            setEditingExp({ ...editingExp, period: e.target.value })
                          }
                          className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm"
                        />
                      </div>
                      <textarea
                        rows={2}
                        placeholder="Short summary"
                        value={editingExp.summary}
                        onChange={(e) =>
                          setEditingExp({ ...editingExp, summary: e.target.value })
                        }
                        className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm"
                      />
                      <textarea
                        rows={3}
                        placeholder="Impact bullets (one per line)"
                        value={editingExp.highlights.join("\n")}
                        onChange={(e) =>
                          setEditingExp({
                            ...editingExp,
                            highlights: e.target.value.split("\n"),
                          })
                        }
                        className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingExp(null)}
                          className="rounded-xl border border-[var(--border)] px-4 py-2 text-xs"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={saving}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--fg)] px-4 py-2 text-xs font-medium text-[var(--bg)]"
                        >
                          <Save className="h-3.5 w-3.5" />
                          <span>Save Role</span>
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)]">
                    {portfolio.experiences.map((exp) => (
                      <div
                        key={exp.id}
                        className="flex items-center justify-between gap-4 p-4"
                      >
                        <div>
                          <p className="text-sm font-semibold text-[var(--fg)]">
                            {exp.role} ·{" "}
                            <span className="text-[var(--accent)]">{exp.company}</span>
                          </p>
                          <p className="font-mono text-[11px] text-[var(--fg-muted)]">
                            {exp.location} · {exp.period}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setIsNewExp(false);
                              setEditingExp(exp);
                            }}
                            className="rounded-lg border border-[var(--border)] p-2 hover:border-[var(--accent)]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteExperience(exp.id)}
                            className="rounded-lg border border-red-500/30 p-2 text-red-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* PROFILE & LINKS TAB */}
              {activeTab === "profile" && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void persistPortfolio(portfolio, "Profile settings saved!");
                  }}
                  className="space-y-5 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6"
                >
                  <div>
                    <h2 className="text-lg font-semibold text-[var(--fg)]">
                      Profile &amp; Contact Settings
                    </h2>
                    <p className="text-xs text-[var(--fg-muted)]">
                      Changes update your public homepage immediately.
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block font-mono text-[10px] uppercase text-[var(--fg-faint)]">
                        Full Name
                      </label>
                      <input
                        value={portfolio.profile.fullName}
                        onChange={(e) =>
                          setPortfolio({
                            ...portfolio,
                            profile: { ...portfolio.profile, fullName: e.target.value },
                          })
                        }
                        className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] uppercase text-[var(--fg-faint)]">
                        Availability Eyebrow
                      </label>
                      <input
                        value={portfolio.profile.availability}
                        onChange={(e) =>
                          setPortfolio({
                            ...portfolio,
                            profile: {
                              ...portfolio.profile,
                              availability: e.target.value,
                            },
                          })
                        }
                        className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] uppercase text-[var(--fg-faint)]">
                        Email
                      </label>
                      <input
                        value={portfolio.profile.email}
                        onChange={(e) =>
                          setPortfolio({
                            ...portfolio,
                            profile: { ...portfolio.profile, email: e.target.value },
                          })
                        }
                        className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 font-mono text-xs"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] uppercase text-[var(--fg-faint)]">
                        Phone Display
                      </label>
                      <input
                        value={portfolio.profile.phoneDisplay}
                        onChange={(e) =>
                          setPortfolio({
                            ...portfolio,
                            profile: {
                              ...portfolio.profile,
                              phoneDisplay: e.target.value,
                            },
                          })
                        }
                        className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 font-mono text-xs"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] uppercase text-[var(--fg-faint)]">
                        GitHub URL
                      </label>
                      <input
                        value={portfolio.profile.githubUrl}
                        onChange={(e) =>
                          setPortfolio({
                            ...portfolio,
                            profile: { ...portfolio.profile, githubUrl: e.target.value },
                          })
                        }
                        className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 font-mono text-xs"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] uppercase text-[var(--fg-faint)]">
                        LinkedIn URL
                      </label>
                      <input
                        value={portfolio.profile.linkedinUrl}
                        onChange={(e) =>
                          setPortfolio({
                            ...portfolio,
                            profile: {
                              ...portfolio.profile,
                              linkedinUrl: e.target.value,
                            },
                          })
                        }
                        className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 font-mono text-xs"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block font-mono text-[10px] uppercase text-[var(--fg-faint)]">
                        Hero Summary
                      </label>
                      <textarea
                        rows={3}
                        value={portfolio.profile.heroSummary}
                        onChange={(e) =>
                          setPortfolio({
                            ...portfolio,
                            profile: {
                              ...portfolio.profile,
                              heroSummary: e.target.value,
                            },
                          })
                        }
                        className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end border-t border-[var(--border)] pt-4">
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex items-center gap-2 rounded-xl bg-[var(--fg)] px-5 py-2.5 text-xs font-medium text-[var(--bg)]"
                    >
                      <Save className="h-4 w-4" />
                      <span>{saving ? "Saving..." : "Save Profile Changes"}</span>
                    </button>
                  </div>
                </form>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
