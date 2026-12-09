"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import type { FacilityItem, SiteState } from "@/lib/types";
import { resolveMediaUrl } from "@/lib/api";
import { FacilityIcon } from "@/components/FacilityIcon";
import { ownerApiFetch, uploadImagesToOwnerApi } from "@/lib/ownerClient";
import { buildChangedPatch } from "@/lib/ownerDiff";

interface FacilitiesManagerProps {
  state: SiteState;
  onStateChange: (next: SiteState) => void;
  onNotify: (msg: string, type?: "success" | "error") => void;
}

const ICON_OPTIONS = [
  { value: "sparkles", label: "Luxury / General" },
  { value: "waves", label: "Pool / Spa" },
  { value: "wifi", label: "Wi-Fi & Tech" },
  { value: "utensils", label: "Dining & Kitchen" },
  { value: "trees", label: "Garden & Grounds" },
  { value: "car", label: "Parking & Transfer" },
  { value: "coffee", label: "Lounge & Breakfast" },
  { value: "sun", label: "Terrace & Deck" },
  { value: "shield", label: "24/7 Security" },
];

export function FacilitiesManager({
  state,
  onStateChange,
  onNotify,
}: FacilitiesManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Comfort");
  const [icon, setIcon] = useState("sparkles");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setCategory("Comfort");
    setIcon("sparkles");
    setDescription("");
    setImageUrl("");
  };

  const startEdit = (item: FacilityItem) => {
    setEditingId(item.id);
    setName(item.name);
    setCategory(item.category);
    setIcon(item.icon || "sparkles");
    setDescription(item.description);
    setImageUrl(item.imageUrl);
  };

  const handleImageUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const [url] = await uploadImagesToOwnerApi([files[0]]);
      if (url) setImageUrl(url);
      onNotify("Facility photo uploaded");
    } catch (err) {
      onNotify((err as Error).message, "error");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        category: editingId ? category.trim() : category.trim() || "Comfort",
        icon,
        description: description.trim(),
        imageUrl,
      };
      const existing = editingId
        ? state.facilities.find((f) => f.id === editingId)
        : undefined;
      const bodyPayload = existing ? buildChangedPatch(existing, payload) : payload;
      if (existing && Object.keys(bodyPayload).length === 0) {
        resetForm();
        onNotify("No changes to save");
        return;
      }

      const res = editingId
        ? await ownerApiFetch<{ state: SiteState }>(`facilities/${editingId}`, {
            method: "PATCH",
            body: JSON.stringify(bodyPayload),
          })
        : await ownerApiFetch<{ state: SiteState }>("facilities", {
            method: "POST",
            body: JSON.stringify(payload),
          });
      onStateChange(res.state);
      resetForm();
      onNotify(editingId ? "Facility updated live" : "Facility added live");
    } catch (err) {
      onNotify((err as Error).message, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Remove this villa facility?")) return;
    setBusyId(id);
    try {
      const res = await ownerApiFetch<{ state: SiteState }>(`facilities/${id}`, {
        method: "DELETE",
      });
      onStateChange(res.state);
      if (editingId === id) resetForm();
      onNotify("Facility removed live");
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
          Villa Facilities
        </h2>
        <p className="text-sm text-slate-olive">
          Manage property-wide facilities and amenities displayed on the homepage and Facilities page.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-sand bg-white p-5 sm:p-6 shadow-sm space-y-4"
      >
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-xl font-semibold text-forest">
            {editingId ? "Edit Facility" : "Add Facility"}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex h-8 items-center gap-1 rounded-full border border-sand px-3 text-xs"
            >
              <X className="h-3.5 w-3.5" />
              <span>Cancel</span>
            </button>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-forest">
              Facility Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Private Infinity Pool"
              className="mt-1.5 w-full min-h-[42px] rounded-xl border border-sand bg-ivory/50 px-3.5 text-sm outline-none focus:border-gold focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-forest">
              Category
            </label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="e.g. Recreation, Dining, Wellness"
              className="mt-1.5 w-full min-h-[42px] rounded-xl border border-sand bg-ivory/50 px-3.5 text-sm outline-none focus:border-gold focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-forest">
              Icon
            </label>
            <select
              value={icon}
              onChange={(e) => setIcon(e.target.value)}
              className="mt-1.5 w-full min-h-[42px] rounded-xl border border-sand bg-ivory/50 px-3.5 text-sm outline-none focus:border-gold focus:bg-white"
            >
              {ICON_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-forest">
            Description
          </label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief description of this facility..."
            className="mt-1.5 w-full rounded-xl border border-sand bg-ivory/50 p-3 text-sm outline-none focus:border-gold focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full border border-sand bg-stone px-4 text-xs font-semibold text-forest hover:border-gold">
              <Upload className="h-3.5 w-3.5" />
              <span>{uploading ? "Uploading..." : imageUrl ? "Replace Photo" : "Optional Photo"}</span>
              <input
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp,image/avif"
                disabled={uploading}
                onChange={(e) => {
                  const files = e.target.files;
                  void handleImageUpload(files);
                  e.target.value = "";
                }}
                className="hidden"
              />
            </label>
            {imageUrl && (
              <div className="flex items-center gap-2">
                <img
                  src={resolveMediaUrl(imageUrl)}
                  alt="Facility preview"
                  className="h-10 w-14 rounded-lg object-cover border border-sand"
                />
                <button
                  type="button"
                  onClick={() => setImageUrl("")}
                  className="text-xs text-red-700 hover:underline"
                >
                  Remove
                </button>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={saving || uploading}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-forest px-6 text-sm font-semibold text-ivory hover:bg-forest-soft disabled:opacity-60"
          >
            <Plus className="h-4 w-4 text-gold-light" />
            <span>{saving ? "Saving..." : editingId ? "Update Facility" : "Add Facility"}</span>
          </button>
        </div>
      </form>

      {state.facilities.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-sand bg-white p-8 text-center text-sm text-slate-olive">
          No villa facilities added yet.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {state.facilities.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-sand bg-white p-5 shadow-sm"
            >
              <div>
                {item.imageUrl && (
                  <img
                    src={resolveMediaUrl(item.imageUrl)}
                    alt={item.name}
                    className="mb-3 aspect-[16/9] w-full rounded-xl object-cover border border-sand"
                  />
                )}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-stone text-gold-deep">
                    <FacilityIcon icon={item.icon} className="h-5 w-5" />
                  </div>
                  {item.category && (
                    <span className="rounded-full bg-ivory px-2.5 py-0.5 text-[11px] font-semibold text-slate-olive border border-sand">
                      {item.category}
                    </span>
                  )}
                </div>
                <h3 className="mt-3 font-serif text-xl font-semibold text-forest">
                  {item.name}
                </h3>
                {item.description && (
                  <p className="mt-1 text-sm text-slate-olive">{item.description}</p>
                )}
              </div>

              <div className="mt-4 flex justify-end gap-2 border-t border-sand pt-3">
                <button
                  type="button"
                  disabled={busyId === item.id}
                  onClick={() => startEdit(item)}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-sand px-3 text-xs font-semibold text-forest hover:border-gold disabled:opacity-50"
                >
                  <Pencil className="h-3 w-3" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  disabled={busyId === item.id}
                  onClick={() => handleDelete(item.id)}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-red-200 px-3 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                >
                  <Trash2 className="h-3 w-3" />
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
