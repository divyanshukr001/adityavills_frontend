"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  BedDouble,
  Check,
  Eye,
  Maximize2,
  Users,
} from "lucide-react";
import { useSite } from "@/components/SiteProvider";
import { resolveMediaUrl } from "@/lib/api";
import { formatPrice } from "@/lib/contact";
import { ContactButtons } from "@/components/ContactButtons";
import { LiveSyncBadge } from "@/components/LiveSyncBadge";
import { ImageLightbox } from "@/components/ImageLightbox";

export default function RoomDetailPage() {
  const params = useParams<{ id: string }>();
  const { state } = useSite();
  const { rooms, content } = state;

  const room = rooms.find((r) => r.id === params?.id);
  const [selectedPhotoIdx, setSelectedPhotoIdx] = useState(0);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  if (!room) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6">
        <h1 className="font-serif text-3xl font-semibold text-forest">
          Room Not Found
        </h1>
        <p className="mt-3 text-sm text-slate-olive">
          This room may have been updated or removed by the villa owner.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            href="/rooms"
            className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-forest px-6 text-sm font-semibold text-ivory"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to All Rooms</span>
          </Link>
        </div>
      </div>
    );
  }

  const photos = room.photos.map(resolveMediaUrl).filter(Boolean);
  const activePhoto = photos[selectedPhotoIdx] || photos[0] || "";
  const currency = content.currencySymbol || "₹";
  const priceLabel = formatPrice(room.price, currency);
  const unitLabel = room.priceUnit || content.defaultPriceUnit || "per night";
  const waMessage = `Hello ${content.brandName || "ADITYA VILLAS"}, I am inquiring about "${room.name}" (${priceLabel} / ${unitLabel}).`;

  return (
    <div className="py-8 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between gap-3">
          <Link
            href="/rooms"
            className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-sand bg-white px-4 text-xs sm:text-sm font-medium text-forest hover:border-gold"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>All Rooms</span>
          </Link>
          <LiveSyncBadge />
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Photo Showcase */}
          <div className="lg:col-span-7 space-y-3">
            <button
              type="button"
              onClick={() => {
                if (photos.length > 0) setLightboxIdx(selectedPhotoIdx);
              }}
              className="relative block aspect-[4/3] w-full overflow-hidden rounded-3xl border border-sand bg-stone text-left"
            >
              {activePhoto ? (
                <img
                  src={activePhoto}
                  alt={room.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
                  <span className="font-serif text-3xl tracking-[0.15em] text-forest/40 uppercase">
                    {content.brandName || "ADITYA VILLAS"}
                  </span>
                  <span className="mt-2 text-xs text-slate-olive">No photos uploaded yet</span>
                </div>
              )}

              <span
                className={`absolute left-4 top-4 rounded-full px-3.5 py-1.5 text-xs font-semibold tracking-wide backdrop-blur-md ${
                  room.isAvailable
                    ? "bg-forest/85 text-ivory"
                    : "bg-amber-900/85 text-amber-50"
                }`}
              >
                {room.isAvailable ? "Available for Inquiries" : "Currently Occupied"}
              </span>
            </button>

            {photos.length > 1 && (
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5">
                {photos.map((src, idx) => (
                  <button
                    key={`${src}-${idx}`}
                    type="button"
                    onClick={() => setSelectedPhotoIdx(idx)}
                    className={`aspect-square overflow-hidden rounded-xl border-2 transition ${
                      idx === selectedPhotoIdx
                        ? "border-gold ring-2 ring-gold/30"
                        : "border-sand opacity-75 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={src}
                      alt={`${room.name} photo ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details & Live Tariff */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              {room.tagline && (
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-deep">
                  {room.tagline}
                </p>
              )}
              <h1 className="mt-1 font-serif text-3xl font-semibold text-forest sm:text-4xl">
                {room.name}
              </h1>
            </div>

            {/* Public Tariff Card */}
            <div className="rounded-2xl border border-gold/40 bg-white p-5 sm:p-6 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-olive">
                Published Room Tariff
              </p>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-serif text-4xl font-bold tabular-nums text-forest">
                  {priceLabel}
                </span>
                <span className="text-sm font-medium text-slate-olive">/ {unitLabel}</span>
              </div>

              {content.checkInNote && (
                <p className="mt-3 text-xs text-slate-olive border-t border-sand pt-3">
                  {content.checkInNote}
                </p>
              )}

              <div className="mt-5">
                <p className="mb-2.5 text-xs font-medium text-slate-olive">
                  Direct Owner Inquiry (No Online Booking or Payment)
                </p>
                <ContactButtons whatsappMessage={waMessage} layout="stack" size="lg" />
              </div>
            </div>

            {/* Key Specs */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-sand bg-white p-4">
                <div className="flex items-center gap-2 text-xs text-slate-olive">
                  <Users className="h-4 w-4 text-gold-deep" />
                  <span>Capacity</span>
                </div>
                <p className="mt-1 font-semibold text-forest">
                  Up to {room.capacity} {room.capacity === 1 ? "Guest" : "Guests"}
                </p>
              </div>

              {room.bedType && (
                <div className="rounded-2xl border border-sand bg-white p-4">
                  <div className="flex items-center gap-2 text-xs text-slate-olive">
                    <BedDouble className="h-4 w-4 text-gold-deep" />
                    <span>Bedding</span>
                  </div>
                  <p className="mt-1 font-semibold text-forest">{room.bedType}</p>
                </div>
              )}

              {room.sizeSqFt && (
                <div className="rounded-2xl border border-sand bg-white p-4">
                  <div className="flex items-center gap-2 text-xs text-slate-olive">
                    <Maximize2 className="h-4 w-4 text-gold-deep" />
                    <span>Suite Size</span>
                  </div>
                  <p className="mt-1 font-semibold text-forest">{room.sizeSqFt}</p>
                </div>
              )}

              {room.view && (
                <div className="rounded-2xl border border-sand bg-white p-4">
                  <div className="flex items-center gap-2 text-xs text-slate-olive">
                    <Eye className="h-4 w-4 text-gold-deep" />
                    <span>View</span>
                  </div>
                  <p className="mt-1 font-semibold text-forest">{room.view}</p>
                </div>
              )}
            </div>

            {/* Description */}
            {room.description && (
              <div className="space-y-2">
                <h2 className="font-serif text-2xl font-semibold text-forest">
                  Suite Overview
                </h2>
                <p className="text-sm sm:text-base leading-relaxed text-slate-olive whitespace-pre-line">
                  {room.description}
                </p>
              </div>
            )}

            {/* Room Facilities */}
            {room.facilities.length > 0 && (
              <div className="space-y-3">
                <h2 className="font-serif text-2xl font-semibold text-forest">
                  In-Room Facilities
                </h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {room.facilities.map((fac) => (
                    <li
                      key={fac}
                      className="flex items-center gap-2.5 rounded-xl border border-sand bg-white px-3.5 py-2.5 text-sm text-forest"
                    >
                      <Check className="h-4 w-4 shrink-0 text-[#1C6B48]" />
                      <span>{fac}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>

      <ImageLightbox
        slides={photos.map((src, idx) => ({
          src,
          title: room.name,
          caption: `Photo ${idx + 1} of ${photos.length}`,
        }))}
        activeIndex={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onChangeIndex={setLightboxIdx}
      />
    </div>
  );
}
