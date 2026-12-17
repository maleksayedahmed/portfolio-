import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { addMessage, getMessages, getStorageBackend } from "@/lib/store";

export async function GET() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const messages = await getMessages();
  const unreadCount = messages.filter((m) => m.status === "unread").length;

  return NextResponse.json({
    messages,
    unreadCount,
    storageBackend: getStorageBackend(),
  });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      company?: string;
      topic?: string;
      message?: string;
    };

    const name = (body.name ?? "").trim();
    const email = (body.email ?? "").trim();
    const company = (body.company ?? "").trim();
    const topic = (body.topic ?? "General Inquiry").trim();
    const message = (body.message ?? "").trim();

    if (name.length < 2) {
      return NextResponse.json(
        { error: "Please enter your name (at least 2 characters)." },
        { status: 400 }
      );
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address so I can reply." },
        { status: 400 }
      );
    }

    if (message.length < 8) {
      return NextResponse.json(
        { error: "Please include a short message (at least 8 characters)." },
        { status: 400 }
      );
    }

    const { message: saved, backend } = await addMessage({
      name: name.slice(0, 120),
      email: email.slice(0, 160),
      company: company.slice(0, 120) || undefined,
      topic: topic.slice(0, 120),
      message: message.slice(0, 4000),
    });

    return NextResponse.json(
      { ok: true, id: saved.id, storageBackend: backend },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Could not process your message. Please try again." },
      { status: 400 }
    );
  }
}
