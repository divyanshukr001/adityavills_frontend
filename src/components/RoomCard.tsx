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
  const unitLabel = room.priceUnit || content.defaultPriceUnit || "per night";

  const waMessage = `Hello ${content.brandName || "ADITYA VILLAS"}, I would like to inquire about "${room.name}" listed at ${priceLabel} ${unitLabel}.`;
  const waHref = buildWhatsAppHref(content.whatsappNumber, waMessage);
  const telHref = buildTelHref(content.contactPhone);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-sand bg-white shadow-[0_8px_30px_rgba(25,35,30,0.05)] transition hover:shadow-[0_14px_38px_rgba(25,35,30,0.09)]">
      {/* Photo Carousel */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone">
        {activePhoto ? (
          <img
            src={activePhoto}
            alt={room.name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-stone to-sand/70 p-6 text-center">
            <span className="font-serif text-2xl tracking-[0.15em] text-forest/40 uppercase">
              {content.brandName || "ADITYA VILLAS"}
            </span>
            <span className="mt-1 text-xs text-slate-olive">Photos coming soon</span>
          </div>
        )}

        {/* Top badges */}
        <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
          <span
            className={`rounded-full px-3 py-1 text-[11px] font-semibold tracking-wide backdrop-blur-md ${
              room.isAvailable
                ? "bg-forest/85 text-ivory"
                : "bg-amber-900/85 text-amber-50"
            }`}
          >
            {room.isAvailable ? "Available" : "Currently Occupied"}
          </span>

          {photos.length > 1 && (
            <span className="rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
              {safePhotoIdx + 1} / {photos.length}
            </span>
          )}
        </div>

        {/* Carousel arrows */}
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

        {/* Price Pill anchored prominently */}
        <div className="absolute bottom-3 left-3 rounded-xl bg-ivory/95 px-3.5 py-2 shadow-md backdrop-blur-md border border-sand">
          <div className="flex items-baseline gap-1.5">
            <span className="font-serif text-2xl font-bold tabular-nums text-forest">
              {priceLabel}
            </span>
            <span className="text-xs font-medium text-slate-olive">
              / {unitLabel}
            </span>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div>
          <Link href={`/rooms/${room.id}`} className="block">
            <h3 className="font-serif text-2xl font-semibold text-forest transition group-hover:text-gold-deep">
              {room.name}
            </h3>
          </Link>
          {room.tagline && (
            <p className="mt-0.5 text-xs uppercase tracking-[0.14em] text-gold-deep font-medium">
              {room.tagline}
            </p>
          )}
        </div>

        {/* Specs */}
        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 border-y border-sand/70 py-3 text-xs text-slate-olive">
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

        {/* Description */}
        {room.description && (
          <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-olive">
            {room.description}
          </p>
        )}

        {/* Facilities */}
        {room.facilities.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {room.facilities.slice(0, 4).map((fac) => (
              <span
                key={fac}
                className="rounded-full border border-sand bg-stone/60 px-2.5 py-1 text-[11px] font-medium text-forest/85"
              >
                {fac}
              </span>
            ))}
            {room.facilities.length > 4 && (
              <span className="rounded-full border border-sand bg-ivory px-2.5 py-1 text-[11px] font-medium text-gold-deep">
                +{room.facilities.length - 4} more
              </span>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="mt-auto pt-5 flex flex-col gap-2.5">
          <Link
            href={`/rooms/${room.id}`}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-forest/20 bg-ivory px-4 text-sm font-semibold text-forest transition hover:border-gold hover:bg-stone"
          >
            <span>View Full Details</span>
            <ArrowRight className="h-4 w-4" />
          </Link>

          {(waHref || telHref) && (
            <div className="grid grid-cols-2 gap-2">
              {waHref && (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#1C6B48] px-3 text-xs sm:text-sm font-semibold text-white transition hover:bg-[#16573A] ${
                    !telHref ? "col-span-2" : ""
                  }`}
                >
                  <MessageCircle className="h-4 w-4 shrink-0" />
                  <span>WhatsApp</span>
                </a>
              )}
              {telHref && (
                <a
                  href={telHref}
                  className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-forest px-3 text-xs sm:text-sm font-semibold text-ivory transition hover:bg-forest-soft ${
                    !waHref ? "col-span-2" : ""
                  }`}
                >
                  <Phone className="h-4 w-4 shrink-0 text-gold-light" />
                  <span>Call Now</span>
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
