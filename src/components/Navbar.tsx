"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BedDouble,
  Crown,
  Home,
  Images,
  Info,
  Mail,
  Menu,
  MessageCircle,
  Phone,
  Sparkles,
  X,
} from "lucide-react";
import { useSite } from "./SiteProvider";
import { LiveSyncBadge } from "./LiveSyncBadge";
import { VillaBrandEmblem } from "./VillaBrandEmblem";
import { buildTelHref, buildWhatsAppHref } from "@/lib/contact";

const NAV_LINKS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/rooms", label: "Rooms", icon: BedDouble },
  { href: "/facilities", label: "Facilities", icon: Sparkles },
  { href: "/gallery", label: "Gallery", icon: Images },
  { href: "/about", label: "About", icon: Info },
  { href: "/contact", label: "Contact", icon: Mail },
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
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#101511]/92 text-ivory backdrop-blur-md">
      <div className="mx-auto flex h-[70px] max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
        {/* Brand Emblem + Wordmark */}
        <Link
          href="/"
          onClick={() => setMenuOpen(false)}
          className="flex min-w-0 shrink-0 items-center gap-2.5 group"
        >
          <VillaBrandEmblem className="h-9 w-11 shrink-0 transition-transform duration-300 group-hover:scale-105" />
          <div className="min-w-0 leading-tight">
            <span className="block truncate font-serif text-base sm:text-lg font-semibold tracking-[0.14em] text-white uppercase">
              {content.brandName || "ADITYA VILLAS"}
            </span>
            <span className="hidden xs:block truncate text-[10px] font-medium tracking-[0.2em] text-[#E3C184] uppercase">
              {content.tagline || "Stay · Relax · Enjoy"}
            </span>
          </div>
        </Link>

        {/* Desktop Pill Nav */}
        <nav
          className="hidden lg:flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] p-1"
          aria-label="Primary navigation"
        >
          {NAV_LINKS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 xl:px-3.5 py-2 text-xs font-medium tracking-wide transition-all ${
                  active
                    ? "bg-gradient-to-r from-[#E6C480] to-[#C8994B] text-[#131915] font-semibold shadow-[0_6px_18px_rgba(213,170,92,0.3)]"
                    : "text-white/80 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon
                  className={`h-3.5 w-3.5 shrink-0 ${
                    active ? "text-[#131915]" : "text-[#DFB870]"
                  }`}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:block">
            <LiveSyncBadge variant="dark" />
          </div>

          <div className="hidden md:flex items-center gap-1.5">
            {telHref && (
              <a
                href={telHref}
                aria-label="Call Now"
                title={`Call ${content.contactPhone}`}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3 text-xs font-semibold text-white transition hover:border-[#D5AA5C]/60 hover:bg-white/15"
              >
                <Phone className="h-3.5 w-3.5 text-[#E5C27D]" />
                <span className="hidden 2xl:inline">Call Now</span>
              </a>
            )}
            {waHref && (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                title="Inquire on WhatsApp"
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#1C6B48] px-3 text-xs font-semibold text-white shadow-sm transition hover:bg-[#175B3D]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span className="hidden 2xl:inline">WhatsApp</span>
              </a>
            )}
          </div>

          <Link
            href="/owner"
            className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 text-xs font-semibold tracking-wide text-white shadow-sm transition hover:border-[#E5C27D]/60 hover:bg-white/15"
          >
            <Crown className="h-3.5 w-3.5 text-[#E5C27D]" />
            <span>Owner Login</span>
          </Link>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white lg:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="border-t border-white/10 bg-[#131915] text-ivory lg:hidden">
          <nav
            className="mx-auto flex max-w-7xl flex-col space-y-1 px-4 py-4"
            aria-label="Mobile navigation"
          >
            <div className="mb-2 flex items-center justify-between border-b border-white/10 pb-2.5">
              <span className="text-xs uppercase tracking-[0.2em] text-[#E3C184]">
                Explore Villa
              </span>
              <LiveSyncBadge variant="dark" />
            </div>

            {NAV_LINKS.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={`flex min-h-[46px] items-center gap-3 rounded-xl px-4 text-base font-medium transition ${
                    active
                      ? "bg-gradient-to-r from-[#E6C480] to-[#C8994B] text-[#131915] font-semibold"
                      : "text-white/90 hover:bg-white/10"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 ${
                      active ? "text-[#131915]" : "text-[#DFB870]"
                    }`}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}

            <Link
              href="/owner"
              onClick={() => setMenuOpen(false)}
              className="mt-1 flex min-h-[46px] items-center gap-3 rounded-xl border border-white/15 bg-white/8 px-4 text-sm font-semibold text-white"
            >
              <Crown className="h-4 w-4 text-[#E5C27D]" />
              <span>Owner Login</span>
            </Link>

            {(telHref || waHref) && (
              <div className="grid grid-cols-2 gap-2.5 border-t border-white/10 pt-3 mt-2">
                {telHref && (
                  <a
                    href={telHref}
                    onClick={() => setMenuOpen(false)}
                    className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3 text-sm font-semibold text-white"
                  >
                    <Phone className="h-4 w-4 text-[#E5C27D]" />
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
