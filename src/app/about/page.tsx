"use client";

import { useSite } from "@/components/SiteProvider";
import { resolveMediaUrl } from "@/lib/api";
import { ContactButtons } from "@/components/ContactButtons";
import { LiveSyncBadge } from "@/components/LiveSyncBadge";
import { VillaMap } from "@/components/VillaMap";

export default function AboutPage() {
  const { state } = useSite();
  const { content } = state;
  const aboutImg = resolveMediaUrl(content.aboutImageUrl);

  return (
    <div className="py-10 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="border-b border-sand pb-8">
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-deep">
              Our Story
            </span>
            <LiveSyncBadge />
          </div>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-forest sm:text-5xl">
            {content.aboutTitle || "About ADITYA VILLAS"}
          </h1>
          {content.aboutSubtitle && (
            <p className="mt-3 max-w-2xl font-serif text-xl italic text-slate-olive">
              {content.aboutSubtitle}
            </p>
          )}
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-6 space-y-5">
            {content.aboutDescription ? (
              <div className="text-base leading-relaxed text-slate-olive whitespace-pre-line">
                {content.aboutDescription}
              </div>
            ) : (
              <div className="rounded-2xl border border-sand bg-white p-6 text-sm text-slate-olive">
                Villa story and hospitality details will appear here once added in the
                Owner Dashboard.
              </div>
            )}

            <div className="pt-4">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-forest/70">
                Have Questions? Connect With Us
              </p>
              <ContactButtons size="lg" />
            </div>
          </div>

          <div className="lg:col-span-6">
            {aboutImg ? (
              <div className="overflow-hidden rounded-3xl border border-sand bg-white shadow-sm">
                <img
                  src={aboutImg}
                  alt={content.aboutTitle || "ADITYA VILLAS"}
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            ) : (
              <div className="flex aspect-[4/3] flex-col items-center justify-center rounded-3xl border border-sand bg-forest p-8 text-center text-ivory">
                <span className="font-serif text-3xl tracking-[0.18em] uppercase text-gold-light">
                  {content.brandName || "ADITYA VILLAS"}
                </span>
                {content.tagline && (
                  <p className="mt-3 max-w-sm text-sm text-ivory/75">{content.tagline}</p>
                )}
              </div>
            )}
          </div>
        </div>

        {content.aboutHighlights.length > 0 && (
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {content.aboutHighlights.map((item, idx) => (
              <div
                key={`${item.title}-${idx}`}
                className="rounded-2xl border border-sand bg-white p-6 shadow-sm"
              >
                <span className="font-serif text-sm font-semibold text-gold-deep">
                  0{idx + 1}
                </span>
                <h2 className="mt-2 font-serif text-2xl font-semibold text-forest">
                  {item.title}
                </h2>
                {item.description && (
                  <p className="mt-2 text-sm leading-relaxed text-slate-olive">
                    {item.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}

        <VillaMap
          brandName={content.brandName}
          address={content.address}
          mapUrl={content.mapUrl}
          className="mt-12"
        />
      </div>
    </div>
  );
}
