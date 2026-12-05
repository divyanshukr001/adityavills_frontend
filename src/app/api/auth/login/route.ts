import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getInternalBackendUrl } from "@/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const COOKIE_NAME = "aditya_owner_token";

function isHttpsRequest(request: Request): boolean {
  const forwardedProto = request.headers.get("x-forwarded-proto");
  if (forwardedProto) {
    return forwardedProto.split(",")[0].trim().toLowerCase() === "https";
  }
  try {
    return new URL(request.url).protocol === "https:";
  } catch {
    return process.env.NODE_ENV === "production";
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const forwardHeaders: Record<string, string> = {
    "Content-Type": "application/json",
  };
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    forwardHeaders["x-forwarded-for"] = forwardedFor;
  }

  try {
    const backendUrl = getInternalBackendUrl();
    const backendRes = await fetch(`${backendUrl}/api/auth/login`, {
      method: "POST",
      headers: forwardHeaders,
      body: JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(25000),
    });

    const rawText = await backendRes.text();
    let data: { token?: string; user?: unknown; error?: string } = {};
    let parsedJson = false;
    try {
      if (rawText) {
        data = JSON.parse(rawText);
        parsedJson = true;
      }
    } catch {
      parsedJson = false;
    }

    if (!backendRes.ok || !data?.token) {
      const errorStatus = !backendRes.ok ? backendRes.status : 502;
      const fallbackMsg = !parsedJson
        ? `Backend returned an invalid non-JSON response (HTTP ${backendRes.status}). Check that BACKEND_INTERNAL_URL points to your running Node.js Web Service.`
        : "Authentication failed";
      return NextResponse.json(
        { error: data?.error || fallbackMsg },
        { status: errorStatus }
      );
    }

    const cookieStore = await cookies();
    cookieStore.set(COOKIE_NAME, data.token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttpsRequest(request),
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
