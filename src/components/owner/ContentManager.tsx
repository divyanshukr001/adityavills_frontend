"use client";

import { useState } from "react";
import { Plus, Save, Trash2, Upload } from "lucide-react";
import type { AboutHighlight, SiteContent, SiteState } from "@/lib/types";
import { resolveMediaUrl } from "@/lib/api";
import { normalizeMapLinkInput } from "@/lib/maps";
import { ownerApiFetch, uploadImagesToOwnerApi } from "@/lib/ownerClient";
import { buildChangedPatch } from "@/lib/ownerDiff";

interface ContentManagerProps {
  state: SiteState;
  onStateChange: (next: SiteState) => void;
  onNotify: (msg: string, type?: "success" | "error") => void;
}

const STRING_CONTENT_KEYS: (keyof Omit<
  SiteContent,
  "aboutHighlights" | "updatedAt" | "heroImageUrl" | "aboutImageUrl" | "mapUrl"
>)[] = [
  "brandName",
  "tagline",
  "currencySymbol",
  "defaultPriceUnit",
  "heroEyebrow",
  "heroTitle",
  "heroSubtitle",
  "heroPrimaryCtaLabel",
  "heroSecondaryCtaLabel",
  "roomsSectionTitle",
  "roomsSectionSubtitle",
  "facilitiesSectionTitle",
  "facilitiesSectionSubtitle",
  "gallerySectionTitle",
  "gallerySectionSubtitle",
  "aboutTitle",
  "aboutSubtitle",
  "aboutDescription",
];

