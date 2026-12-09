"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BedDouble,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  LogOut,
  Phone,
  ShieldCheck,
  Sparkles,
  Tag,
} from "lucide-react";
import type { SiteState } from "@/lib/types";
import { useSite } from "@/components/SiteProvider";
import { LiveSyncBadge } from "@/components/LiveSyncBadge";
import { ownerApiFetch } from "@/lib/ownerClient";
import { RoomsManager } from "./RoomsManager";
import { GalleryManager } from "./GalleryManager";
import { OffersManager } from "./OffersManager";
import { FacilitiesManager } from "./FacilitiesManager";
import { ContentManager } from "./ContentManager";
import { ContactManager } from "./ContactManager";

type TabId = "rooms" | "gallery" | "offers" | "facilities" | "content" | "contact";

const TABS: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "rooms", label: "Rooms & Prices", icon: BedDouble },
  { id: "gallery", label: "Gallery", icon: ImageIcon },
  { id: "offers", label: "Offers", icon: Tag },
  { id: "facilities", label: "Facilities", icon: Sparkles },
  { id: "content", label: "Home & About", icon: FileText },
  { id: "contact", label: "Contact", icon: Phone },
];

export function OwnerDashboardClient({
  initialState,
  ownerUsername,
}: {
  initialState: SiteState;
  ownerUsername: string;
}) {
  const router = useRouter();
  const { state: publicSocketState } = useSite();
  const [ownerState, setOwnerState] = useState<SiteState>(initialState);
  const [activeTab, setActiveTab] = useState<TabId>("rooms");
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(
    null
  );

  const notify = useCallback((msg: string, type: "success" | "error" = "success") => {
    setToast({ msg, type });
  }, []);

  const handleStateChange = useCallback((next: SiteState) => {
    setOwnerState((prev) => (next.version >= prev.version ? next : prev));
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  // Multi-tab real-time sync for the owner dashboard ONLY when another session advances version
  useEffect(() => {
    if (publicSocketState.version > ownerState.version) {
      ownerApiFetch<SiteState>("state")
        .then((fresh) => {
          setOwnerState((prev) => (fresh.version > prev.version ? fresh : prev));
        })
        .catch((err) => {
          if ((err as { status?: number })?.status === 401) {
            router.replace("/owner/login");
          }
        });
    }
  }, [publicSocketState.version, ownerState.version, router]);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Proceed to login screen even if network call fails
    } finally {
      router.replace("/owner/login");
      router.refresh();
    }
  };

  return (
    <div className="min-h-screen bg-ivory">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-sand bg-forest text-ivory">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-gold/50 bg-forest-soft text-gold-light">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate font-serif text-lg sm:text-xl font-semibold tracking-wider uppercase">
                {ownerState.content.brandName || "ADITYA VILLAS"}
              </p>
              <p className="text-[11px] text-ivory/70">
                Owner Dashboard &bull; Signed in as {ownerUsername}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <LiveSyncBadge compact />
            <Link
              href="/"
              target="_blank"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 text-xs font-semibold text-ivory hover:bg-white/20"
            >
              <span>Live Site</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/20 px-3.5 text-xs font-semibold text-ivory hover:bg-white/10"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs (Mobile Scrollable) */}
        <div className="border-t border-white/10 bg-forest-soft/60">
          <div className="mx-auto flex max-w-7xl gap-1.5 overflow-x-auto px-4 py-2 sm:px-6 lg:px-8">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-full px-4 text-xs sm:text-sm font-semibold transition ${
                    isActive
                      ? "bg-gold text-forest shadow-sm"
                      : "text-ivory/80 hover:bg-white/10 hover:text-ivory"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-4 right-4 left-4 sm:left-auto sm:max-w-sm z-50">
          <div
            role="status"
            className={`rounded-2xl border px-4 py-3 text-sm font-medium shadow-lg ${
              toast.type === "error"
                ? "border-red-200 bg-red-50 text-red-900"
                : "border-emerald-200 bg-emerald-950 text-emerald-50"
            }`}
          >
            {toast.msg}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {activeTab === "rooms" && (
          <RoomsManager
            state={ownerState}
            onStateChange={handleStateChange}
            onNotify={notify}
          />
        )}
        {activeTab === "gallery" && (
          <GalleryManager
            state={ownerState}
            onStateChange={handleStateChange}
            onNotify={notify}
          />
        )}
        {activeTab === "offers" && (
          <OffersManager
            state={ownerState}
            onStateChange={handleStateChange}
            onNotify={notify}
          />
        )}
        {activeTab === "facilities" && (
          <FacilitiesManager
            state={ownerState}
            onStateChange={handleStateChange}
            onNotify={notify}
          />
        )}
        {activeTab === "content" && (
          <ContentManager
            state={ownerState}
            onStateChange={handleStateChange}
            onNotify={notify}
          />
        )}
        {activeTab === "contact" && (
          <ContactManager
            state={ownerState}
            onStateChange={handleStateChange}
            onNotify={notify}
          />
        )}
      </div>
    </div>
  );
}
