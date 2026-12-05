import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getInternalBackendUrl } from "@/lib/api";
import type { SiteState } from "@/lib/types";
import { OwnerDashboardClient } from "@/components/owner/OwnerDashboardClient";

export const dynamic = "force-dynamic";

export default async function OwnerDashboardPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("aditya_owner_token")?.value;

  if (!token) {
    redirect("/owner/login");
  }

  let initialOwnerState: SiteState | null = null;
  let username = "owner";
  let isUnauthorized = false;

  try {
    const [meRes, stateRes] = await Promise.all([
      fetch(`${getInternalBackendUrl()}/api/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
        signal: AbortSignal.timeout(5000),
      }),
      fetch(`${getInternalBackendUrl()}/api/owner/state`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
        signal: AbortSignal.timeout(5000),
      }),
    ]);

    if (meRes.status === 401 || stateRes.status === 401) {
      isUnauthorized = true;
    } else if (meRes.ok && stateRes.ok) {
      const meData = await meRes.json();
      username = meData?.user?.username || "owner";
      initialOwnerState = (await stateRes.json()) as SiteState;
    }
  } catch {
    initialOwnerState = null;
  }

  if (isUnauthorized) {
    redirect("/owner/login");
  }

  if (!initialOwnerState) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ivory px-4 py-12">
        <div className="max-w-md rounded-3xl border border-sand bg-white p-8 text-center shadow-sm">
          <h1 className="font-serif text-2xl font-semibold text-forest">
            Backend Server Unreachable
          </h1>
          <p className="mt-2 text-sm text-slate-olive">
            Your session is valid, but the ADITYA VILLAS backend server did not
            respond in time. Make sure the backend server is running and try again.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/owner"
              className="inline-flex min-h-[44px] items-center rounded-full bg-forest px-6 text-sm font-semibold text-ivory"
            >
              Retry
            </Link>
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center rounded-full border border-sand px-6 text-sm font-semibold text-forest"
            >
              View Public Site
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <OwnerDashboardClient
      initialState={initialOwnerState}
      ownerUsername={username}
    />
  );
}
