"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  BedDouble,
  CheckCircle2,
  Gem,
  Headset,
  MapPin,
  PlayCircle,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Tag,
  Users,
  Wifi,
  Zap,
} from "lucide-react";
import { useSite } from "@/components/SiteProvider";
import { resolveMediaUrl } from "@/lib/api";
import { RoomCard } from "@/components/RoomCard";
import { ContactButtons } from "@/components/ContactButtons";
import { FacilityIcon } from "@/components/FacilityIcon";
import { ImageLightbox, type LightboxSlide } from "@/components/ImageLightbox";
import { LiveSyncBadge } from "@/components/LiveSyncBadge";
import { VillaMap } from "@/components/VillaMap";

const DEFAULT_HERO_IMAGE = "/images/hero-villa-twilight.jpg";
const DEFAULT_COMFORT_IMAGE = "/images/comfort-suite-backdrop.jpg";

function renderSplitAccentTitle(
  text: string,
  firstClass: string,
  accentClass: string
) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length <= 1) {
    return <span className={firstClass}>{text}</span>;
  }
  const lastWord = words[words.length - 1];
  const leading = words.slice(0, -1).join(" ");
  return (
    <>
      <span className={firstClass}>{leading} </span>
      <span className={accentClass}>{lastWord}</span>
    </>
  );
}

const DEFAULT_PILLARS = [
  { id: "p-rooms", name: "Premium Rooms", description: "Refined luxury interiors", Icon: Gem },
  { id: "p-safe", name: "Safe & Secure", description: "Private gated sanctuary", Icon: ShieldCheck },
  { id: "p-wifi", name: "Free Wi-Fi", description: "High-speed connectivity", Icon: Wifi },
  { id: "p-support", name: "24/7 Support", description: "Direct owner assistance", Icon: Headset },
];

