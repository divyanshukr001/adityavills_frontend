"use client";

import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import type { SiteContent, SiteState } from "@/lib/types";
import { normalizeMapLinkInput } from "@/lib/maps";
import { ownerApiFetch } from "@/lib/ownerClient";

interface ContactManagerProps {
  state: SiteState;
  onStateChange: (next: SiteState) => void;
  onNotify: (msg: string, type?: "success" | "error") => void;
}

export function ContactManager({
  state,
  onStateChange,
  onNotify,
}: ContactManagerProps) {
  const [form, setFormState] = useState<SiteContent>(state.content);
  const [isDirty, setIsDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isDirty) {
      setFormState(state.content);
    }
  }, [state.content, isDirty]);

  const setForm = (
    next: SiteContent | ((prev: SiteContent) => SiteContent)
  ) => {
    setIsDirty(true);
    setFormState(next);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await ownerApiFetch<{ state: SiteState }>("content", {
        method: "PATCH",
        body: JSON.stringify({
          contactPhone: form.contactPhone.trim(),
          whatsappNumber: form.whatsappNumber.trim(),
          whatsappDefaultMessage: form.whatsappDefaultMessage.trim(),
          contactEmail: form.contactEmail.trim(),
          address: form.address.trim(),
          mapUrl: normalizeMapLinkInput(form.mapUrl),
          inquiryHours: form.inquiryHours.trim(),
          checkInNote: form.checkInNote.trim(),
          footerNote: form.footerNote.trim(),
        }),
      });
      setIsDirty(false);
      onStateChange(res.state);
      onNotify("Contact details updated live");
    } catch (err) {
      onNotify((err as Error).message, "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-forest">
            Contact, WhatsApp &amp; Address
          </h2>
          <p className="text-sm text-slate-olive">
            Update Call Now, WhatsApp numbers, villa address, and inquiry notes across the entire site instantly.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-forest px-6 text-sm font-semibold text-ivory hover:bg-forest-soft disabled:opacity-60"
        >
          <Save className="h-4 w-4 text-gold-light" />
          <span>{saving ? "Saving..." : "Save Contact Info"}</span>
        </button>
      </div>

      <div className="rounded-3xl border border-sand bg-white p-5 sm:p-6 space-y-5 shadow-sm">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-forest">
              Contact Phone Number (Call Now)
            </label>
            <input
              type="tel"
              value={form.contactPhone}
              onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
              placeholder="e.g. +91 98XXXXXXXX"
              className="mt-1.5 w-full min-h-[44px] rounded-xl border border-sand bg-ivory/50 px-3.5 text-sm outline-none focus:border-gold focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-forest">
              WhatsApp Number (with Country Code)
            </label>
            <input
              type="tel"
              value={form.whatsappNumber}
              onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
              placeholder="e.g. +91 98XXXXXXXX"
              className="mt-1.5 w-full min-h-[44px] rounded-xl border border-sand bg-ivory/50 px-3.5 text-sm outline-none focus:border-gold focus:bg-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-forest">
            Default WhatsApp Pre-filled Inquiry Message
          </label>
          <input
            type="text"
            value={form.whatsappDefaultMessage}
            onChange={(e) =>
              setForm({ ...form, whatsappDefaultMessage: e.target.value })
            }
            className="mt-1.5 w-full min-h-[44px] rounded-xl border border-sand bg-ivory/50 px-3.5 text-sm outline-none focus:border-gold focus:bg-white"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-forest">
              Contact Email
            </label>
            <input
              type="email"
              value={form.contactEmail}
              onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
              placeholder="concierge@adityavillas.com"
              className="mt-1.5 w-full min-h-[44px] rounded-xl border border-sand bg-ivory/50 px-3.5 text-sm outline-none focus:border-gold focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-forest">
              Inquiry Hours
            </label>
            <input
              type="text"
              value={form.inquiryHours}
              onChange={(e) => setForm({ ...form, inquiryHours: e.target.value })}
              placeholder="e.g. 8:00 AM – 10:00 PM Daily"
              className="mt-1.5 w-full min-h-[44px] rounded-xl border border-sand bg-ivory/50 px-3.5 text-sm outline-none focus:border-gold focus:bg-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-forest">
            Villa Address
          </label>
          <textarea
            rows={3}
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            placeholder="Full street address, landmark, city, state..."
            className="mt-1.5 w-full rounded-xl border border-sand bg-ivory/50 p-3.5 text-sm outline-none focus:border-gold focus:bg-white"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-forest">
              Google Maps Link
            </label>
            <input
              type="text"
              value={form.mapUrl}
              onChange={(e) =>
                setForm({ ...form, mapUrl: normalizeMapLinkInput(e.target.value) })
              }
              placeholder="https://maps.google.com/... (or embed iframe)"
              className="mt-1.5 w-full min-h-[44px] rounded-xl border border-sand bg-ivory/50 px-3.5 text-sm outline-none focus:border-gold focus:bg-white"
            />
            <p className="mt-1 text-[11px] text-slate-olive">
              Paste a Google Maps place/share link or embed iframe (or leave empty to locate by Villa Address).
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-forest">
              Check-In / Tariff Note
            </label>
            <input
              type="text"
              value={form.checkInNote}
              onChange={(e) => setForm({ ...form, checkInNote: e.target.value })}
              placeholder="e.g. Check-in 1:00 PM • Check-out 11:00 AM"
              className="mt-1.5 w-full min-h-[44px] rounded-xl border border-sand bg-ivory/50 px-3.5 text-sm outline-none focus:border-gold focus:bg-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-forest">
            Footer Note
          </label>
          <input
            type="text"
            value={form.footerNote}
            onChange={(e) => setForm({ ...form, footerNote: e.target.value })}
            placeholder="Optional note shown in the website footer"
            className="mt-1.5 w-full min-h-[44px] rounded-xl border border-sand bg-ivory/50 px-3.5 text-sm outline-none focus:border-gold focus:bg-white"
          />
        </div>
      </div>
    </form>
  );
}
