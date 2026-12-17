import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  getPortfolioData,
  getStorageBackend,
  resetPortfolioToSeed,
  savePortfolioData,
} from "@/lib/store";
import type { PortfolioData } from "@/types/portfolio";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const includeDrafts = searchParams.get("includeDrafts") === "true";
  const data = await getPortfolioData();

  if (includeDrafts) {
    const authed = await isAdminAuthenticated();
    if (!authed) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({
      data,
      storageBackend: getStorageBackend(),
    });
  }

  return NextResponse.json({
    data: {
      ...data,
      projects: data.projects.filter((p) => p.isPublished),
    },
  });
}

export async function PUT(request: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<PortfolioData> & {
      action?: "reset";
    };

    if (body.action === "reset") {
      const resetData = await resetPortfolioToSeed();
      revalidatePath("/");
      revalidatePath("/projects/[slug]", "page");
      return NextResponse.json({
        ok: true,
        data: resetData,
        storageBackend: getStorageBackend(),
      });
    }

    const current = await getPortfolioData();
    const merged: PortfolioData = {
      updatedAt: new Date().toISOString(),
      profile: body.profile ? { ...current.profile, ...body.profile } : current.profile,
      projects: Array.isArray(body.projects) ? body.projects : current.projects,
      experiences: Array.isArray(body.experiences)
        ? body.experiences
        : current.experiences,
      capabilities: Array.isArray(body.capabilities)
        ? body.capabilities
        : current.capabilities,
      domainRadar: Array.isArray(body.domainRadar)
        ? body.domainRadar
        : current.domainRadar,
    };

    const { backend } = await savePortfolioData(merged);
    revalidatePath("/");
    revalidatePath("/projects/[slug]", "page");

    return NextResponse.json({
      ok: true,
      data: merged,
      storageBackend: backend,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to save portfolio data." },
      { status: 400 }
    );
  }
}
