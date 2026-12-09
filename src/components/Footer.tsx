"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Mail, MapPin, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { useSite } from "./SiteProvider";
import { VillaBrandEmblem } from "./VillaBrandEmblem";
import { buildTelHref, buildWhatsAppHref } from "@/lib/contact";
import { buildDirectMapsOpenUrl } from "@/lib/maps";

export function Footer() {
  const pathname = usePathname();
  const { state } = useSite();
  const { content } = state;

  if (pathname?.startsWith("/owner")) {
    return null;
  }

  const telHref = buildTelHref(content.contactPhone);
  const waHref = buildWhatsAppHref(content.whatsappNumber, content.whatsappDefaultMessage);
  const mapsUrl = buildDirectMapsOpenUrl(content.mapUrl, content.address, content.brandName);

  return (
    <footer className="relative bg-ivory text-ivory">
      {/* Smooth Organic Wave Top Transition */}
      <div className="pointer-events-none relative -mb-px w-full overflow-hidden leading-none">
        <svg
          viewBox="0 0 1440 86"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-10 w-full sm:h-16"
          preserveAspectRatio="none"
        >
          <path
            d="M0 44C260 88 520 4 860 30C1120 50 1300 66 1440 24V86H0V44Z"
            fill="#111612"
          />
        </svg>
      </div>

      <div className="relative overflow-hidden bg-[#111612] pb-24 pt-6 md:pb-12">
        {/* Subtle Decorative Botanical Leaf Watermarks */}
        <svg
          viewBox="0 0 180 180"
          fill="none"
          className="pointer-events-none absolute -bottom-6 -left-6 h-44 w-44 text-[#E3BE7A] opacity-[0.07]"
          aria-hidden="true"
        >
          <path
            d="M18 168C32 108 74 58 148 26C136 86 92 142 18 168ZM18 168C48 124 92 78 148 26M54 114L88 124M84 84L114 96M110 56L134 66"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
        <svg
          viewBox="0 0 180 180"
          fill="none"
          className="pointer-events-none absolute -bottom-6 -right-4 h-44 w-44 text-[#E3BE7A] opacity-[0.07]"
          aria-hidden="true"
        >
          <path
            d="M162 168C148 108 106 58 32 26C44 86 88 142 162 168ZM162 168C132 124 88 78 32 26M126 114L92 124M96 84L66 96M70 56L46 66"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {/* Column 1: Brand Emblem & Tagline */}
            <div className="space-y-3.5">
              <div className="flex flex-col items-start gap-2">
                <VillaBrandEmblem className="h-11 w-14" />
                <div>
                  <span className="block font-serif text-2xl font-semibold tracking-[0.14em] text-white uppercase">
                    {content.brandName || "ADITYA VILLAS"}
                  </span>
                  <span className="block text-[11px] font-medium tracking-[0.22em] text-[#E3BE7A] uppercase">
                    {content.tagline || "Stay · Relax · Enjoy"}
                  </span>
                </div>
              </div>
              <p className="max-w-xs text-xs leading-relaxed text-white/60">
                {content.footerNote ||
                  "Transparent room tariffs and villa details updated live. Contact the owner directly by phone or WhatsApp for inquiries."}
              </p>
            </div>

            {/* Column 2: Quick Links */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E3BE7A]">
                Quick Links
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-white/80">
                <li>
                  <Link href="/" className="hover:text-[#E8CA8C] transition">
                    Home
                  </Link>
                </li>
                <li>
                  <Link href="/rooms" className="hover:text-[#E8CA8C] transition">
                    Rooms &amp; Rates
                  </Link>
                </li>
                <li>
                  <Link href="/facilities" className="hover:text-[#E8CA8C] transition">
                    Facilities
                  </Link>
                </li>
                <li>
                  <Link href="/gallery" className="hover:text-[#E8CA8C] transition">
                    Gallery
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="hover:text-[#E8CA8C] transition">
                    About Us
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 3: Support & Direct Inquiries */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E3BE7A]">
                Direct Inquiries
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-white/80">
                <li>
                  <Link href="/contact" className="hover:text-[#E8CA8C] transition">
                    Contact Us
                  </Link>
                </li>
                {content.contactPhone && telHref && (
                  <li>
                    <a
                      href={telHref}
                      className="flex items-center gap-2 hover:text-[#E8CA8C] transition"
                    >
                      <Phone className="h-3.5 w-3.5 text-[#E3BE7A] shrink-0" />
                      <span>{content.contactPhone}</span>
                    </a>
                  </li>
                )}
                {content.whatsappNumber && waHref && (
                  <li>
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 hover:text-[#E8CA8C] transition"
                    >
                      <MessageCircle className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                      <span>WhatsApp: {content.whatsappNumber}</span>
                    </a>
                  </li>
                )}
                {content.contactEmail && (
                  <li>
                    <a
                      href={`mailto:${content.contactEmail}`}
                      className="flex items-center gap-2 break-all hover:text-[#E8CA8C] transition"
                    >
                      <Mail className="h-3.5 w-3.5 text-[#E3BE7A] shrink-0" />
                      <span>{content.contactEmail}</span>
                    </a>
                  </li>
                )}
                {content.address && (
                  <li className="flex items-start gap-2 text-white/70">
                    <MapPin className="h-3.5 w-3.5 text-[#E3BE7A] shrink-0 mt-0.5" />
                    <span>{content.address}</span>
                  </li>
                )}
                {!content.contactPhone &&
                  !content.whatsappNumber &&
                  !content.contactEmail &&
                  !content.address && (
                    <li className="text-xs text-white/55">
                      Contact details can be configured from the Owner Dashboard.
                    </li>
                  )}
              </ul>
            </div>

            {/* Column 4: Connect Instantly */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E3BE7A]">
                Connect With Us
              </h3>
              <p className="mt-4 text-xs leading-relaxed text-white/60">
                Reach the owner directly for current availability and stay inquiries.
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                {telHref && (
                  <a
                    href={telHref}
                    aria-label="Call ADITYA VILLAS"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/[0.06] text-white/85 transition hover:border-[#E3BE7A] hover:text-[#E3BE7A]"
                  >
                    <Phone className="h-4 w-4" />
                  </a>
                )}
                {waHref && (
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Chat on WhatsApp"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/[0.06] text-white/85 transition hover:border-emerald-400 hover:text-emerald-300"
                  >
                    <MessageCircle className="h-4 w-4" />
                  </a>
                )}
                {content.contactEmail && (
                  <a
                    href={`mailto:${content.contactEmail}`}
                    aria-label="Email ADITYA VILLAS"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/[0.06] text-white/85 transition hover:border-[#E3BE7A] hover:text-[#E3BE7A]"
                  >
                    <Mail className="h-4 w-4" />
                  </a>
                )}
                {mapsUrl && (
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Open Villa Map"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/[0.06] text-white/85 transition hover:border-[#E3BE7A] hover:text-[#E3BE7A]"
                  >
                    <MapPin className="h-4 w-4" />
                  </a>
                )}
              </div>

              <div className="mt-5">
                <Link
                  href="/owner"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-medium text-white/80 transition hover:border-[#E3BE7A]/60 hover:text-[#E8CA8C]"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-[#E3BE7A]" />
                  <span>Owner Dashboard</span>
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/55 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <p>
                &copy; {new Date().getFullYear()} {content.brandName || "ADITYA VILLAS"}. All rights reserved.
              </p>
              <p className="text-white/45">
                This website was developed by Divyanshu Singh/Anku.
              </p>
            </div>
            <p className="text-white/60">
              Crafted with care for our guests
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
