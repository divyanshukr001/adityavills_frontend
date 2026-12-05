"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageCircle, Phone } from "lucide-react";
import { useSite } from "./SiteProvider";
import { buildTelHref, buildWhatsAppHref } from "@/lib/contact";

export function MobileActionBar() {
  const pathname = usePathname();
  const { state } = useSite();
  const { content } = state;

  if (pathname?.startsWith("/owner")) {
    return null;
  }

  const telHref = buildTelHref(content.contactPhone);
  const waHref = buildWhatsAppHref(content.whatsappNumber, content.whatsappDefaultMessage);

  if (!telHref && !waHref) {
    return null;
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-sand bg-ivory/95 px-3 py-2.5 backdrop-blur-md md:hidden shadow-[0_-6px_24px_rgba(25,35,30,0.08)]">
      <div className="mx-auto flex max-w-lg items-center gap-2.5">
        {telHref ? (
          <a
            href={telHref}
            className="flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-full border border-forest/25 bg-white px-4 text-sm font-semibold text-forest active:scale-[0.98]"
          >
            <Phone className="h-4 w-4 text-gold-deep" />
            <span>Call Now</span>
          </a>
        ) : (
          <Link
            href="/contact"
            className="flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-full border border-forest/25 bg-white px-4 text-sm font-semibold text-forest"
          >
            <Phone className="h-4 w-4 text-gold-deep" />
            <span>Contact</span>
          </Link>
        )}

        {waHref && (
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-full bg-[#1C6B48] px-4 text-sm font-semibold text-white shadow-sm active:scale-[0.98]"
          >
            <MessageCircle className="h-4 w-4" />
            <span>WhatsApp</span>
          </a>
        )}
      </div>
    </div>
  );
}
