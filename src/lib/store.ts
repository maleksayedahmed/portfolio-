import { promises as fs } from "fs";
import path from "path";
import { SEED_PORTFOLIO } from "@/data/seed";
import type { ContactMessage, PortfolioData, StorageBackend } from "@/types/portfolio";

const DATA_DIR = path.join(process.cwd(), "data");
const PORTFOLIO_FILE = path.join(DATA_DIR, "portfolio-store.json");
const MESSAGES_FILE = path.join(DATA_DIR, "messages.json");

const PORTFOLIO_REDIS_KEY = "malik:portfolio:v2";
const MESSAGES_REDIS_KEY = "malik:messages:v2";

// In-memory fallback if running on a read-only serverless filesystem without Redis env vars
let memoryPortfolio: PortfolioData | null = null;
let memoryMessages: ContactMessage[] = [];

function getRedisConfig(): { url: string; token: string } | null {
  const url =
    process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || "";
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || "";
  if (url && token) {
    return { url: url.replace(/\/+$/, ""), token };
  }
  return null;
}

export function getStorageBackend(): StorageBackend {
  if (getRedisConfig()) return "upstash-redis";
  if (process.env.VERCEL === "1" || process.env.VERCEL === "true") {
    return "memory-fallback";
  }
  return "local-json";
}

async function redisGet<T>(key: string): Promise<T | null> {
  const cfg = getRedisConfig();
  if (!cfg) return null;
  const res = await fetch(`${cfg.url}/get/${encodeURIComponent(key)}`, {
    headers: { Authorization: `Bearer ${cfg.token}` },
    cache: "no-store",
  });
  if (!res.ok) return null;
  const body = (await res.json()) as { result?: string | null };
  if (!body.result) return null;
  return JSON.parse(body.result) as T;
}

async function redisSet<T>(key: string, value: T): Promise<void> {
  const cfg = getRedisConfig();
  if (!cfg) return;
  await fetch(`${cfg.url}/set/${encodeURIComponent(key)}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(JSON.stringify(value)),
    cache: "no-store",
  });
}

async function ensureLocalFile<T>(filePath: string, initial: T): Promise<T> {
  try {
    const raw = await fs.readFile(filePath, "utf-8");
    return JSON.parse(raw) as T;
  } catch {
    try {
      await fs.mkdir(DATA_DIR, { recursive: true });
      await fs.writeFile(filePath, JSON.stringify(initial, null, 2), "utf-8");
    } catch {
      // Read-only filesystem (e.g., Vercel without KV)
    }
    return initial;
  }
}

async function writeLocalFile<T>(filePath: string, data: T): Promise<boolean> {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8");
    return true;
  } catch {
    return false;
  }
}

export async function getPortfolioData(): Promise<PortfolioData> {
  if (getRedisConfig()) {
    try {
      const fromRedis = await redisGet<PortfolioData>(PORTFOLIO_REDIS_KEY);
      if (fromRedis) return fromRedis;
      await redisSet(PORTFOLIO_REDIS_KEY, SEED_PORTFOLIO);
      return SEED_PORTFOLIO;
    } catch {
      // Fall through cleanly if Redis temporarily unreachable
    }
  }

  if (memoryPortfolio) return memoryPortfolio;

  const local = await ensureLocalFile<PortfolioData>(
    PORTFOLIO_FILE,
    SEED_PORTFOLIO
  );
  return local;
}

export async function savePortfolioData(
  data: PortfolioData
): Promise<{ saved: boolean; backend: StorageBackend }> {
  const stamped: PortfolioData = {
    ...data,
    updatedAt: new Date().toISOString(),
  };

  if (getRedisConfig()) {
    await redisSet(PORTFOLIO_REDIS_KEY, stamped);
    return { saved: true, backend: "upstash-redis" };
  }

  const ok = await writeLocalFile(PORTFOLIO_FILE, stamped);
  if (ok) {
    memoryPortfolio = null;
    return { saved: true, backend: "local-json" };
  }

  memoryPortfolio = stamped;
  return { saved: true, backend: "memory-fallback" };
}

export async function getMessages(): Promise<ContactMessage[]> {
  if (getRedisConfig()) {
    try {
      const fromRedis = await redisGet<ContactMessage[]>(MESSAGES_REDIS_KEY);
      return Array.isArray(fromRedis) ? fromRedis : [];
    } catch {
      // Fall through cleanly
    }
  }

  if (getStorageBackend() === "memory-fallback") {
    return memoryMessages;
  }

  const local = await ensureLocalFile<ContactMessage[]>(MESSAGES_FILE, []);
  return Array.isArray(local) ? local : [];
}

export async function saveMessages(
  messages: ContactMessage[]
): Promise<{ saved: boolean; backend: StorageBackend }> {
  if (getRedisConfig()) {
    await redisSet(MESSAGES_REDIS_KEY, messages);
    return { saved: true, backend: "upstash-redis" };
  }

  const ok = await writeLocalFile(MESSAGES_FILE, messages);
  if (ok) {
    return { saved: true, backend: "local-json" };
  }

  memoryMessages = messages;
  return { saved: true, backend: "memory-fallback" };
}

export async function addMessage(
  input: Omit<ContactMessage, "id" | "status" | "createdAt">
): Promise<{ message: ContactMessage; backend: StorageBackend }> {
  const current = await getMessages();
  const message: ContactMessage = {
    id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    name: input.name.trim(),
    email: input.email.trim(),
    company: input.company?.trim() || undefined,
    topic: input.topic.trim(),
    message: input.message.trim(),
    status: "unread",
    createdAt: new Date().toISOString(),
  };
  const next = [message, ...current];
  const { backend } = await saveMessages(next);
  return { message, backend };
}

export async function resetPortfolioToSeed(): Promise<PortfolioData> {
  await savePortfolioData(SEED_PORTFOLIO);
  return SEED_PORTFOLIO;
}
