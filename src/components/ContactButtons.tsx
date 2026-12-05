"use client";

import Link from "next/link";
import { MessageCircle, Phone } from "lucide-react";
import { useSite } from "./SiteProvider";
import { buildTelHref, buildWhatsAppHref } from "@/lib/contact";

interface ContactButtonsProps {
  whatsappMessage?: string;
  size?: "sm" | "md" | "lg";
  layout?: "row" | "stack";
  className?: string;
}

export function ContactButtons({
  whatsappMessage,
  size = "md",
  layout = "row",
  className = "",
}: ContactButtonsProps) {
  const { state } = useSite();
  const { content } = state;

  const telHref = buildTelHref(content.contactPhone);
  const waHref = buildWhatsAppHref(
    content.whatsappNumber,
    whatsappMessage || content.whatsappDefaultMessage
  );

  const paddingClass =
    size === "sm"
      ? "min-h-[42px] px-4 py-2 text-xs"
      : size === "lg"
      ? "min-h-[52px] px-6 py-3.5 text-sm sm:text-base"
      : "min-h-[46px] px-5 py-2.5 text-sm";

  const containerClass =
    layout === "stack"
      ? "flex flex-col gap-3"
      : "flex flex-col xs:flex-row sm:flex-row gap-3";

  if (!telHref && !waHref) {
    return (
      <div className={className}>
        <Link
          href="/contact"
          className={`inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-forest text-ivory font-medium tracking-wide transition hover:bg-forest-soft ${paddingClass}`}
        >
          <Phone className="h-4 w-4" />
          <span>Contact Villa Owner</span>
        </Link>
      </div>
    );
  }

  return (
    <div className={`${containerClass} ${className}`}>
      {waHref && (
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center justify-center gap-2 rounded-full bg-[#1C6B48] text-white font-medium tracking-wide shadow-sm transition hover:bg-[#16573A] active:scale-[0.99] ${paddingClass}`}
        >
          <MessageCircle className="h-4 w-4 shrink-0" />
          <span>WhatsApp Us</span>
        </a>
      )}
      {telHref && (
        <a
          href={telHref}
          className={`inline-flex items-center justify-center gap-2 rounded-full border border-forest/25 bg-white text-forest font-medium tracking-wide shadow-sm transition hover:border-gold hover:bg-stone active:scale-[0.99] ${paddingClass}`}
        >
          <Phone className="h-4 w-4 shrink-0 text-gold-deep" />
          <span>Call Now</span>
        </a>
      )}
    </div>
  );
}
