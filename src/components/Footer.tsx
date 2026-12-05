"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Mail, MapPin, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { useSite } from "./SiteProvider";
import { buildTelHref, buildWhatsAppHref } from "@/lib/contact";

export function Footer() {
  const pathname = usePathname();
  const { state } = useSite();
  const { content } = state;

  if (pathname?.startsWith("/owner")) {
    return null;
  }

  const telHref = buildTelHref(content.contactPhone);
  const waHref = buildWhatsAppHref(content.whatsappNumber, content.whatsappDefaultMessage);

  return (
    <footer className="bg-forest text-ivory pb-24 md:pb-12">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 md:grid-cols-3">
          {/* Brand & Philosophy */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/50 text-gold-light font-serif text-xl font-semibold">
                A
              </div>
              <span className="font-serif text-2xl tracking-[0.14em] uppercase text-ivory">
                {content.brandName || "ADITYA VILLAS"}
              </span>
            </div>
            {content.tagline && (
              <p className="text-sm leading-relaxed text-ivory/75 max-w-sm">
                {content.tagline}
              </p>
            )}
            <p className="text-xs leading-relaxed text-ivory/60 max-w-sm">
              {content.footerNote ||
                "Transparent room tariffs and villa details updated live. Contact the owner directly by phone or WhatsApp for inquiries."}
            </p>
          </div>

          {/* Quick Navigation */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-light">
              Navigation
            </h3>
            <ul className="mt-4 grid grid-cols-2 gap-y-3 gap-x-4 text-sm text-ivory/80">
              <li>
                <Link href="/" className="hover:text-gold-light transition">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/rooms" className="hover:text-gold-light transition">
                  Rooms &amp; Rates
                </Link>
              </li>
              <li>
                <Link href="/facilities" className="hover:text-gold-light transition">
                  Facilities
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="hover:text-gold-light transition">
                  Gallery
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-gold-light transition">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-gold-light transition">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Direct Contact */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-light">
              Direct Inquiries
            </h3>
            <div className="space-y-2.5 text-sm text-ivory/85">
              {content.contactPhone && telHref && (
                <a
                  href={telHref}
                  className="flex items-center gap-2.5 hover:text-gold-light transition"
                >
                  <Phone className="h-4 w-4 text-gold-light shrink-0" />
                  <span>{content.contactPhone}</span>
                </a>
              )}
              {content.whatsappNumber && waHref && (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 hover:text-gold-light transition"
                >
                  <MessageCircle className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>WhatsApp: {content.whatsappNumber}</span>
                </a>
              )}
              {content.contactEmail && (
                <a
                  href={`mailto:${content.contactEmail}`}
                  className="flex items-center gap-2.5 hover:text-gold-light transition break-all"
                >
                  <Mail className="h-4 w-4 text-gold-light shrink-0" />
                  <span>{content.contactEmail}</span>
                </a>
              )}
              {content.address && (
                <div className="flex items-start gap-2.5 text-ivory/75">
                  <MapPin className="h-4 w-4 text-gold-light shrink-0 mt-0.5" />
                  <span>{content.address}</span>
                </div>
              )}
              {!content.contactPhone &&
                !content.whatsappNumber &&
                !content.contactEmail &&
                !content.address && (
                  <p className="text-xs text-ivory/60">
                    Contact details can be configured from the Owner Dashboard.
                  </p>
                )}
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-ivory/55 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <p>
              &copy; {new Date().getFullYear()} {content.brandName || "ADITYA VILLAS"}. All rights reserved.
            </p>
            <p className="text-ivory/50">
              This website was developed by Divyanshu Singh/Anku.
            </p>
          </div>
          <Link
            href="/owner"
            className="inline-flex items-center gap-1.5 text-ivory/65 hover:text-gold-light transition"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Owner Dashboard</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
