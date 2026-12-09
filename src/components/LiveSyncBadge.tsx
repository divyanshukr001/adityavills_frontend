"use client";

import { useSite } from "./SiteProvider";

interface LiveSyncBadgeProps {
  compact?: boolean;
  variant?: "light" | "dark";
}

export function LiveSyncBadge({
  compact = false,
  variant = "light",
}: LiveSyncBadgeProps) {
  const { connectionStatus } = useSite();

  const config =
    variant === "dark"
      ? {
          connected: {
            dot: "bg-emerald-400",
            label: "Live Rates",
            text: "text-emerald-200 bg-emerald-950/60 border-emerald-400/25",
          },
          connecting: {
            dot: "bg-amber-400 animate-pulse-soft",
            label: "Connecting",
            text: "text-amber-200 bg-amber-950/60 border-amber-400/25",
          },
          reconnecting: {
            dot: "bg-amber-400 animate-pulse-soft",
            label: "Syncing...",
            text: "text-amber-200 bg-amber-950/60 border-amber-400/25",
          },
          offline: {
            dot: "bg-stone-400",
            label: "Offline",
            text: "text-stone-300 bg-white/10 border-white/15",
          },
        }[connectionStatus]
      : {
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
