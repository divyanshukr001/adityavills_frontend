"use client";

import { useSite } from "./SiteProvider";

export function LiveSyncBadge({ compact = false }: { compact?: boolean }) {
  const { connectionStatus } = useSite();

  const config = {
    connected: {
      dot: "bg-emerald-500",
      label: "Live Rates",
      text: "text-emerald-800 bg-emerald-50 border-emerald-200",
    },
    connecting: {
      dot: "bg-amber-500 animate-pulse-soft",
      label: "Connecting",
      text: "text-amber-800 bg-amber-50 border-amber-200",
    },
    reconnecting: {
      dot: "bg-amber-500 animate-pulse-soft",
      label: "Syncing...",
      text: "text-amber-800 bg-amber-50 border-amber-200",
    },
    offline: {
      dot: "bg-stone-400",
      label: "Offline",
      text: "text-stone-700 bg-stone-100 border-stone-200",
    },
  }[connectionStatus];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium tracking-wide ${config.text}`}
      title={`Real-time sync status: ${config.label}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
      {!compact && <span>{config.label}</span>}
    </span>
  );
}
