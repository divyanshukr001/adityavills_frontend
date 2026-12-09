"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BedDouble,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  MessageCircle,
  Phone,
  Users,
} from "lucide-react";
import type { Room, SiteContent } from "@/lib/types";
import { resolveMediaUrl } from "@/lib/api";
import { buildTelHref, buildWhatsAppHref, formatPrice } from "@/lib/contact";

interface RoomCardProps {
  room: Room;
  content: SiteContent;
}

export function RoomCard({ room, content }: RoomCardProps) {
  const [photoIdx, setPhotoIdx] = useState(0);
  const photos = room.photos.map(resolveMediaUrl).filter(Boolean);
  const safePhotoIdx = photos.length > 0 ? Math.min(photoIdx, photos.length - 1) : 0;
  const activePhoto = photos[safePhotoIdx] || "";

  const currency = content.currencySymbol || "₹";
  const priceLabel = formatPrice(room.price, currency);
  const unitLabel = room.priceUnit || content.defaultPriceUnit || "night";

  const waMessage = `Hello ${content.brandName || "ADITYA VILLAS"}, I would like to inquire about "${room.name}" listed at ${priceLabel} / ${unitLabel}.`;
  const waHref = buildWhatsAppHref(content.whatsappNumber, waMessage);
  const telHref = buildTelHref(content.contactPhone);

  return (
    <article className="group flex flex-col overflow-hidden rounded-[22px] border border-[#EAE0CF] bg-white shadow-[0_12px_36px_rgba(25,22,16,0.06)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_46px_rgba(25,22,16,0.11)]">
      {/* Photo Showcase */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-stone">
        {activePhoto ? (
          <img
            src={activePhoto}
            alt={room.name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#F3ECE0] to-[#E6DCCB] p-6 text-center">
            <span className="font-serif text-2xl tracking-[0.15em] text-forest/45 uppercase">
              {content.brandName || "ADITYA VILLAS"}
            </span>
            <span className="mt-1 text-xs text-slate-olive">Photos coming soon</span>
          </div>
        )}

        {/* Top Badges matching luxury mockup */}
        <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold tracking-wide shadow-sm backdrop-blur-md ${
              room.isAvailable
                ? "bg-[#153523]/90 text-white"
                : "bg-amber-950/90 text-amber-100"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                room.isAvailable ? "bg-[#4AE37C]" : "bg-amber-400"
              }`}
            />
            <span>{room.isAvailable ? "Available" : "Currently Occupied"}</span>
          </span>

          {photos.length > 1 && (
            <span className="rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
              {safePhotoIdx + 1} / {photos.length}
            </span>
          )}
        </div>

        {/* Carousel Arrows */}
        {photos.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                setPhotoIdx((safePhotoIdx - 1 + photos.length) % photos.length);
              }}
              aria-label="Previous room photo"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-sm transition hover:bg-black/70"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                setPhotoIdx((safePhotoIdx + 1) % photos.length);
              }}
              aria-label="Next room photo"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-sm transition hover:bg-black/70"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        {/* Title & Live Price on clean editorial header baseline */}
        <div className="flex items-baseline justify-between gap-3">
          <div className="min-w-0">
            <Link href={`/rooms/${room.id}`} className="block">
              <h3 className="truncate font-serif text-xl sm:text-2xl font-semibold text-forest transition group-hover:text-gold-deep">
                {room.name}
              </h3>
            </Link>
            {(room.tagline || room.description) && (
              <p className="mt-0.5 line-clamp-1 text-xs sm:text-sm text-slate-olive">
                {room.tagline || room.description}
              </p>
            )}
          </div>

          <div className="shrink-0 text-right">
            <span className="font-sans text-lg sm:text-xl font-bold tabular-nums text-forest">
              {priceLabel}
            </span>
            <span className="ml-1 text-xs font-medium text-slate-olive whitespace-nowrap">
              / {unitLabel}
            </span>
          </div>
        </div>

        {/* Specs */}
        <div className="mt-3.5 flex flex-wrap gap-x-4 gap-y-1.5 border-y border-sand/65 py-2.5 text-xs text-slate-olive">
          <span className="inline-flex items-center gap-1.5 font-medium text-forest">
            <Users className="h-3.5 w-3.5 text-gold-deep" />
            Up to {room.capacity} {room.capacity === 1 ? "Guest" : "Guests"}
          </span>
          {room.bedType && (
            <span className="inline-flex items-center gap-1.5">
              <BedDouble className="h-3.5 w-3.5 text-gold-deep" />
              {room.bedType}
            </span>
          )}
          {room.sizeSqFt && (
            <span className="inline-flex items-center gap-1.5">
              <Maximize2 className="h-3.5 w-3.5 text-gold-deep" />
              {room.sizeSqFt}
            </span>
          )}
        </div>

        {/* Description (if different from tagline) */}
        {room.description && (
          <p className="mt-3 line-clamp-2 text-xs sm:text-sm leading-relaxed text-slate-olive">
            {room.description}
          </p>
        )}

        {/* Facilities */}
        {room.facilities.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {room.facilities.slice(0, 3).map((fac) => (
              <span
                key={fac}
                className="rounded-full border border-sand bg-ivory px-2.5 py-0.5 text-[11px] font-medium text-forest/85"
              >
                {fac}
              </span>
            ))}
            {room.facilities.length > 3 && (
              <span className="rounded-full border border-sand bg-stone px-2.5 py-0.5 text-[11px] font-medium text-gold-deep">
                +{room.facilities.length - 3} more
              </span>
            )}
          </div>
        )}

        {/* Footer Actions Row: View Details -> + Direct Inquiry */}
        <div className="mt-auto flex flex-col gap-3 pt-4">
          <div className="flex items-center justify-between gap-2 pt-1">
            <Link
              href={`/rooms/${room.id}`}
              className="inline-flex min-h-[38px] items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#9C6F26] transition hover:text-forest"
            >
              <span>View Details</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>

            {(waHref || telHref) && (
              <div className="flex items-center gap-2">
                {waHref && (
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#1C6B48] px-3.5 text-xs font-semibold text-white transition hover:bg-[#16573A]"
                  >
                    <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>WhatsApp</span>
                  </a>
                )}
                {telHref && (
                  <a
                    href={telHref}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-forest/20 bg-ivory px-3.5 text-xs font-semibold text-forest transition hover:border-gold hover:bg-stone"
                  >
                    <Phone className="h-3.5 w-3.5 shrink-0 text-gold-deep" />
                    <span>Call</span>
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
