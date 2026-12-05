"use client";

import { useEffect } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

export interface LightboxSlide {
  src: string;
  title?: string;
  caption?: string;
  category?: string;
}

interface ImageLightboxProps {
  slides: LightboxSlide[];
  activeIndex: number | null;
  onClose: () => void;
  onChangeIndex: (index: number) => void;
}

export function ImageLightbox({
  slides,
  activeIndex,
  onClose,
  onChangeIndex,
}: ImageLightboxProps) {
  const isOpen = activeIndex !== null && slides[activeIndex] !== undefined;

  useEffect(() => {
    if (!isOpen || activeIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") {
        onChangeIndex((activeIndex + 1) % slides.length);
      }
      if (e.key === "ArrowLeft") {
        onChangeIndex((activeIndex - 1 + slides.length) % slides.length);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, activeIndex, slides.length, onClose, onChangeIndex]);

  if (!isOpen || activeIndex === null) return null;
  const current = slides[activeIndex];

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-black/95 text-white"
      role="dialog"
      aria-modal="true"
      aria-label="Image viewer"
    >
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2 text-xs text-white/75">
          <span>
            {activeIndex + 1} / {slides.length}
          </span>
          {current.category && (
            <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] uppercase tracking-wider text-gold-light">
              {current.category}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close lightbox"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Main image */}
      <div className="relative flex flex-1 items-center justify-center px-3 py-2 sm:px-14">
        {slides.length > 1 && (
          <button
            type="button"
            onClick={() => onChangeIndex((activeIndex - 1 + slides.length) % slides.length)}
            aria-label="Previous image"
            className="absolute left-2 sm:left-4 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full bg-black/55 text-white hover:bg-black/80"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
        )}

        <img
          src={current.src}
          alt={current.title || "ADITYA VILLAS"}
          className="max-h-[75vh] max-w-full rounded-lg object-contain select-none"
        />

        {slides.length > 1 && (
          <button
            type="button"
            onClick={() => onChangeIndex((activeIndex + 1) % slides.length)}
            aria-label="Next image"
            className="absolute right-2 sm:right-4 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full bg-black/55 text-white hover:bg-black/80"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        )}
      </div>

      {/* Caption */}
      {(current.title || current.caption) && (
        <div className="border-t border-white/10 px-4 py-4 text-center sm:px-6">
          {current.title && (
            <p className="font-serif text-lg text-white">{current.title}</p>
          )}
          {current.caption && (
            <p className="mt-1 text-xs sm:text-sm text-white/70 max-w-2xl mx-auto">
              {current.caption}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
