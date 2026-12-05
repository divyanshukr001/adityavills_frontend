"use client";

import { useState } from "react";
import { useSite } from "@/components/SiteProvider";
import { RoomCard } from "@/components/RoomCard";
import { ContactButtons } from "@/components/ContactButtons";
import { LiveSyncBadge } from "@/components/LiveSyncBadge";

export default function RoomsPage() {
  const { state } = useSite();
  const { rooms, content } = state;
  const [filter, setFilter] = useState<"all" | "available">("all");

  const filteredRooms =
    filter === "available" ? rooms.filter((r) => r.isAvailable) : rooms;

  return (
    <div className="py-10 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col gap-4 border-b border-sand pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-deep">
                Suites &amp; Tariffs
              </span>
              <LiveSyncBadge />
            </div>
            <h1 className="mt-2 font-serif text-3xl font-semibold text-forest sm:text-5xl">
              {content.roomsSectionTitle || "Suites & Accommodations"}
            </h1>
            {content.roomsSectionSubtitle && (
              <p className="mt-3 max-w-2xl text-sm sm:text-base text-slate-olive">
                {content.roomsSectionSubtitle}
              </p>
            )}
          </div>

          {rooms.length > 0 && (
            <div className="inline-flex rounded-full border border-sand bg-white p-1 self-start">
              <button
                type="button"
                onClick={() => setFilter("all")}
                className={`min-h-[38px] rounded-full px-4 text-xs font-semibold transition ${
                  filter === "all"
                    ? "bg-forest text-ivory"
                    : "text-forest hover:bg-stone"
                }`}
              >
                All Rooms ({rooms.length})
              </button>
              <button
                type="button"
                onClick={() => setFilter("available")}
                className={`min-h-[38px] rounded-full px-4 text-xs font-semibold transition ${
                  filter === "available"
                    ? "bg-forest text-ivory"
                    : "text-forest hover:bg-stone"
                }`}
              >
                Available ({rooms.filter((r) => r.isAvailable).length})
              </button>
            </div>
          )}
        </div>

        {/* Rooms Grid */}
        {filteredRooms.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-sand bg-white p-8 text-center sm:p-14">
            <h2 className="font-serif text-2xl font-semibold text-forest">
              {rooms.length === 0
                ? "Rooms & Tariffs Will Be Updated Shortly"
                : "No Rooms Match This Filter"}
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-slate-olive">
              {rooms.length === 0
                ? "Please contact ADITYA VILLAS directly via phone or WhatsApp for current availability and room rates."
                : "Try viewing all rooms or reach out to the villa owner directly."}
            </p>
            <div className="mt-6 flex justify-center">
              <ContactButtons />
            </div>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredRooms.map((room) => (
              <RoomCard key={room.id} room={room} content={content} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
