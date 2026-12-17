import { NextResponse } from "next/server";
import { isAdminAuthenticated, isUsingDefaultPassword } from "@/lib/auth";
import { getStorageBackend } from "@/lib/store";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json({
    authenticated,
    storageBackend: getStorageBackend(),
    usingDefaultPassword: isUsingDefaultPassword(),
  });
}
