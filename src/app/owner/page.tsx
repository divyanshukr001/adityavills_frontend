import { cookies } from "next/headers";
import { redirect } from "next/navigation";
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

  try {
    const [meRes, stateRes] = await Promise.all([
      fetch(`${getInternalBackendUrl()}/api/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      }),
      fetch(`${getInternalBackendUrl()}/api/owner/state`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      }),
    ]);

    if (meRes.ok && stateRes.ok) {
      const meData = await meRes.json();
      username = meData?.user?.username || "owner";
      initialOwnerState = (await stateRes.json()) as SiteState;
    }
  } catch {
    initialOwnerState = null;
  }

  if (!initialOwnerState) {
    redirect("/owner/login");
  }

  return (
    <OwnerDashboardClient
      initialState={initialOwnerState}
      ownerUsername={username}
    />
  );
}
