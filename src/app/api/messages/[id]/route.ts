import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getMessages, saveMessages } from "@/lib/store";
import type { ContactMessage } from "@/types/portfolio";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = (await request.json()) as { status?: ContactMessage["status"] };
  if (
    body.status !== "unread" &&
    body.status !== "read" &&
    body.status !== "archived"
  ) {
    return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  }

  const messages = await getMessages();
  const idx = messages.findIndex((m) => m.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: "Message not found." }, { status: 404 });
  }

  const updated = [...messages];
  updated[idx] = { ...updated[idx], status: body.status };
  await saveMessages(updated);

  return NextResponse.json({ ok: true, message: updated[idx] });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const messages = await getMessages();
  const next = messages.filter((m) => m.id !== id);
  if (next.length === messages.length) {
    return NextResponse.json({ error: "Message not found." }, { status: 404 });
  }

  await saveMessages(next);
  return NextResponse.json({ ok: true });
}
