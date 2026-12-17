import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { isAdminAuthenticated } from "@/lib/auth";

const ALLOWED_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
};

export async function POST(request: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No image file provided." }, { status: 400 });
    }

    const ext = ALLOWED_TYPES[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: "Unsupported format. Use PNG, JPG, WebP, or GIF." },
        { status: 400 }
      );
    }

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Image must be smaller than 5 MB." },
        { status: 400 }
      );
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    const safeBase = file.name
      .replace(/\.[^/.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40) || "project-image";
    const filename = `${safeBase}-${Date.now()}.${ext}`;
    const uploadsDir = path.join(process.cwd(), "public", "images", "uploads");

    try {
      await fs.mkdir(uploadsDir, { recursive: true });
      await fs.writeFile(path.join(uploadsDir, filename), bytes);
      return NextResponse.json({
        ok: true,
        url: `/images/uploads/${filename}`,
      });
    } catch {
      // On read-only serverless environments (like Vercel), return inline data URI if compact
      if (file.size <= 750 * 1024) {
        const dataUri = `data:${file.type};base64,${bytes.toString("base64")}`;
        return NextResponse.json({
          ok: true,
          url: dataUri,
          mode: "inline-data-uri",
        });
      }
      return NextResponse.json(
        {
          error:
            "Serverless filesystem is read-only. Paste an external image URL or upload an image under 750 KB.",
        },
        { status: 422 }
      );
    }
  } catch {
    return NextResponse.json({ error: "Upload failed." }, { status: 400 });
  }
}
