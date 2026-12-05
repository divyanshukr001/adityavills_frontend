import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getInternalBackendUrl } from "@/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get("aditya_owner_token")?.value;

  if (!token) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  try {
    const backendRes = await fetch(`${getInternalBackendUrl()}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });

    if (backendRes.status === 401 || backendRes.status === 403) {
      cookieStore.delete("aditya_owner_token");
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    if (!backendRes.ok) {
      return NextResponse.json({ authenticated: false }, { status: 502 });
    }

    const data = await backendRes.json().catch(() => null);
    if (!data?.authenticated) {
      return NextResponse.json({ authenticated: false }, { status: 502 });
    }

    return NextResponse.json({ authenticated: true, user: data.user });
  } catch {
    return NextResponse.json({ authenticated: false }, { status: 502 });
  }
}