export function HomeClient() {
  const { state } = useSite();
  const { rooms, gallery, offers, facilities, content } = state;

  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [heroSlideIndex, setHeroSlideIndex] = useState(0);

  // Live room filter controls (no booking/reservation forms)
  const [guestFilter, setGuestFilter] = useState<string>("all");
  const [availabilityFilter, setAvailabilityFilter] = useState<"all" | "available">("all");
  const [priceSort, setPriceSort] = useState<"featured" | "low" | "high">("featured");

  const brandName = content.brandName || "ADITYA VILLAS";
  const heroPrimaryImage = resolveMediaUrl(content.heroImageUrl) || DEFAULT_HERO_IMAGE;
  const comfortImage = resolveMediaUrl(content.aboutImageUrl) || DEFAULT_COMFORT_IMAGE;

  const heroSlides = useMemo(() => {
    const galleryImages = gallery
      .map((item) => resolveMediaUrl(item.imageUrl))
      .filter(Boolean);
    const unique = Array.from(new Set([heroPrimaryImage, ...galleryImages]));
    return unique.slice(0, 4);
  }, [heroPrimaryImage, gallery]);

  const activeHeroImage =
    heroSlides[heroSlideIndex % Math.max(1, heroSlides.length)] || heroPrimaryImage;

  const tourSlides: LightboxSlide[] = useMemo(() => {
    if (gallery.length > 0) {
      return gallery.map((item) => ({
        src: resolveMediaUrl(item.imageUrl),
        title: item.title,
        caption: item.caption,
        category: item.category,
      }));
    }
    const roomSlides: LightboxSlide[] = rooms.flatMap((room) =>
      room.photos
        .map(resolveMediaUrl)
        .filter(Boolean)
        .map((src) => ({
          src,
          title: room.name,
          caption: room.tagline || room.description,
          category: "Suites & Rooms",
        }))
    );
    if (roomSlides.length > 0) {
      return roomSlides;
    }
    return [
      {
        src: heroPrimaryImage,
        title: brandName,
        caption: content.heroSubtitle || "A perfect stay for your perfect moments",
        category: "Villa Exterior",
      },
      {
        src: comfortImage,
        title: "Comfort & Tranquility",
        caption: content.aboutSubtitle || "Thoughtfully crafted private suites and living spaces",
        category: "Suites",
      },
    ];
  }, [
    gallery,
    rooms,
    heroPrimaryImage,
    comfortImage,
    brandName,
    content.heroSubtitle,
    content.aboutSubtitle,
  ]);

  const filteredRooms = useMemo(() => {
    const minGuests =
      guestFilter === "2"
        ? 2
        : guestFilter === "3"
        ? 3
        : guestFilter === "5"
        ? 5
        : 0;

    const list = rooms.filter((room) => {
      if (availabilityFilter === "available" && !room.isAvailable) return false;
      if (minGuests > 0 && room.capacity < minGuests) return false;
      return true;
    });

    if (priceSort === "low") {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (priceSort === "high") {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [rooms, guestFilter, availabilityFilter, priceSort]);

  const isFilterActive =
    guestFilter !== "all" ||
    availabilityFilter !== "all" ||
    priceSort !== "featured";

  const handleResetFilters = () => {
    setGuestFilter("all");
    setAvailabilityFilter("all");
    setPriceSort("featured");
  };

  const handleFinderSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const target = document.getElementById("rooms-showcase");
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const primaryFacilities = facilities.slice(0, 4);
  const extraFacilities = facilities.slice(4);

  return (
    <div className="flex flex-col bg-ivory text-forest">
      {/* HERO BANNER WITH CURVED BOTTOM WAVE */}
      <section className="relative overflow-hidden bg-[#101411] text-ivory">
        {/* Background Photo + Cinematic Dark Left Vignette */}
        <img
          src={activeHeroImage}
          alt={content.heroTitle || brandName}
          className="absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0C100D]/95 via-[#0C100D]/72 to-[#0C100D]/25" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0C100D]/70 via-transparent to-[#0C100D]/90" />

        <div className="relative mx-auto max-w-7xl px-4 pb-24 pt-12 sm:px-6 sm:pb-32 sm:pt-16 lg:px-8 lg:pb-36 lg:pt-20">
          <div className="max-w-2xl">
            {/* Eyebrow */}
            <div className="flex items-center gap-3">
              <span className="h-[2px] w-7 bg-[#E3BE7A]" aria-hidden="true" />
              <span className="font-serif text-base sm:text-lg italic tracking-wide text-[#EFE2CA]">
                {content.heroEyebrow || "Welcome to"}
              </span>
            </div>

            {/* Display Brand Title */}
            <h1 className="mt-3 font-serif text-4xl font-semibold leading-[1.04] tracking-tight sm:text-6xl lg:text-[64px]">
              {renderSplitAccentTitle(
                content.heroTitle || brandName,
                "text-white",
                "text-[#E3BE7A]"
              )}
            </h1>

            {/* Subtitle */}
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#EAE3D5]/90 sm:text-lg">
              {content.heroSubtitle || "A perfect stay for your perfect moments"}
            </p>

            {/* Primary CTA Buttons */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/rooms"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#E6C37D] via-[#D9AF62] to-[#C6974A] px-6 py-3 text-sm font-semibold tracking-wide text-[#131915] shadow-[0_12px_30px_rgba(217,175,98,0.28)] transition hover:brightness-105 active:scale-[0.99]"
              >
                <BedDouble className="h-4 w-4" />
                <span>{content.heroPrimaryCtaLabel || "View Rooms"}</span>
              </Link>

              <button
                type="button"
                onClick={() => setLightboxIndex(0)}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-white/30 bg-black/35 px-6 py-3 text-sm font-semibold tracking-wide text-white backdrop-blur-md transition hover:border-[#E3BE7A]/70 hover:bg-black/50"
              >
                <PlayCircle className="h-4 w-4 text-[#E3BE7A]" />
                <span>Watch Tour</span>
              </button>

              {content.heroSecondaryCtaLabel && (
                <Link
                  href="/contact"
                  className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-5 py-3 text-sm font-medium text-white/90 backdrop-blur-sm transition hover:border-white/35 hover:text-white"
                >
                  <span>{content.heroSecondaryCtaLabel}</span>
                </Link>
              )}
            </div>

            {/* Direct Owner Quick Contact Strip (Preserved for instant inquiries) */}
            {(content.whatsappNumber || content.contactPhone) && (
              <div className="mt-7 border-t border-white/15 pt-5">
                <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E3BE7A]/90">
                  Direct Owner Desk · Instant Inquiry
                </p>
                <ContactButtons size="sm" />
              </div>
            )}
          </div>

          {/* Bottom Hero Strip: Scroll Down + Slide Dots + Location Pill */}
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 pt-2">
            <a
              href="#room-finder"
              className="inline-flex items-center gap-2 text-xs font-medium tracking-wide text-white/80 transition hover:text-[#E3BE7A]"
            >
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-white/35 text-[11px]">
                !
              </span>
              <span>Scroll Down</span>
              <ArrowDown className="h-3.5 w-3.5" />
            </a>

            {/* Interactive Showcase Dots */}
            {heroSlides.length > 1 && (
              <div className="flex items-center gap-2" aria-label="Hero showcase slides">
                {heroSlides.map((slideSrc, idx) => {
                  const isActive = idx === heroSlideIndex % heroSlides.length;
                  return (
                    <button
                      key={`${slideSrc}-${idx}`}
                      type="button"
                      onClick={() => setHeroSlideIndex(idx)}
                      aria-label={`View villa highlight ${idx + 1}`}
                      className={`h-2 rounded-full transition-all ${
                        isActive
                          ? "w-5 bg-[#E3BE7A]"
                          : "w-2 bg-white/40 hover:bg-white/75"
                      }`}
                    />
                  );
                })}
              </div>
            )}

            <a
              href="#location-map"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#121714]/85 px-4 py-2 text-xs font-medium text-white/90 shadow-md backdrop-blur-md transition hover:border-[#E3BE7A]/50"
            >
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#E3BE7A]" />
              <span className="max-w-[220px] truncate">
                {content.address || "Premium Stay · Prime Location"}
              </span>
            </a>
          </div>
        </div>

        {/* Bottom Organic Wave Silhouette Transition into Ivory Canvas */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 overflow-hidden leading-none">
          <svg
            viewBox="0 0 1440 96"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-12 w-full sm:h-20"
            preserveAspectRatio="none"
          >
            <path
              d="M0 16C240 88 540 96 900 58C1140 33 1320 28 1440 48V96H0V16Z"
              fill="#FAF4EB"
            />
          </svg>
        </div>
      </section>

      {/* FLOATING OVERLAP CARD: LIVE ROOM & TARIFF FINDER */}
      <section
        id="room-finder"
        className="relative z-20 mx-auto -mt-10 w-full max-w-6xl px-4 sm:-mt-16 sm:px-6 lg:px-8"
      >
        <div className="rounded-[24px] border border-[#EAE0CF] bg-white p-5 shadow-[0_24px_60px_rgba(20,18,12,0.1)] sm:p-7">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="h-[2px] w-7 bg-[#C89B4D] shrink-0" aria-hidden="true" />
              <h2 className="font-serif text-xl font-semibold text-forest sm:text-2xl">
                Find Your <span className="text-[#C89B4D]">Perfect</span> Room
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium text-slate-olive">
              <span className="inline-flex items-center gap-1.5 text-forest/85">
                <Zap className="h-3.5 w-3.5 text-[#C89B4D]" />
                <span>Best Prices for Everyone</span>
              </span>
              <LiveSyncBadge />
            </div>
          </div>

          <form
            onSubmit={handleFinderSearch}
            className="mt-4 grid gap-3 rounded-2xl border border-[#EDE4D4] bg-[#FCF9F4] p-2.5 sm:grid-cols-2 lg:grid-cols-12 lg:items-center"
          >
            {/* Slot 1: Guest Capacity */}
            <label className="flex min-h-[54px] items-center gap-3 rounded-xl bg-white px-3.5 py-2 shadow-xs border border-[#EFE6D8] lg:col-span-3">
              <Users className="h-4 w-4 shrink-0 text-[#B8883B]" />
              <div className="min-w-0 flex-1">
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-olive">
                  Guests
                </span>
                <select
                  value={guestFilter}
                  onChange={(e) => setGuestFilter(e.target.value)}
                  aria-label="Filter rooms by guests"
                  className="w-full bg-transparent text-sm font-medium text-forest outline-none cursor-pointer"
                >
                  <option value="all">Any Guests</option>
                  <option value="2">2+ Guests</option>
                  <option value="3">3+ Guests</option>
                  <option value="5">5+ Guests</option>
                </select>
              </div>
            </label>

            {/* Slot 2: Live Availability */}
            <label className="flex min-h-[54px] items-center gap-3 rounded-xl bg-white px-3.5 py-2 shadow-xs border border-[#EFE6D8] lg:col-span-3">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#B8883B]" />
              <div className="min-w-0 flex-1">
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-olive">
                  Availability
                </span>
                <select
                  value={availabilityFilter}
                  onChange={(e) =>
                    setAvailabilityFilter(e.target.value as "all" | "available")
                  }
                  aria-label="Filter rooms by availability"
                  className="w-full bg-transparent text-sm font-medium text-forest outline-none cursor-pointer"
                >
                  <option value="all">All Published Rooms</option>
                  <option value="available">Available Now</option>
                </select>
              </div>
            </label>

            {/* Slot 3: Tariff Sorting */}
            <label className="flex min-h-[54px] items-center gap-3 rounded-xl bg-white px-3.5 py-2 shadow-xs border border-[#EFE6D8] lg:col-span-3">
              <SlidersHorizontal className="h-4 w-4 shrink-0 text-[#B8883B]" />
              <div className="min-w-0 flex-1">
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-olive">
                  Tariff Order
                </span>
                <select
                  value={priceSort}
                  onChange={(e) =>
                    setPriceSort(e.target.value as "featured" | "low" | "high")
                  }
                  aria-label="Sort rooms by tariff"
                  className="w-full bg-transparent text-sm font-medium text-forest outline-none cursor-pointer"
                >
                  <option value="featured">Featured Order</option>
                  <option value="low">Price: Low to High</option>
                  <option value="high">Price: High to Low</option>
                </select>
              </div>
            </label>

            {/* Gold Search Rooms Button */}
            <button
              type="submit"
              className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#E6C37D] via-[#D9AF62] to-[#C6974A] px-5 text-sm font-semibold text-[#131915] shadow-[0_10px_24px_rgba(200,155,77,0.3)] transition hover:brightness-105 active:scale-[0.99] sm:col-span-2 lg:col-span-3"
            >
              <Search className="h-4 w-4" />
              <span>Search Rooms</span>
            </button>
          </form>
        </div>
      </section>

      {/* LIVE OFFERS & ANNOUNCEMENTS (Shown when owner publishes active offers) */}
      {offers.length > 0 && (
        <section className="mx-auto w-full max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {offers.map((offer) => (
              <div
                key={offer.id}
                className="flex flex-col justify-between rounded-2xl border border-[#D5AA5C]/40 bg-white p-5 shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#131915] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#E8CA8C]">
                      <Tag className="h-3 w-3" />
                      {offer.badge || "Special Offer"}
                    </span>
                    {offer.validUntil && (
                      <span className="text-xs font-medium text-slate-olive">
                        {offer.validUntil}
                      </span>
                    )}
                  </div>
                  <h2 className="mt-3 font-serif text-xl font-semibold text-forest">
                    {offer.title}
                  </h2>
                  {offer.description && (
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-olive">
                      {offer.description}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* OUR ROOMS SECTION */}
      <section id="rooms-showcase" className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-serif text-3xl font-semibold text-forest sm:text-4xl">
                {content.roomsSectionTitle ? (
                  renderSplitAccentTitle(
                    content.roomsSectionTitle,
                    "text-forest",
                    "text-[#C89B4D]"
                  )
                ) : (
                  <>
                    Our <span className="text-[#C89B4D]">Rooms</span>
                  </>
                )}
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm sm:text-base text-slate-olive">
                {content.roomsSectionSubtitle || "Comfortable. Elegant. Affordable."}
              </p>

              {isFilterActive && rooms.length > 0 && (
                <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-slate-olive">
                  <span>
                    Showing <strong className="text-forest">{filteredRooms.length}</strong> of{" "}
                    {rooms.length} rooms
                  </span>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="rounded-full border border-[#D5AA5C]/60 bg-white px-2.5 py-0.5 font-semibold text-gold-deep hover:bg-stone"
                  >
                    Reset Filter
                  </button>
                </div>
              )}
            </div>

            {rooms.length > 0 && (
              <Link
                href="/rooms"
                className="inline-flex min-h-[42px] items-center gap-2 self-start rounded-full border border-[#D8CEBE] bg-white px-5 py-2 text-xs sm:text-sm font-semibold text-forest shadow-xs transition hover:border-[#C89B4D] hover:bg-stone"
              >
                <span>View All Rooms ({rooms.length})</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>

          {rooms.length === 0 ? (
            <div className="mt-8 rounded-[24px] border border-[#EAE0CF] bg-white p-8 text-center shadow-sm sm:p-12">
              <p className="font-serif text-2xl text-forest">
                Suites &amp; Room Tariffs Coming Soon
              </p>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-slate-olive">
                Our accommodations and seasonal rates are being updated directly by the villa
                owner. Please reach out via phone or WhatsApp for immediate inquiries.
              </p>
              <div className="mt-6 flex justify-center">
                <ContactButtons />
              </div>
            </div>
          ) : filteredRooms.length === 0 ? (
            <div className="mt-8 rounded-[24px] border border-[#EAE0CF] bg-white p-8 text-center shadow-sm sm:p-10">
              <p className="font-serif text-2xl text-forest">
                No Rooms Match Your Selected Filter
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-olive">
                Reset the finder filters to browse all available suites and live tariffs.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#131915] px-6 text-xs font-semibold text-white transition hover:bg-forest-soft"
              >
                Show All Rooms ({rooms.length})
              </button>
            </div>
          ) : (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredRooms.map((room) => (
                <RoomCard key={room.id} room={room} content={content} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* DARK LUXURY FEATURE BANNER: WHY CHOOSE ADITYA VILLAS? + LIVE FACILITIES */}
      <section className="py-4 sm:py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-[28px] bg-[#131915] px-6 py-9 text-ivory shadow-[0_24px_60px_rgba(19,25,21,0.18)] sm:px-10 sm:py-12">
            {/* Subtle Gold-Leaf Corner Botanical Accent */}
            <svg
              viewBox="0 0 200 200"
              fill="none"
              className="pointer-events-none absolute -bottom-10 -right-8 h-52 w-52 text-[#E3BE7A] opacity-[0.09]"
              aria-hidden="true"
            >
              <path
                d="M178 184C158 112 108 58 26 22C42 96 94 154 178 184ZM178 184C144 132 94 78 26 22M138 122L98 134M104 90L68 102M74 58L46 68"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </svg>

            <div className="relative grid gap-8 lg:grid-cols-12 lg:items-center">
              {/* Left Heading & CTA */}
              <div className="lg:col-span-4 space-y-3">
                <h2 className="font-serif text-2xl font-semibold leading-tight text-white sm:text-3xl">
                  Why Choose <br />
                  <span className="text-[#E3BE7A] uppercase">{brandName}</span> ?
                </h2>
                <p className="max-w-xs text-xs sm:text-sm leading-relaxed text-white/75">
                  {content.facilitiesSectionSubtitle ||
                    "Experience the best hospitality with modern amenities."}
                </p>
                <div className="pt-2">
                  <Link
                    href="/facilities"
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[#E3BE7A]/50 bg-white/[0.04] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#E3BE7A] hover:text-[#131915]"
                  >
                    <span>Learn More</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              {/* Right Pillars / Top Live Facilities */}
              <div
                className={`grid gap-6 lg:col-span-8 lg:gap-0 lg:divide-x lg:divide-white/10 ${
                  primaryFacilities.length === 1
                    ? "grid-cols-1"
                    : primaryFacilities.length === 2
                    ? "grid-cols-1 sm:grid-cols-2"
                    : primaryFacilities.length === 3
                    ? "grid-cols-1 sm:grid-cols-3"
                    : "grid-cols-2 sm:grid-cols-4"
                }`}
              >
                {primaryFacilities.length > 0
                  ? primaryFacilities.map((fac) => (
                      <div
                        key={fac.id}
                        className="flex flex-col items-center justify-center px-3 text-center"
                      >
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E3BE7A]/30 bg-white/[0.04] text-[#E3BE7A]">
                          <FacilityIcon icon={fac.icon} className="h-6 w-6" />
                        </div>
                        <h3 className="mt-3 text-xs sm:text-sm font-medium text-white">
                          {fac.name}
                        </h3>
                        {fac.description && (
                          <p className="mt-1 line-clamp-2 text-[11px] text-white/60">
                            {fac.description}
                          </p>
                        )}
                      </div>
                    ))
                  : DEFAULT_PILLARS.map((item) => {
                      const Icon = item.Icon;
                      return (
                        <div
                          key={item.id}
                          className="flex flex-col items-center justify-center px-3 text-center"
                        >
                          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E3BE7A]/30 bg-white/[0.04] text-[#E3BE7A]">
                            <Icon className="h-6 w-6" />
                          </div>
                          <h3 className="mt-3 text-xs sm:text-sm font-medium text-white">
                            {item.name}
                          </h3>
                          <p className="mt-1 text-[11px] text-white/60">
                            {item.description}
                          </p>
                        </div>
                      );
                    })}
              </div>
            </div>
          </div>

          {/* Remaining Live Owner Facilities (when owner configures more than 4) */}
          {extraFacilities.length > 0 && (
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {extraFacilities.map((fac) => (
                <div
                  key={fac.id}
                  className="flex items-start gap-3.5 rounded-2xl border border-[#EAE0CF] bg-white p-4 shadow-xs"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-stone text-gold-deep">
                    <FacilityIcon icon={fac.icon} className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-serif text-lg font-semibold text-forest">
                      {fac.name}
                    </h3>
                    {fac.description && (
                      <p className="mt-0.5 line-clamp-2 text-xs text-slate-olive">
                        {fac.description}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* GALLERY PREVIEW SECTION (Preserved when owner uploads gallery photos) */}
      {gallery.length > 0 && (
        <section className="py-12 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-deep">
                  Visual Tour
                </p>
                <h2 className="mt-1.5 font-serif text-3xl font-semibold text-forest sm:text-4xl">
                  {content.gallerySectionTitle ? (
                    renderSplitAccentTitle(
                      content.gallerySectionTitle,
                      "text-forest",
                      "text-[#C89B4D]"
                    )
                  ) : (
                    <>
                      Villa <span className="text-[#C89B4D]">Gallery</span>
                    </>
                  )}
                </h2>
                {content.gallerySectionSubtitle && (
                  <p className="mt-1.5 max-w-2xl text-sm sm:text-base text-slate-olive">
                    {content.gallerySectionSubtitle}
                  </p>
                )}
              </div>

              <Link
                href="/gallery"
                className="inline-flex min-h-[42px] items-center gap-2 self-start rounded-full border border-[#D8CEBE] bg-white px-5 py-2 text-xs sm:text-sm font-semibold text-forest transition hover:border-[#C89B4D] hover:bg-stone"
              >
                <span>Open Full Gallery</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {gallery.slice(0, 8).map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className="group relative aspect-square overflow-hidden rounded-[20px] border border-[#EAE0CF] bg-stone text-left shadow-xs"
                >
                  <img
                    src={resolveMediaUrl(item.imageUrl)}
                    alt={item.title || brandName}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  {(item.title || item.category) && (
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-3 text-white">
                      {item.category && (
                        <span className="block text-[10px] uppercase tracking-widest text-[#E8CA8C]">
                          {item.category}
                        </span>
                      )}
                      {item.title && (
                        <span className="block truncate font-serif text-base font-medium">
                          {item.title}
                        </span>
                      )}
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CURVED SPLIT BANNER: YOUR COMFORT, OUR PRIORITY */}
      <section className="py-8 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-[28px] border border-[#EAE0CF] bg-[#F7F0E4] shadow-[0_18px_50px_rgba(25,22,16,0.08)]">
            <div className="grid items-center lg:grid-cols-12">
              {/* Left Luxury Bedroom Showcase With Diagonal Cream Sweep */}
              <div className="relative h-64 sm:h-80 lg:col-span-6 lg:h-[360px]">
                <img
                  src={comfortImage}
                  alt={content.aboutTitle || "Comfort at ADITYA VILLAS"}
                  loading="lazy"
                  className="h-full w-full object-cover object-center"
                />
                {/* Soft Desktop Diagonal Curved Blend */}
                <svg
                  viewBox="0 0 120 360"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-y-0 right-0 hidden h-full w-24 lg:block"
                  aria-hidden="true"
                >
                  <path
                    d="M120 0H65C22 105 85 245 0 360H120V0Z"
                    fill="#F7F0E4"
                  />
                </svg>
              </div>

              {/* Right Content Panel */}
              <div className="relative px-6 py-8 sm:px-10 sm:py-10 lg:col-span-6 lg:py-12 lg:pl-4 lg:pr-12">
                {/* Delicate Golden Outline Leaf Watermark */}
                <svg
                  viewBox="0 0 160 220"
                  fill="none"
                  className="pointer-events-none absolute -bottom-2 right-2 hidden h-48 w-36 text-[#C89B4D] opacity-25 sm:block"
                  aria-hidden="true"
                >
                  <path
                    d="M90 210C90 140 94 78 134 22C94 42 52 94 52 152C52 178 68 198 90 210ZM90 210C88 156 102 92 134 22M70 116L94 128M84 82L108 92M106 50L122 58"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>

                <div className="relative max-w-md space-y-4">
                  <span className="block h-[2px] w-7 bg-[#C89B4D]" aria-hidden="true" />
                  <h2 className="font-serif text-3xl font-semibold leading-tight text-forest sm:text-4xl">
                    Your Comfort, <br />
                    <span className="text-[#C89B4D]">Our Priority</span>
                  </h2>
                  <p className="text-sm leading-relaxed text-slate-olive sm:text-base">
                    {content.aboutSubtitle ||
                      `Inquire directly and enjoy a memorable stay at ${brandName}.`}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <Link
                      href="/contact"
                      className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#E6C37D] via-[#D9AF62] to-[#C6974A] px-6 py-2.5 text-sm font-semibold text-[#131915] shadow-[0_10px_24px_rgba(200,155,77,0.28)] transition hover:brightness-105"
                    >
                      <span>Inquire Your Stay</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      href="/about"
                      className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-full border border-forest/20 bg-white px-5 py-2.5 text-xs sm:text-sm font-semibold text-forest transition hover:border-[#C89B4D]"
                    >
                      <span>Read Our Story</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT DETAILS, DIRECT OWNER CONCIERGE & GOOGLE LOCATION MAP (Preserved) */}
      <section className="py-8 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="rounded-[26px] border border-[#EAE0CF] bg-white p-6 shadow-xs sm:p-8">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7 space-y-3">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-deep">
                  Personal Hospitality
                </p>
                <h2 className="font-serif text-2xl font-semibold text-forest sm:text-3xl">
                  {content.aboutTitle || `About ${brandName}`}
                </h2>
                {content.aboutDescription ? (
                  <p className="text-sm sm:text-base leading-relaxed text-slate-olive whitespace-pre-line">
                    {content.aboutDescription}
                  </p>
                ) : (
                  <p className="text-sm sm:text-base leading-relaxed text-slate-olive">
                    Welcome to {brandName}. Explore our transparent room rates, handpicked villa
                    amenities, and connect directly with the owner for immediate assistance.
                  </p>
                )}
              </div>

              <div className="lg:col-span-5 lg:border-l lg:border-sand lg:pl-8 space-y-3">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-forest/75">
                  Speak Directly With the Owner
                </p>
                <ContactButtons size="md" />
                {content.inquiryHours && (
                  <p className="text-xs text-slate-olive">
                    Desk Hours: <strong className="text-forest">{content.inquiryHours}</strong>
                  </p>
                )}
              </div>
            </div>
          </div>

          <div id="location-map">
            <VillaMap
              brandName={content.brandName}
              address={content.address}
              mapUrl={content.mapUrl}
            />
          </div>
        </div>
      </section>

      <ImageLightbox
        slides={tourSlides}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </div>
  );
}