export function ContentManager({
  state,
  onStateChange,
  onNotify,
}: ContentManagerProps) {
  const [overrides, setOverrides] = useState<Partial<SiteContent>>({});
  const [uploadingField, setUploadingField] = useState<"hero" | "about" | null>(null);
  const [saving, setSaving] = useState(false);

  const form: SiteContent = {
    ...state.content,
    ...overrides,
  };

  const setForm = (
    next: Partial<SiteContent> | ((prev: SiteContent) => SiteContent)
  ) => {
    setOverrides((prevOverrides) => {
      const currentFull: SiteContent = { ...state.content, ...prevOverrides };
      const resolved = typeof next === "function" ? next(currentFull) : next;
      const updatedOverrides: Partial<SiteContent> = { ...prevOverrides };
      (Object.keys(resolved) as (keyof SiteContent)[]).forEach((key) => {
        if (resolved[key] !== state.content[key] || key in prevOverrides) {
          (updatedOverrides as Record<string, unknown>)[key as string] = resolved[key];
        }
      });
      return updatedOverrides;
    });
  };

  const updateForm = (updater: (prev: SiteContent) => SiteContent) => {
    setForm(updater);
  };

  const handleImageUpload = async (
    field: "heroImageUrl" | "aboutImageUrl",
    label: "hero" | "about",
    files: FileList | null
  ) => {
    if (!files || files.length === 0) return;
    setUploadingField(label);
    try {
      const [url] = await uploadImagesToOwnerApi([files[0]]);
      if (url) {
        updateForm((prev) => ({ ...prev, [field]: url }));
        onNotify("Image uploaded — click Save Content to publish live");
      }
    } catch (err) {
      onNotify((err as Error).message, "error");
    } finally {
      setUploadingField(null);
    }
  };

  const addHighlight = () => {
    if (form.aboutHighlights.length >= 12) {
      onNotify("You can add up to 12 highlights.", "error");
      return;
    }
    updateForm((prev) => ({
      ...prev,
      aboutHighlights: [
        ...prev.aboutHighlights,
        { title: "", description: "" },
      ],
    }));
  };

  const updateHighlight = (index: number, patch: Partial<AboutHighlight>) => {
    updateForm((prev) => {
      const next = [...prev.aboutHighlights];
      next[index] = { ...next[index], ...patch };
      return { ...prev, aboutHighlights: next };
    });
  };

  const removeHighlight = (index: number) => {
    updateForm((prev) => ({
      ...prev,
      aboutHighlights: prev.aboutHighlights.filter((_, i) => i !== index),
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const candidate: Partial<SiteContent> = {};

    for (const key of STRING_CONTENT_KEYS) {
      if (key in overrides) {
        candidate[key] = (form[key] || "").trim();
      }
    }
    if ("heroImageUrl" in overrides) {
      candidate.heroImageUrl = form.heroImageUrl;
    }
    if ("aboutImageUrl" in overrides) {
      candidate.aboutImageUrl = form.aboutImageUrl;
    }
    if ("mapUrl" in overrides) {
      candidate.mapUrl = normalizeMapLinkInput(form.mapUrl);
    }
    if ("aboutHighlights" in overrides) {
      const incompleteHighlight = form.aboutHighlights.some(
        (h) => h.title.trim().length === 0 && h.description.trim().length > 0
      );
      if (incompleteHighlight) {
        onNotify("Each highlight with a description must also have a title.", "error");
        return;
      }
      candidate.aboutHighlights = form.aboutHighlights
        .map((h) => ({ title: h.title.trim(), description: h.description.trim() }))
        .filter((h) => h.title.length > 0)
        .slice(0, 12);
    }

    const brandName = (candidate.brandName ?? state.content.brandName).trim();
    const currencySymbol = (candidate.currencySymbol ?? state.content.currencySymbol).trim();
    const defaultPriceUnit = (candidate.defaultPriceUnit ?? state.content.defaultPriceUnit).trim();

    if (!brandName || !currencySymbol || !defaultPriceUnit) {
      onNotify("Brand name, currency symbol, and default price unit cannot be empty.", "error");
      return;
    }

    const patch = buildChangedPatch(state.content, candidate);
    if (Object.keys(patch).length === 0) {
      setOverrides({});
      onNotify("No changes to save");
      return;
    }

    setSaving(true);
    try {
      const res = await ownerApiFetch<{ state: SiteState }>("content", {
        method: "PATCH",
        body: JSON.stringify(patch),
      });
      setOverrides({});
      onStateChange(res.state);
      onNotify("Selected content changes updated live");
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
            Homepage Banners &amp; About Us
          </h2>
          <p className="text-sm text-slate-olive">
            Control all visible website headings, hero banner imagery, currency format, and About Us story.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving || uploadingField !== null}
          className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-forest px-6 text-sm font-semibold text-ivory hover:bg-forest-soft disabled:opacity-60"
        >
          <Save className="h-4 w-4 text-gold-light" />
          <span>{saving ? "Saving..." : "Save & Sync Live"}</span>
        </button>
      </div>

      {/* Brand & Currency */}
      <section className="rounded-3xl border border-sand bg-white p-5 sm:p-6 space-y-4">
        <h3 className="font-serif text-xl font-semibold text-forest">
          Brand Identity &amp; Pricing Format
        </h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-forest">
              Villa / Brand Name
            </label>
            <input
              type="text"
              required
              value={form.brandName}
              onChange={(e) => setForm({ ...form, brandName: e.target.value })}
              className="mt-1.5 w-full min-h-[42px] rounded-xl border border-sand bg-ivory/50 px-3.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-forest">
              Currency Symbol
            </label>
            <input
              type="text"
              required
              value={form.currencySymbol}
              onChange={(e) => setForm({ ...form, currencySymbol: e.target.value })}
              placeholder="₹"
              className="mt-1.5 w-full min-h-[42px] rounded-xl border border-sand bg-ivory/50 px-3.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-forest">
              Default Price Unit
            </label>
            <input
              type="text"
              required
              value={form.defaultPriceUnit}
              onChange={(e) => setForm({ ...form, defaultPriceUnit: e.target.value })}
              placeholder="per night"
              className="mt-1.5 w-full min-h-[42px] rounded-xl border border-sand bg-ivory/50 px-3.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-forest">
              Short Tagline
            </label>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              placeholder="e.g. Boutique Heritage Retreat"
              className="mt-1.5 w-full min-h-[42px] rounded-xl border border-sand bg-ivory/50 px-3.5 text-sm"
            />
          </div>
        </div>
      </section>

      {/* Homepage Hero Banner */}
      <section className="rounded-3xl border border-sand bg-white p-5 sm:p-6 space-y-4">
        <h3 className="font-serif text-xl font-semibold text-forest">
          Homepage Hero Banner
        </h3>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-forest">
              Eyebrow Badge
            </label>
            <input
              type="text"
              value={form.heroEyebrow}
              onChange={(e) => setForm({ ...form, heroEyebrow: e.target.value })}
              placeholder="Private Villa Retreat"
              className="mt-1.5 w-full min-h-[42px] rounded-xl border border-sand bg-ivory/50 px-3.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-forest">
              Main Headline
            </label>
            <input
              type="text"
              value={form.heroTitle}
              onChange={(e) => setForm({ ...form, heroTitle: e.target.value })}
              placeholder="ADITYA VILLAS"
              className="mt-1.5 w-full min-h-[42px] rounded-xl border border-sand bg-ivory/50 px-3.5 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-forest">
            Hero Subtitle
          </label>
          <textarea
            rows={2}
            value={form.heroSubtitle}
            onChange={(e) => setForm({ ...form, heroSubtitle: e.target.value })}
            placeholder="Describe your villa sanctuary for visitors..."
            className="mt-1.5 w-full rounded-xl border border-sand bg-ivory/50 p-3 text-sm"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-forest">
              Primary Button Label
            </label>
            <input
              type="text"
              value={form.heroPrimaryCtaLabel}
              onChange={(e) => setForm({ ...form, heroPrimaryCtaLabel: e.target.value })}
              className="mt-1.5 w-full min-h-[42px] rounded-xl border border-sand bg-ivory/50 px-3.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-forest">
              Secondary Button Label
            </label>
            <input
              type="text"
              value={form.heroSecondaryCtaLabel}
              onChange={(e) => setForm({ ...form, heroSecondaryCtaLabel: e.target.value })}
              className="mt-1.5 w-full min-h-[42px] rounded-xl border border-sand bg-ivory/50 px-3.5 text-sm"
            />
          </div>
        </div>

        <div className="space-y-2 pt-2">
          <label className="block text-xs font-semibold uppercase tracking-wider text-forest">
            Hero Banner Image
          </label>
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full border border-sand bg-stone px-4 text-xs font-semibold text-forest hover:border-gold">
              <Upload className="h-3.5 w-3.5" />
              <span>
                {uploadingField === "hero"
                  ? "Uploading..."
                  : form.heroImageUrl
                  ? "Replace Banner Image"
                  : "Upload Banner Image"}
              </span>
              <input
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp,image/avif"
                disabled={uploadingField !== null}
                onChange={(e) => {
                  const files = e.target.files;
                  void handleImageUpload("heroImageUrl", "hero", files);
                  e.target.value = "";
                }}
                className="hidden"
              />
            </label>
            {form.heroImageUrl && (
              <button
                type="button"
                onClick={() => setForm({ ...form, heroImageUrl: "" })}
                className="text-xs font-semibold text-red-700 hover:underline"
              >
                Remove Image
              </button>
            )}
          </div>
          {form.heroImageUrl && (
            <img
              src={resolveMediaUrl(form.heroImageUrl)}
              alt="Hero banner preview"
              className="mt-2 h-40 w-full max-w-md rounded-2xl object-cover border border-sand"
            />
          )}
        </div>
      </section>

      {/* Section Headings */}
      <section className="rounded-3xl border border-sand bg-white p-5 sm:p-6 space-y-4">
        <h3 className="font-serif text-xl font-semibold text-forest">
          Section Titles &amp; Subtitles
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-forest">
              Rooms Section Title
            </label>
            <input
              type="text"
              value={form.roomsSectionTitle}
              onChange={(e) => setForm({ ...form, roomsSectionTitle: e.target.value })}
              className="mt-1.5 w-full min-h-[42px] rounded-xl border border-sand bg-ivory/50 px-3.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-forest">
              Rooms Section Subtitle
            </label>
            <input
              type="text"
              value={form.roomsSectionSubtitle}
              onChange={(e) => setForm({ ...form, roomsSectionSubtitle: e.target.value })}
              className="mt-1.5 w-full min-h-[42px] rounded-xl border border-sand bg-ivory/50 px-3.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-forest">
              Facilities Section Title
            </label>
            <input
              type="text"
              value={form.facilitiesSectionTitle}
              onChange={(e) =>
                setForm({ ...form, facilitiesSectionTitle: e.target.value })
              }
              className="mt-1.5 w-full min-h-[42px] rounded-xl border border-sand bg-ivory/50 px-3.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-forest">
              Facilities Section Subtitle
            </label>
            <input
              type="text"
              value={form.facilitiesSectionSubtitle}
              onChange={(e) =>
                setForm({ ...form, facilitiesSectionSubtitle: e.target.value })
              }
              className="mt-1.5 w-full min-h-[42px] rounded-xl border border-sand bg-ivory/50 px-3.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-forest">
              Gallery Section Title
            </label>
            <input
              type="text"
              value={form.gallerySectionTitle}
              onChange={(e) => setForm({ ...form, gallerySectionTitle: e.target.value })}
              className="mt-1.5 w-full min-h-[42px] rounded-xl border border-sand bg-ivory/50 px-3.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-forest">
              Gallery Section Subtitle
            </label>
            <input
              type="text"
              value={form.gallerySectionSubtitle}
              onChange={(e) =>
                setForm({ ...form, gallerySectionSubtitle: e.target.value })
              }
              className="mt-1.5 w-full min-h-[42px] rounded-xl border border-sand bg-ivory/50 px-3.5 text-sm"
            />
          </div>
        </div>
      </section>

      {/* About Us */}
      <section className="rounded-3xl border border-sand bg-white p-5 sm:p-6 space-y-4">
        <h3 className="font-serif text-xl font-semibold text-forest">
          About Us Information
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-forest">
              About Title
            </label>
            <input
              type="text"
              value={form.aboutTitle}
              onChange={(e) => setForm({ ...form, aboutTitle: e.target.value })}
              className="mt-1.5 w-full min-h-[42px] rounded-xl border border-sand bg-ivory/50 px-3.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-forest">
              About Subtitle
            </label>
            <input
              type="text"
              value={form.aboutSubtitle}
              onChange={(e) => setForm({ ...form, aboutSubtitle: e.target.value })}
              className="mt-1.5 w-full min-h-[42px] rounded-xl border border-sand bg-ivory/50 px-3.5 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-forest">
            Villa Story &amp; Description
          </label>
          <textarea
            rows={4}
            value={form.aboutDescription}
            onChange={(e) => setForm({ ...form, aboutDescription: e.target.value })}
            placeholder="Share the story, architecture, hospitality values, and location of ADITYA VILLAS..."
            className="mt-1.5 w-full rounded-xl border border-sand bg-ivory/50 p-3.5 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-forest">
            About Us Google Maps Link
          </label>
          <input
            type="text"
            value={form.mapUrl}
            onChange={(e) =>
              setForm({ ...form, mapUrl: normalizeMapLinkInput(e.target.value) })
            }
            placeholder="https://maps.google.com/... (or paste Google Maps embed iframe)"
            className="mt-1.5 w-full min-h-[42px] rounded-xl border border-sand bg-ivory/50 px-3.5 text-sm outline-none focus:border-gold focus:bg-white"
          />
          <p className="mt-1 text-[11px] text-slate-olive">
            Displayed as an interactive map in the About Us and Contact Us sections (stays synced with Contact tab).
          </p>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-semibold uppercase tracking-wider text-forest">
            About Us Photo
          </label>
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full border border-sand bg-stone px-4 text-xs font-semibold text-forest hover:border-gold">
              <Upload className="h-3.5 w-3.5" />
              <span>
                {uploadingField === "about"
                  ? "Uploading..."
                  : form.aboutImageUrl
                  ? "Replace About Photo"
                  : "Upload About Photo"}
              </span>
              <input
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp,image/avif"
                disabled={uploadingField !== null}
                onChange={(e) => {
                  const files = e.target.files;
                  void handleImageUpload("aboutImageUrl", "about", files);
                  e.target.value = "";
                }}
                className="hidden"
              />
            </label>
            {form.aboutImageUrl && (
              <button
                type="button"
                onClick={() => setForm({ ...form, aboutImageUrl: "" })}
                className="text-xs font-semibold text-red-700 hover:underline"
              >
                Remove Image
              </button>
            )}
          </div>
          {form.aboutImageUrl && (
            <img
              src={resolveMediaUrl(form.aboutImageUrl)}
              alt="About preview"
              className="mt-2 h-40 w-full max-w-md rounded-2xl object-cover border border-sand"
            />
          )}
        </div>

        {/* Highlights */}
        <div className="space-y-3 border-t border-sand pt-4">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold uppercase tracking-wider text-forest">
              About Highlights ({form.aboutHighlights.length})
            </label>
            <button
              type="button"
              onClick={addHighlight}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-sand bg-ivory px-3 text-xs font-semibold text-forest hover:border-gold"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Highlight</span>
            </button>
          </div>

          {form.aboutHighlights.map((hl, idx) => (
            <div
              key={idx}
              className="grid gap-2 rounded-2xl border border-sand bg-ivory/40 p-3 sm:grid-cols-12 sm:items-center"
            >
              <input
                type="text"
                value={hl.title}
                onChange={(e) => updateHighlight(idx, { title: e.target.value })}
                placeholder="Highlight Title"
                className="sm:col-span-4 min-h-[40px] rounded-xl border border-sand bg-white px-3 text-sm"
              />
              <input
                type="text"
                value={hl.description}
                onChange={(e) => updateHighlight(idx, { description: e.target.value })}
                placeholder="Short Description"
                className="sm:col-span-7 min-h-[40px] rounded-xl border border-sand bg-white px-3 text-sm"
              />
              <button
                type="button"
                onClick={() => removeHighlight(idx)}
                aria-label="Remove highlight"
                className="sm:col-span-1 inline-flex h-10 items-center justify-center rounded-xl border border-red-200 bg-white text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving || uploadingField !== null}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-forest px-8 text-sm font-semibold text-ivory hover:bg-forest-soft disabled:opacity-60"
        >
          <Save className="h-4 w-4 text-gold-light" />
          <span>{saving ? "Saving..." : "Save All Content Changes"}</span>
        </button>
      </div>
    </form>
  );
}
