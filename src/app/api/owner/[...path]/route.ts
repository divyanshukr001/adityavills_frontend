import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getInternalBackendUrl } from "@/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

async function proxyOwnerRequest(
  request: Request,
  context: { params: Promise<{ path: string[] }> }
) {
  const cookieStore = await cookies();
  const token = cookieStore.get("aditya_owner_token")?.value;

  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { path } = await context.params;
  const subPath = (path || []).map(encodeURIComponent).join("/");
  const { search } = new URL(request.url);
  const targetUrl = `${getInternalBackendUrl()}/api/owner/${subPath}${search}`;

  const headers = new Headers();
  headers.set("Authorization", `Bearer ${token}`);

  const contentType = request.headers.get("content-type");
  if (contentType) {
    headers.set("Content-Type", contentType);
  }

  const hasBody = request.method !== "GET" && request.method !== "HEAD";

  try {
    const body = hasBody ? await request.arrayBuffer() : undefined;
    const backendRes = await fetch(targetUrl, {
      method: request.method,
      headers,
      body,
      cache: "no-store",
      signal: AbortSignal.timeout(55000),
    });

    if (backendRes.status === 401) {
      cookieStore.delete("aditya_owner_token");
    }

    if (backendRes.status === 204 || backendRes.status === 304) {
      return new NextResponse(null, {
        status: backendRes.status,
        headers: { "Cache-Control": "no-store" },
      });
    }

    const resContentType = backendRes.headers.get("content-type") || "application/json";
    const buffer = await backendRes.arrayBuffer();

    return new NextResponse(buffer, {
      status: backendRes.status,
      headers: {
        "Content-Type": resContentType,
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to connect to ADITYA VILLAS backend server" },
      { status: 502 }
    );
  }
}

export const GET = proxyOwnerRequest;
export const POST = proxyOwnerRequest;
export const PATCH = proxyOwnerRequest;
export const PUT = proxyOwnerRequest;
export const DELETE = proxyOwnerRequest;
