import { NextResponse } from "next/server";
import { getSession } from "@/lib/admin-auth";
import { resetContent } from "@/lib/content-store";

export const runtime = "nodejs";

export async function POST() {
  if (!getSession().valid) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const restored = await resetContent();
  return NextResponse.json(restored);
}
