import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getInternalBackendUrl } from "@/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const COOKIE_NAME = "aditya_owner_token";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const backendRes = await fetch(`${getInternalBackendUrl()}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    });

    const data = await backendRes.json();
    if (!backendRes.ok || !data?.token) {
      return NextResponse.json(
        { error: data?.error || "Authentication failed" },
        { status: backendRes.status || 401 }
      );
    }

    const cookieStore = await cookies();
    cookieStore.set(COOKIE_NAME, data.token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 12,
    });

    return NextResponse.json({ ok: true, user: data.user });
  } catch {
    return NextResponse.json(
      { error: "Unable to reach authentication server" },
      { status: 502 }
    );
  }
}
