"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, MessageCircle, Phone, X } from "lucide-react";
import { useSite } from "./SiteProvider";
import { LiveSyncBadge } from "./LiveSyncBadge";
import { buildTelHref, buildWhatsAppHref } from "@/lib/contact";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/rooms", label: "Rooms & Rates" },
  { href: "/facilities", label: "Facilities" },
  { href: "/gallery", label: "Gallery" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact Us" },
];

export function Navbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const { state } = useSite();
  const { content } = state;

  // Hide customer navbar inside Owner Dashboard routes
  if (pathname?.startsWith("/owner")) {
    return null;
  }

  const telHref = buildTelHref(content.contactPhone);
  const waHref = buildWhatsAppHref(content.whatsappNumber, content.whatsappDefaultMessage);

  return (
    <header className="sticky top-0 z-40 border-b border-sand/80 bg-ivory/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          href="/"
          onClick={() => setMenuOpen(false)}
          className="flex items-center gap-2.5 min-w-0"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold/50 bg-forest text-gold-light font-serif text-lg font-semibold tracking-wider">
            A
          </div>
          <div className="min-w-0">
            <span className="block truncate font-serif text-lg sm:text-xl font-semibold tracking-[0.14em] text-forest uppercase">
              {content.brandName || "ADITYA VILLAS"}
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Primary navigation">
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm font-medium tracking-wide transition-colors ${
                  active
                    ? "text-gold-deep underline decoration-gold underline-offset-8"
                    : "text-forest/80 hover:text-forest"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden sm:block">
            <LiveSyncBadge />
          </div>

          <div className="hidden md:flex items-center gap-2">
            {telHref && (
              <a
                href={telHref}
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-forest/20 bg-white px-4 text-xs font-semibold tracking-wide text-forest transition hover:border-gold hover:bg-stone"
              >
                <Phone className="h-3.5 w-3.5 text-gold-deep" />
                <span>Call Now</span>
              </a>
            )}
            {waHref && (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#1C6B48] px-4 text-xs font-semibold tracking-wide text-white transition hover:bg-[#16573A]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>WhatsApp</span>
              </a>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-sand bg-white text-forest lg:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="border-t border-sand bg-ivory lg:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col px-4 py-4 space-y-1" aria-label="Mobile navigation">
            <div className="mb-2 flex items-center justify-between pb-2 border-b border-sand/60">
              <span className="text-xs uppercase tracking-[0.2em] text-slate-olive">
                Explore Villa
              </span>
              <LiveSyncBadge />
            </div>

            {NAV_LINKS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={`flex min-h-[46px] items-center rounded-xl px-4 text-base font-medium transition ${
                    active
                      ? "bg-forest text-ivory"
                      : "text-forest hover:bg-stone"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}

            {(telHref || waHref) && (
              <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-sand/60">
                {telHref && (
                  <a
                    href={telHref}
                    onClick={() => setMenuOpen(false)}
                    className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-forest/20 bg-white px-3 text-sm font-semibold text-forest"
                  >
                    <Phone className="h-4 w-4 text-gold-deep" />
                    <span>Call Now</span>
                  </a>
                )}
                {waHref && (
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setMenuOpen(false)}
                    className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#1C6B48] px-3 text-sm font-semibold text-white"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>WhatsApp</span>
                  </a>
                )}
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
