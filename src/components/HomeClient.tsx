"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles, Tag } from "lucide-react";
import { useSite } from "@/components/SiteProvider";
import { resolveMediaUrl } from "@/lib/api";
import { RoomCard } from "@/components/RoomCard";
import { ContactButtons } from "@/components/ContactButtons";
import { FacilityIcon } from "@/components/FacilityIcon";
import { ImageLightbox, type LightboxSlide } from "@/components/ImageLightbox";
import { VillaMap } from "@/components/VillaMap";

export function HomeClient() {
  const { state } = useSite();
  const { rooms, gallery, offers, facilities, content } = state;
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const heroImage = resolveMediaUrl(content.heroImageUrl);
  const aboutImage = resolveMediaUrl(content.aboutImageUrl);

  const gallerySlides: LightboxSlide[] = gallery.map((item) => ({
    src: resolveMediaUrl(item.imageUrl),
    title: item.title,
    caption: item.caption,
    category: item.category,
  }));

  return (
    <div className="flex flex-col">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-forest text-ivory">
        {heroImage ? (
          <>
            <img
              src={heroImage}
              alt={content.heroTitle || content.brandName || "ADITYA VILLAS"}
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-forest/80 via-forest/65 to-forest/90" />
          </>
        ) : (
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 20% 20%, rgba(180,138,78,0.22), transparent 55%), radial-gradient(circle at 80% 80%, rgba(38,53,46,0.9), #19231E)",
            }}
          />
        )}

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-32">
          <div className="max-w-3xl">
            {content.heroEyebrow && (
              <p className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-black/25 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-light backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5" />
                <span>{content.heroEyebrow}</span>
              </p>
            )}

            <h1 className="mt-5 font-serif text-4xl font-semibold leading-[1.08] tracking-tight text-ivory sm:text-6xl lg:text-7xl">
              {content.heroTitle || content.brandName || "ADITYA VILLAS"}
            </h1>

            {content.heroSubtitle && (
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-ivory/85 sm:text-lg">
                {content.heroSubtitle}
              </p>
            )}

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <Link
                href="/rooms"
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full bg-gold px-7 py-3 text-sm font-semibold tracking-wide text-forest shadow-lg transition hover:bg-gold-light active:scale-[0.99]"
              >
                <span>{content.heroPrimaryCtaLabel || "Explore Rooms & Rates"}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                href="/contact"
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full border border-ivory/35 bg-white/10 px-7 py-3 text-sm font-semibold tracking-wide text-ivory backdrop-blur-sm transition hover:bg-white/20"
              >
                <span>{content.heroSecondaryCtaLabel || "Contact Owner"}</span>
              </Link>
            </div>

            {(content.whatsappNumber || content.contactPhone) && (
              <div className="mt-6 pt-6 border-t border-white/15">
                <p className="mb-3 text-xs uppercase tracking-[0.2em] text-ivory/65">
                  Direct Owner Desk — Instant Inquiry
                </p>
                <ContactButtons size="md" />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* LIVE OFFERS & ANNOUNCEMENTS */}
      {offers.length > 0 && (
        <section className="border-b border-sand bg-stone/70 py-8 sm:py-10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {offers.map((offer) => (
                <div
                  key={offer.id}
                  className="flex flex-col justify-between rounded-2xl border border-gold/35 bg-white p-5 shadow-sm"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-forest px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-gold-light">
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
          </div>
        </section>
      )}

      {/* ROOMS & PUBLIC TARIFFS */}
      <section className="py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-deep">
                Transparent Tariffs
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-forest sm:text-4xl">
                {content.roomsSectionTitle || "Suites & Accommodations"}
              </h2>
              {content.roomsSectionSubtitle && (
                <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-olive">
                  {content.roomsSectionSubtitle}
                </p>
              )}
            </div>

            {rooms.length > 0 && (
              <Link
                href="/rooms"
                className="inline-flex min-h-[44px] items-center gap-2 self-start rounded-full border border-forest/20 bg-white px-5 py-2.5 text-sm font-semibold text-forest transition hover:border-gold hover:bg-stone"
              >
                <span>View All Rooms ({rooms.length})</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>

          {rooms.length === 0 ? (
            <div className="mt-10 rounded-3xl border border-sand bg-white p-8 text-center sm:p-12">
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
          ) : (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {rooms.map((room) => (
                <RoomCard key={room.id} room={room} content={content} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* FACILITIES HIGHLIGHTS */}
      {facilities.length > 0 && (
        <section className="border-y border-sand bg-stone/50 py-14 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-deep">
                  Curated Amenities
                </p>
                <h2 className="mt-2 font-serif text-3xl font-semibold text-forest sm:text-4xl">
                  {content.facilitiesSectionTitle || "Villa Facilities"}
                </h2>
                {content.facilitiesSectionSubtitle && (
                  <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-olive">
                    {content.facilitiesSectionSubtitle}
                  </p>
                )}
              </div>

              <Link
                href="/facilities"
                className="inline-flex min-h-[44px] items-center gap-2 self-start rounded-full border border-forest/20 bg-white px-5 py-2.5 text-sm font-semibold text-forest transition hover:border-gold"
              >
                <span>All Facilities</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {facilities.slice(0, 6).map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-sand bg-white p-6 shadow-sm"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-stone text-gold-deep">
                    <FacilityIcon icon={item.icon} className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-serif text-xl font-semibold text-forest">
                    {item.name}
                  </h3>
                  {item.description && (
                    <p className="mt-2 text-sm leading-relaxed text-slate-olive">
                      {item.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* GALLERY PREVIEW */}
      {gallery.length > 0 && (
        <section className="py-14 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-deep">
                  Visual Tour
                </p>
                <h2 className="mt-2 font-serif text-3xl font-semibold text-forest sm:text-4xl">
                  {content.gallerySectionTitle || "Gallery"}
                </h2>
                {content.gallerySectionSubtitle && (
                  <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-olive">
                    {content.gallerySectionSubtitle}
                  </p>
                )}
              </div>

              <Link
                href="/gallery"
                className="inline-flex min-h-[44px] items-center gap-2 self-start rounded-full border border-forest/20 bg-white px-5 py-2.5 text-sm font-semibold text-forest transition hover:border-gold"
              >
                <span>Open Full Gallery</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {gallery.slice(0, 8).map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className="group relative aspect-square overflow-hidden rounded-2xl border border-sand bg-stone text-left"
                >
                  <img
                    src={resolveMediaUrl(item.imageUrl)}
                    alt={item.title || "ADITYA VILLAS gallery"}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  {(item.title || item.category) && (
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-3 text-white">
                      {item.category && (
                        <span className="block text-[10px] uppercase tracking-widest text-gold-light">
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

      {/* ABOUT & DIRECT CONTACT CTA */}
      <section className="border-t border-sand bg-stone/60 py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            {aboutImage ? (
              <div className="overflow-hidden rounded-3xl border border-sand bg-white shadow-sm">
                <img
                  src={aboutImage}
                  alt={content.aboutTitle || "About ADITYA VILLAS"}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            ) : (
              <div className="flex aspect-[4/3] flex-col items-center justify-center rounded-3xl border border-sand bg-forest p-8 text-center text-ivory">
                <span className="font-serif text-3xl sm:text-4xl tracking-[0.16em] uppercase text-gold-light">
                  {content.brandName || "ADITYA VILLAS"}
                </span>
                {content.address && (
                  <p className="mt-3 max-w-sm text-sm text-ivory/75">{content.address}</p>
                )}
              </div>
            )}

            <div className="space-y-5">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-deep">
                Personal Hospitality
              </p>
              <h2 className="font-serif text-3xl font-semibold text-forest sm:text-4xl">
                {content.aboutTitle || "About ADITYA VILLAS"}
              </h2>
              {content.aboutSubtitle && (
                <p className="font-serif text-xl italic text-slate-olive">
                  {content.aboutSubtitle}
                </p>
              )}
              {content.aboutDescription && (
                <p className="text-sm sm:text-base leading-relaxed text-slate-olive whitespace-pre-line">
                  {content.aboutDescription}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/about"
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-forest/25 bg-white px-6 py-2.5 text-sm font-semibold text-forest transition hover:border-gold"
                >
                  <span>Read Our Story</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="pt-4 border-t border-sand">
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-forest/70">
                  Speak Directly With the Owner
                </p>
                <ContactButtons size="md" />
              </div>
            </div>
          </div>

          <VillaMap
            brandName={content.brandName}
            address={content.address}
            mapUrl={content.mapUrl}
            className="mt-10"
          />
        </div>
      </section>

      <ImageLightbox
        slides={gallerySlides}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </div>
  );
}
