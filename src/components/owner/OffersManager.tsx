"use client";

import { useState } from "react";
import { Pencil, Plus, Tag, Trash2, X } from "lucide-react";
import type { Offer, SiteState } from "@/lib/types";
import { ownerApiFetch } from "@/lib/ownerClient";
import { buildChangedPatch } from "@/lib/ownerDiff";

interface OffersManagerProps {
  state: SiteState;
  onStateChange: (next: SiteState) => void;
  onNotify: (msg: string, type?: "success" | "error") => void;
}

export function OffersManager({
  state,
  onStateChange,
  onNotify,
}: OffersManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [badge, setBadge] = useState("Seasonal Offer");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [validUntil, setValidUntil] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setBadge("Seasonal Offer");
    setTitle("");
    setDescription("");
    setValidUntil("");
    setIsActive(true);
  };

  const startEdit = (offer: Offer) => {
    setEditingId(offer.id);
    setBadge(offer.badge);
    setTitle(offer.title);
    setDescription(offer.description);
    setValidUntil(offer.validUntil);
    setIsActive(offer.isActive);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        badge: editingId ? badge.trim() : badge.trim() || "Announcement",
        title: title.trim(),
        description: description.trim(),
        validUntil: validUntil.trim(),
        isActive,
      };
      const existing = editingId
        ? state.offers.find((o) => o.id === editingId)
        : undefined;
      const bodyPayload = existing ? buildChangedPatch(existing, payload) : payload;
      if (existing && Object.keys(bodyPayload).length === 0) {
        resetForm();
        onNotify("No changes to save");
        return;
      }

      const res = editingId
        ? await ownerApiFetch<{ state: SiteState }>(`offers/${editingId}`, {
            method: "PATCH",
            body: JSON.stringify(bodyPayload),
          })
        : await ownerApiFetch<{ state: SiteState }>("offers", {
            method: "POST",
            body: JSON.stringify(payload),
          });
      onStateChange(res.state);
      resetForm();
      onNotify(editingId ? "Offer updated live" : "Offer published live");
    } catch (err) {
      onNotify((err as Error).message, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (offer: Offer) => {
    setBusyId(offer.id);
    try {
      const res = await ownerApiFetch<{ state: SiteState }>(`offers/${offer.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !offer.isActive }),
      });
      onStateChange(res.state);
      onNotify("Offer visibility updated live");
    } catch (err) {
      onNotify((err as Error).message, "error");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this offer/announcement?")) return;
    setBusyId(id);
    try {
      const res = await ownerApiFetch<{ state: SiteState }>(`offers/${id}`, {
        method: "DELETE",
      });
      onStateChange(res.state);
      if (editingId === id) resetForm();
      onNotify("Offer deleted live");
    } catch (err) {
      onNotify((err as Error).message, "error");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-forest">
          Offers &amp; Announcements
        </h2>
        <p className="text-sm text-slate-olive">
          Publish seasonal deals or villa announcements. Active offers display immediately on the homepage.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-sand bg-white p-5 sm:p-6 shadow-sm space-y-4"
      >
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-xl font-semibold text-forest">
            {editingId ? "Edit Offer / Announcement" : "Create Offer / Announcement"}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex h-8 items-center gap-1 rounded-full border border-sand px-3 text-xs"
            >
              <X className="h-3.5 w-3.5" />
              <span>Cancel Edit</span>
            </button>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-forest">
              Badge Label
            </label>
            <input
              type="text"
              value={badge}
              onChange={(e) => setBadge(e.target.value)}
              placeholder="Seasonal Offer"
              className="mt-1.5 w-full min-h-[42px] rounded-xl border border-sand bg-ivory/50 px-3.5 text-sm outline-none focus:border-gold focus:bg-white"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-forest">
              Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Extended Stay Privilege"
              className="mt-1.5 w-full min-h-[42px] rounded-xl border border-sand bg-ivory/50 px-3.5 text-sm outline-none focus:border-gold focus:bg-white"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-forest">
              Description
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Details about this offer or villa notice..."
              className="mt-1.5 w-full min-h-[42px] rounded-xl border border-sand bg-ivory/50 px-3.5 text-sm outline-none focus:border-gold focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-forest">
              Validity Note
            </label>
            <input
              type="text"
              value={validUntil}
              onChange={(e) => setValidUntil(e.target.value)}
              placeholder="e.g. Valid till March 31"
              className="mt-1.5 w-full min-h-[42px] rounded-xl border border-sand bg-ivory/50 px-3.5 text-sm outline-none focus:border-gold focus:bg-white"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-forest">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 accent-forest"
            />
            <span>Active on customer website</span>
          </label>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-forest px-6 text-sm font-semibold text-ivory hover:bg-forest-soft disabled:opacity-60"
          >
            <Plus className="h-4 w-4 text-gold-light" />
            <span>{saving ? "Saving..." : editingId ? "Update Offer" : "Publish Offer"}</span>
          </button>
        </div>
      </form>

      {state.offers.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-sand bg-white p-8 text-center text-sm text-slate-olive">
          No offers or announcements created yet.
        </div>
      ) : (
        <div className="grid gap-3">
          {state.offers.map((offer) => (
            <div
              key={offer.id}
              className="flex flex-col gap-3 rounded-2xl border border-sand bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-forest px-2.5 py-0.5 text-[11px] font-semibold text-gold-light">
                    <Tag className="h-3 w-3" />
                    {offer.badge}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      offer.isActive
                        ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                        : "bg-stone text-slate-olive"
                    }`}
                  >
                    {offer.isActive ? "Active" : "Paused"}
                  </span>
                  {offer.validUntil && (
                    <span className="text-xs text-slate-olive">{offer.validUntil}</span>
                  )}
                </div>
                <p className="mt-1.5 font-serif text-xl font-semibold text-forest">
                  {offer.title}
                </p>
                {offer.description && (
                  <p className="mt-0.5 text-sm text-slate-olive">{offer.description}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={busyId === offer.id}
                  onClick={() => handleToggle(offer)}
                  className="min-h-[38px] rounded-xl border border-sand px-3 text-xs font-semibold text-forest hover:bg-stone disabled:opacity-50"
                >
                  {offer.isActive ? "Pause" : "Activate"}
                </button>
                <button
                  type="button"
                  disabled={busyId === offer.id}
                  onClick={() => startEdit(offer)}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-sand px-3 text-xs font-semibold text-forest hover:border-gold disabled:opacity-50"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  disabled={busyId === offer.id}
                  onClick={() => handleDelete(offer.id)}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-red-200 px-3 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
