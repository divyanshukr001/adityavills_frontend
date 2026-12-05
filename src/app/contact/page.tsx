"use client";

import { Clock, ExternalLink, Info, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { useSite } from "@/components/SiteProvider";
import { buildTelHref, buildWhatsAppHref, sanitizeExternalUrl } from "@/lib/contact";
import { buildDirectMapsOpenUrl } from "@/lib/maps";
import { LiveSyncBadge } from "@/components/LiveSyncBadge";
import { VillaMap } from "@/components/VillaMap";

export default function ContactPage() {
  const { state } = useSite();
  const { content } = state;

  const telHref = buildTelHref(content.contactPhone);
  const waHref = buildWhatsAppHref(content.whatsappNumber, content.whatsappDefaultMessage);
  const safeMapUrl = sanitizeExternalUrl(content.mapUrl);
  const openMapsUrl = buildDirectMapsOpenUrl(
    content.mapUrl,
    content.address,
    content.brandName
  );

  return (
    <div className="py-10 sm:py-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="border-b border-sand pb-8">
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-deep">
              Direct Concierge
            </span>
            <LiveSyncBadge />
          </div>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-forest sm:text-5xl">
            Contact {content.brandName || "ADITYA VILLAS"}
          </h1>
          <p className="mt-3 max-w-2xl text-sm sm:text-base text-slate-olive">
            Reach out to the villa owner directly by phone or WhatsApp for room
            availability, tariffs, or any special requests.
          </p>
        </div>

        {/* Instant Call & WhatsApp Action Cards */}
        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          <div className="flex flex-col justify-between rounded-3xl border border-sand bg-white p-6 sm:p-8 shadow-sm">
            <div>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1C6B48]/10 text-[#1C6B48]">
                <MessageCircle className="h-6 w-6" />
              </div>
              <h2 className="mt-4 font-serif text-2xl font-semibold text-forest">
                WhatsApp Direct
              </h2>
              <p className="mt-1.5 text-sm text-slate-olive">
                Message us directly on WhatsApp for quick responses and room details.
              </p>
              {content.whatsappNumber && (
                <p className="mt-3 text-base font-semibold text-forest">
                  {content.whatsappNumber}
                </p>
              )}
            </div>
            <div className="mt-6">
              {waHref ? (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#1C6B48] px-6 text-sm font-semibold text-white transition hover:bg-[#16573A]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Chat on WhatsApp</span>
                </a>
              ) : (
                <p className="rounded-xl bg-stone px-4 py-3 text-xs text-slate-olive">
                  WhatsApp number not configured yet.
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-3xl border border-sand bg-white p-6 sm:p-8 shadow-sm">
            <div>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-stone text-gold-deep">
                <Phone className="h-6 w-6" />
              </div>
              <h2 className="mt-4 font-serif text-2xl font-semibold text-forest">
                Call the Villa Desk
              </h2>
              <p className="mt-1.5 text-sm text-slate-olive">
                Speak directly with our team regarding suite tariffs and stay inquiries.
              </p>
              {content.contactPhone && (
                <p className="mt-3 text-base font-semibold text-forest">
                  {content.contactPhone}
                </p>
              )}
            </div>
            <div className="mt-6">
              {telHref ? (
                <a
                  href={telHref}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-forest px-6 text-sm font-semibold text-ivory transition hover:bg-forest-soft"
                >
                  <Phone className="h-4 w-4 text-gold-light" />
                  <span>Call Now</span>
                </a>
              ) : (
                <p className="rounded-xl bg-stone px-4 py-3 text-xs text-slate-olive">
                  Contact phone number not configured yet.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Additional Details */}
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {(content.address || safeMapUrl) && (
            <div className="rounded-2xl border border-sand bg-white p-6">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gold-deep">
                <MapPin className="h-4 w-4" />
                <span>Address</span>
              </div>
              {content.address && (
                <p className="mt-3 text-sm leading-relaxed text-forest whitespace-pre-line">
                  {content.address}
                </p>
              )}
              {(safeMapUrl || openMapsUrl) && (
                <a
                  href={safeMapUrl || openMapsUrl || "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-gold-deep hover:underline"
                >
                  <span>Open in Maps</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          )}

          {content.contactEmail && (
            <div className="rounded-2xl border border-sand bg-white p-6">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gold-deep">
                <Mail className="h-4 w-4" />
                <span>Email</span>
              </div>
              <a
                href={`mailto:${content.contactEmail}`}
                className="mt-3 block break-all text-sm font-medium text-forest hover:text-gold-deep"
              >
                {content.contactEmail}
              </a>
            </div>
          )}

          {(content.inquiryHours || content.checkInNote) && (
            <div className="rounded-2xl border border-sand bg-white p-6">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gold-deep">
                <Clock className="h-4 w-4" />
                <span>Inquiry Hours &amp; Notes</span>
              </div>
              {content.inquiryHours && (
                <p className="mt-3 text-sm font-medium text-forest">
                  {content.inquiryHours}
                </p>
              )}
              {content.checkInNote && (
                <p className="mt-2 text-xs leading-relaxed text-slate-olive">
                  {content.checkInNote}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Interactive Google Maps Viewer */}
        <VillaMap
          brandName={content.brandName}
          address={content.address}
          mapUrl={content.mapUrl}
        />

        {/* Direct Inquiry Policy Notice */}
        <div className="mt-8 flex items-start gap-3 rounded-2xl border border-gold/30 bg-stone/70 p-5 text-sm text-forest">
          <Info className="h-5 w-5 shrink-0 text-gold-deep mt-0.5" />
          <p className="leading-relaxed">
            <strong>Direct Inquiry Only:</strong> {content.brandName || "ADITYA VILLAS"}{" "}
            does not accept online bookings or online payments on this website. All
            room prices are displayed transparently — please call or message us on
            WhatsApp to inquire directly with the owner.
          </p>
        </div>
      </div>
    </div>
  );
}
