"use client";

import { useSite } from "@/components/SiteProvider";
import { resolveMediaUrl } from "@/lib/api";
import { FacilityIcon } from "@/components/FacilityIcon";
import { ContactButtons } from "@/components/ContactButtons";
import { LiveSyncBadge } from "@/components/LiveSyncBadge";

export default function FacilitiesPage() {
  const { state } = useSite();
  const { facilities, content } = state;

  return (
    <div className="py-10 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="border-b border-sand pb-8">
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-deep">
              Comfort &amp; Hospitality
            </span>
            <LiveSyncBadge />
          </div>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-forest sm:text-5xl">
            {content.facilitiesSectionTitle || "Villa Facilities"}
          </h1>
          {content.facilitiesSectionSubtitle && (
            <p className="mt-3 max-w-2xl text-sm sm:text-base text-slate-olive">
              {content.facilitiesSectionSubtitle}
            </p>
          )}
        </div>

        {facilities.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-sand bg-white p-8 text-center sm:p-14">
            <h2 className="font-serif text-2xl font-semibold text-forest">
              Villa Facilities Information Coming Soon
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-sm text-slate-olive">
              Contact ADITYA VILLAS directly to learn about all amenities available
              during your stay.
            </p>
            <div className="mt-6 flex justify-center">
              <ContactButtons />
            </div>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {facilities.map((item) => {
              const imgUrl = resolveMediaUrl(item.imageUrl);
              return (
                <article
                  key={item.id}
                  className="overflow-hidden rounded-2xl border border-sand bg-white shadow-sm"
                >
                  {imgUrl && (
                    <div className="aspect-[16/10] w-full overflow-hidden bg-stone">
                      <img
                        src={imgUrl}
                        alt={item.name}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                  <div className="p-6">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-stone text-gold-deep">
                        <FacilityIcon icon={item.icon} className="h-5 w-5" />
                      </div>
                      {item.category && (
                        <span className="rounded-full border border-sand bg-ivory px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-olive">
                          {item.category}
                        </span>
                      )}
                    </div>
                    <h2 className="mt-4 font-serif text-2xl font-semibold text-forest">
                      {item.name}
                    </h2>
                    {item.description && (
                      <p className="mt-2 text-sm leading-relaxed text-slate-olive">
                        {item.description}
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
