"use client";

import { useMemo, useState } from "react";
import { useSite } from "@/components/SiteProvider";
import { resolveMediaUrl } from "@/lib/api";
import { ImageLightbox, type LightboxSlide } from "@/components/ImageLightbox";
import { LiveSyncBadge } from "@/components/LiveSyncBadge";
import { ContactButtons } from "@/components/ContactButtons";

export default function GalleryPage() {
  const { state } = useSite();
  const { gallery, content } = state;
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const categories = useMemo(() => {
    const set = new Set<string>();
    gallery.forEach((item) => {
      if (item.category?.trim()) set.add(item.category.trim());
    });
    return ["All", ...Array.from(set)];
  }, [gallery]);

  const filtered = useMemo(() => {
    if (selectedCategory === "All") return gallery;
    return gallery.filter((g) => g.category?.trim() === selectedCategory);
  }, [gallery, selectedCategory]);

  const slides: LightboxSlide[] = filtered.map((item) => ({
    src: resolveMediaUrl(item.imageUrl),
    title: item.title,
    caption: item.caption,
    category: item.category,
  }));

  return (
    <div className="py-10 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 border-b border-sand pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-deep">
                Visual Collection
              </span>
              <LiveSyncBadge />
            </div>
            <h1 className="mt-2 font-serif text-3xl font-semibold text-forest sm:text-5xl">
              {content.gallerySectionTitle || "Gallery"}
            </h1>
            {content.gallerySectionSubtitle && (
              <p className="mt-3 max-w-2xl text-sm sm:text-base text-slate-olive">
                {content.gallerySectionSubtitle}
              </p>
            )}
          </div>

          {categories.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`min-h-[38px] rounded-full border px-4 text-xs font-semibold transition ${
                    selectedCategory === cat
                      ? "border-forest bg-forest text-ivory"
                      : "border-sand bg-white text-forest hover:border-gold"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-sand bg-white p-8 text-center sm:p-14">
            <h2 className="font-serif text-2xl font-semibold text-forest">
              Gallery Images Coming Soon
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-sm text-slate-olive">
              New villa photographs will appear here automatically as soon as they are
              added by the owner.
            </p>
            <div className="mt-6 flex justify-center">
              <ContactButtons />
            </div>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-4 xs:grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {filtered.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxIdx(idx)}
                className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-sand bg-stone text-left shadow-sm"
              >
                <img
                  src={resolveMediaUrl(item.imageUrl)}
                  alt={item.title || "ADITYA VILLAS"}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                {(item.title || item.category || item.caption) && (
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-4 text-white">
                    {item.category && (
                      <span className="block text-[10px] font-semibold uppercase tracking-widest text-gold-light">
                        {item.category}
                      </span>
                    )}
                    {item.title && (
                      <p className="mt-0.5 truncate font-serif text-lg font-medium">
                        {item.title}
                      </p>
                    )}
                  </div>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      <ImageLightbox
        slides={slides}
        activeIndex={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onChangeIndex={setLightboxIdx}
      />
    </div>
  );
}
