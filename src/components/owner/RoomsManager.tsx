"use client";

import { useState } from "react";
import {
  Check,
  Eye,
  EyeOff,
  ImagePlus,
  Pencil,
  Plus,
  RefreshCw,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type { Room, SiteState } from "@/lib/types";
import { resolveMediaUrl } from "@/lib/api";
import { formatPrice } from "@/lib/contact";
import { ownerApiFetch, uploadImagesToOwnerApi } from "@/lib/ownerClient";
import { buildChangedPatch } from "@/lib/ownerDiff";

interface RoomsManagerProps {
  state: SiteState;
  onStateChange: (next: SiteState) => void;
  onNotify: (msg: string, type?: "success" | "error") => void;
}

interface RoomDraft {
  name: string;
  tagline: string;
  price: string;
  priceUnit: string;
  capacity: string;
  bedType: string;
  sizeSqFt: string;
  view: string;
  description: string;
  facilities: string[];
  photos: string[];
  isAvailable: boolean;
  isPublished: boolean;
}

const SUGGESTED_FACILITIES = [
  "Air Conditioning",
  "King Bed",
  "Private Balcony",
  "High-Speed Wi-Fi",
  "En-suite Bath",
  "Garden View",
  "Pool Access",
  "Breakfast Included",
  "Smart TV",
  "Mini Fridge",
];

function emptyDraft(defaultPriceUnit: string): RoomDraft {
  return {
    name: "",
    tagline: "",
    price: "",
    priceUnit: defaultPriceUnit || "per night",
    capacity: "2",
    bedType: "",
    sizeSqFt: "",
    view: "",
    description: "",
    facilities: [],
    photos: [],
    isAvailable: true,
    isPublished: true,
  };
}

export function RoomsManager({ state, onStateChange, onNotify }: RoomsManagerProps) {
  const [editingRoomId, setEditingRoomId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [draft, setDraft] = useState<RoomDraft>(() =>
    emptyDraft(state.content.defaultPriceUnit)
  );
  const [facilityInput, setFacilityInput] = useState("");
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [saving, setSaving] = useState(false);
  const [quickPrices, setQuickPrices] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  const currency = state.content.currencySymbol || "₹";

  const openCreateForm = () => {
    setEditingRoomId(null);
    setDraft(emptyDraft(state.content.defaultPriceUnit));
    setFacilityInput("");
    setShowForm(true);
  };

  const openEditForm = (room: Room) => {
    setEditingRoomId(room.id);
    setDraft({
      name: room.name,
      tagline: room.tagline,
      price: String(room.price),
      priceUnit: room.priceUnit,
      capacity: String(room.capacity),
      bedType: room.bedType,
      sizeSqFt: room.sizeSqFt,
      view: room.view,
      description: room.description,
      facilities: [...room.facilities],
      photos: [...room.photos],
      isAvailable: room.isAvailable,
      isPublished: room.isPublished,
    });
    setFacilityInput("");
    setShowForm(true);
  };

  const handlePhotoUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    if (draft.photos.length + files.length > 20) {
      onNotify("A room can have at most 20 photos.", "error");
      return;
    }
    setUploadingPhotos(true);
    try {
      const urls = await uploadImagesToOwnerApi(files);
      setDraft((prev) => ({ ...prev, photos: [...prev.photos, ...urls] }));
      onNotify(`Uploaded ${urls.length} photo(s)`);
    } catch (err) {
      onNotify((err as Error).message, "error");
    } finally {
      setUploadingPhotos(false);
    }
  };

  const handleReplacePhoto = async (index: number, files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadingPhotos(true);
    try {
      const [newUrl] = await uploadImagesToOwnerApi([files[0]]);
      if (newUrl) {
        setDraft((prev) => {
          const next = [...prev.photos];
          next[index] = newUrl;
          return { ...prev, photos: next };
        });
        onNotify("Photo replaced");
      }
    } catch (err) {
      onNotify((err as Error).message, "error");
    } finally {
      setUploadingPhotos(false);
    }
  };

  const addFacility = (label: string) => {
    const clean = label.trim();
    if (!clean) return;
    setDraft((prev) => {
      if (prev.facilities.includes(clean)) return prev;
      if (prev.facilities.length >= 40) {
        onNotify("A room can have at most 40 facilities.", "error");
        return prev;
      }
      return { ...prev, facilities: [...prev.facilities, clean] };
    });
  };

  const handleSaveRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (draft.price.trim() === "") {
      onNotify("Please enter a valid price.", "error");
      return;
    }
    const numericPrice = Number(draft.price);
    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      onNotify("Please enter a valid non-negative price.", "error");
      return;
    }

    const parsedCapacity = Number.parseInt(draft.capacity, 10);
    if (!Number.isFinite(parsedCapacity) || parsedCapacity < 1 || parsedCapacity > 30) {
      onNotify("Capacity must be between 1 and 30 guests.", "error");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: draft.name.trim(),
        tagline: draft.tagline.trim(),
        price: numericPrice,
        priceUnit: draft.priceUnit.trim() || "per night",
        capacity: parsedCapacity,
        bedType: draft.bedType.trim(),
        sizeSqFt: draft.sizeSqFt.trim(),
        view: draft.view.trim(),
        description: draft.description.trim(),
        facilities: draft.facilities,
        photos: draft.photos,
        isAvailable: draft.isAvailable,
        isPublished: draft.isPublished,
      };

      const existingRoom = editingRoomId
        ? state.rooms.find((r) => r.id === editingRoomId)
        : undefined;
      const bodyPayload = existingRoom
        ? buildChangedPatch(existingRoom, payload)
        : payload;

      if (existingRoom && Object.keys(bodyPayload).length === 0) {
        setShowForm(false);
        setEditingRoomId(null);
        onNotify("No changes to save");
        return;
      }

      const res = editingRoomId
        ? await ownerApiFetch<{ state: SiteState }>(`rooms/${editingRoomId}`, {
            method: "PATCH",
            body: JSON.stringify(bodyPayload),
          })
        : await ownerApiFetch<{ state: SiteState }>("rooms", {
            method: "POST",
            body: JSON.stringify(payload),
          });

      onStateChange(res.state);
      if (editingRoomId) {
        setQuickPrices((prev) => {
          const copy = { ...prev };
          delete copy[editingRoomId];
          return copy;
        });
      }
      setShowForm(false);
      setEditingRoomId(null);
      onNotify(editingRoomId ? "Room updated live" : "Room added and published live");
    } catch (err) {
      onNotify((err as Error).message, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleQuickPriceSave = async (room: Room) => {
    const raw = (quickPrices[room.id] ?? "").trim();
    if (raw === "") {
      onNotify("Enter a valid price", "error");
      return;
    }
    const parsed = Number(raw);
    if (!Number.isFinite(parsed) || parsed < 0) {
      onNotify("Enter a valid price", "error");
      return;
    }
    setBusyId(room.id);
    try {
      const res = await ownerApiFetch<{ state: SiteState }>(`rooms/${room.id}`, {
        method: "PATCH",
        body: JSON.stringify({ price: parsed }),
      });
      onStateChange(res.state);
      setQuickPrices((prev) => {
        const copy = { ...prev };
        delete copy[room.id];
        return copy;
      });
      onNotify(`Price updated to ${formatPrice(parsed, currency)} live`);
    } catch (err) {
      onNotify((err as Error).message, "error");
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleField = async (
    room: Room,
    field: "isAvailable" | "isPublished"
  ) => {
    setBusyId(room.id);
    try {
      const res = await ownerApiFetch<{ state: SiteState }>(`rooms/${room.id}`, {
        method: "PATCH",
        body: JSON.stringify({ [field]: !room[field] }),
      });
      onStateChange(res.state);
      onNotify("Room status updated live");
    } catch (err) {
      onNotify((err as Error).message, "error");
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteRoom = async (room: Room) => {
    if (!window.confirm(`Delete "${room.name}"? This immediately removes it from the website.`)) {
      return;
    }
    setBusyId(room.id);
    try {
      const res = await ownerApiFetch<{ state: SiteState }>(`rooms/${room.id}`, {
        method: "DELETE",
      });
      onStateChange(res.state);
      onNotify("Room deleted live");
    } catch (err) {
      onNotify((err as Error).message, "error");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-forest">
            Rooms &amp; Live Tariffs
          </h2>
          <p className="text-sm text-slate-olive">
            Any room, price, photo, or facility update syncs instantly to all connected visitors.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-forest px-5 text-sm font-semibold text-ivory shadow-sm transition hover:bg-forest-soft"
        >
          <Plus className="h-4 w-4 text-gold-light" />
          <span>Add New Room</span>
        </button>
      </div>

      {/* Add / Edit Modal or Inline Panel */}
      {showForm && (
        <form
          onSubmit={handleSaveRoom}
          className="rounded-3xl border border-gold/40 bg-white p-5 sm:p-7 shadow-sm space-y-5"
        >
          <div className="flex items-center justify-between border-b border-sand pb-4">
            <h3 className="font-serif text-2xl font-semibold text-forest">
              {editingRoomId ? "Edit Room" : "Add New Room"}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-sand text-forest hover:bg-stone"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-forest">
                Room Name *
              </label>
              <input
                type="text"
                required
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                placeholder="e.g. Royal Poolside Suite"
                className="mt-1.5 w-full min-h-[44px] rounded-xl border border-sand bg-ivory/50 px-3.5 text-sm outline-none focus:border-gold focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-forest">
                Tagline / Category
              </label>
              <input
                type="text"
                value={draft.tagline}
                onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
                placeholder="e.g. Ground Floor Garden Suite"
                className="mt-1.5 w-full min-h-[44px] rounded-xl border border-sand bg-ivory/50 px-3.5 text-sm outline-none focus:border-gold focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-forest">
                Price ({currency}) *
              </label>
              <input
                type="number"
                required
                min={0}
                step="any"
                value={draft.price}
                onChange={(e) => setDraft({ ...draft, price: e.target.value })}
                placeholder="e.g. 6500"
                className="mt-1.5 w-full min-h-[44px] rounded-xl border border-sand bg-ivory/50 px-3.5 text-sm outline-none focus:border-gold focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-forest">
                Price Unit
              </label>
              <input
                type="text"
                value={draft.priceUnit}
                onChange={(e) => setDraft({ ...draft, priceUnit: e.target.value })}
                placeholder="per night"
                className="mt-1.5 w-full min-h-[44px] rounded-xl border border-sand bg-ivory/50 px-3.5 text-sm outline-none focus:border-gold focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-forest">
                Max Guests Capacity *
              </label>
              <input
                type="number"
                required
                min={1}
                max={30}
                value={draft.capacity}
                onChange={(e) => setDraft({ ...draft, capacity: e.target.value })}
                className="mt-1.5 w-full min-h-[44px] rounded-xl border border-sand bg-ivory/50 px-3.5 text-sm outline-none focus:border-gold focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-forest">
                Bed Type
              </label>
              <input
                type="text"
                value={draft.bedType}
                onChange={(e) => setDraft({ ...draft, bedType: e.target.value })}
                placeholder="e.g. 1 King Bed"
                className="mt-1.5 w-full min-h-[44px] rounded-xl border border-sand bg-ivory/50 px-3.5 text-sm outline-none focus:border-gold focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-forest">
                Room Size
              </label>
              <input
                type="text"
                value={draft.sizeSqFt}
                onChange={(e) => setDraft({ ...draft, sizeSqFt: e.target.value })}
                placeholder="e.g. 520 sq ft"
                className="mt-1.5 w-full min-h-[44px] rounded-xl border border-sand bg-ivory/50 px-3.5 text-sm outline-none focus:border-gold focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-forest">
                View
              </label>
              <input
                type="text"
                value={draft.view}
                onChange={(e) => setDraft({ ...draft, view: e.target.value })}
                placeholder="e.g. Pool & Courtyard"
                className="mt-1.5 w-full min-h-[44px] rounded-xl border border-sand bg-ivory/50 px-3.5 text-sm outline-none focus:border-gold focus:bg-white"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-forest">
              Room Description
            </label>
            <textarea
              rows={3}
              value={draft.description}
              onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              placeholder="Describe the suite ambience, layout, and highlights..."
              className="mt-1.5 w-full rounded-xl border border-sand bg-ivory/50 p-3.5 text-sm outline-none focus:border-gold focus:bg-white"
            />
          </div>

          {/* Facilities */}
          <div className="space-y-3">
            <label className="block text-xs font-semibold uppercase tracking-wider text-forest">
              Room Facilities
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={facilityInput}
                onChange={(e) => setFacilityInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addFacility(facilityInput);
                    setFacilityInput("");
                  }
                }}
                placeholder="Type a facility and press Add"
                className="flex-1 min-h-[42px] rounded-xl border border-sand bg-ivory/50 px-3.5 text-sm outline-none focus:border-gold focus:bg-white"
              />
              <button
                type="button"
                onClick={() => {
                  addFacility(facilityInput);
                  setFacilityInput("");
                }}
                className="min-h-[42px] rounded-xl bg-stone px-4 text-xs font-semibold text-forest hover:bg-sand"
              >
                Add
              </button>
            </div>

            {/* Quick suggestions */}
            <div className="flex flex-wrap gap-1.5">
              {SUGGESTED_FACILITIES.filter((f) => !draft.facilities.includes(f)).map(
                (sug) => (
                  <button
                    key={sug}
                    type="button"
                    onClick={() => addFacility(sug)}
                    className="rounded-full border border-dashed border-sand px-2.5 py-1 text-[11px] text-slate-olive hover:border-gold hover:text-forest"
                  >
                    + {sug}
                  </button>
                )
              )}
            </div>

            {/* Selected facilities */}
            {draft.facilities.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {draft.facilities.map((fac) => (
                  <span
                    key={fac}
                    className="inline-flex items-center gap-1.5 rounded-full bg-forest px-3 py-1 text-xs font-medium text-ivory"
                  >
                    {fac}
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          facilities: prev.facilities.filter((item) => item !== fac),
                        }))
                      }
                      aria-label={`Remove ${fac}`}
                      className="text-ivory/70 hover:text-white"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Photos Upload & Management */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-forest">
                Room Photos ({draft.photos.length})
              </label>
              <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full border border-forest/20 bg-stone px-4 text-xs font-semibold text-forest hover:border-gold">
                <Upload className="h-3.5 w-3.5" />
                <span>{uploadingPhotos ? "Uploading..." : "Upload Photos"}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/webp,image/avif"
                  multiple
                  disabled={uploadingPhotos}
                  onChange={(e) => {
                    const files = e.target.files;
                    void handlePhotoUpload(files);
                    e.target.value = "";
                  }}
                  className="hidden"
                />
              </label>
            </div>

            {draft.photos.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-sand bg-ivory/50 p-6 text-center text-xs text-slate-olive">
                <ImagePlus className="h-6 w-6 text-gold-deep mb-2" />
                Upload one or more photos (JPG, PNG, WebP, AVIF up to 8 MB each).
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {draft.photos.map((photoUrl, idx) => (
                  <div
                    key={`${photoUrl}-${idx}`}
                    className="group relative overflow-hidden rounded-xl border border-sand bg-stone"
                  >
                    <img
                      src={resolveMediaUrl(photoUrl)}
                      alt={`Room preview ${idx + 1}`}
                      className="aspect-[4/3] w-full object-cover"
                    />
                    {idx === 0 && (
                      <span className="absolute left-2 top-2 rounded-full bg-forest/90 px-2 py-0.5 text-[10px] font-semibold text-gold-light">
                        Cover
                      </span>
                    )}
                    <div className="flex items-center justify-between gap-1 bg-white p-1.5 border-t border-sand">
                      {idx !== 0 ? (
                        <button
                          type="button"
                          onClick={() =>
                            setDraft((prev) => {
                              const next = [...prev.photos];
                              const [chosen] = next.splice(idx, 1);
                              return { ...prev, photos: [chosen, ...next] };
                            })
                          }
                          title="Set as cover photo"
                          className="inline-flex h-7 items-center gap-1 rounded px-1.5 text-[11px] font-medium text-forest hover:bg-stone"
                        >
                          <Star className="h-3 w-3 text-gold-deep" />
                          <span>Cover</span>
                        </button>
                      ) : (
                        <span className="px-1.5 text-[10px] text-slate-olive">Primary</span>
                      )}

                      <div className="flex items-center gap-1">
                        <label
                          title="Replace photo"
                          className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded text-forest hover:bg-stone"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                          <input
                            type="file"
                            accept="image/jpeg,image/jpg,image/png,image/webp,image/avif"
                            disabled={uploadingPhotos}
                            onChange={(e) => {
                              const files = e.target.files;
                              void handleReplacePhoto(idx, files);
                              e.target.value = "";
                            }}
                            className="hidden"
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setDraft((prev) => ({
                              ...prev,
                              photos: prev.photos.filter((_, i) => i !== idx),
                            }))
                          }
                          aria-label="Delete photo"
                          className="inline-flex h-7 w-7 items-center justify-center rounded text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Toggles */}
          <div className="flex flex-wrap gap-6 border-t border-sand pt-4">
            <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-forest">
              <input
                type="checkbox"
                checked={draft.isAvailable}
                onChange={(e) => setDraft({ ...draft, isAvailable: e.target.checked })}
                className="h-4 w-4 accent-forest"
              />
              <span>Available for guest inquiries</span>
            </label>

            <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-forest">
              <input
                type="checkbox"
                checked={draft.isPublished}
                onChange={(e) => setDraft({ ...draft, isPublished: e.target.checked })}
                className="h-4 w-4 accent-forest"
              />
              <span>Published on public website</span>
            </label>
          </div>

          {/* Submit */}
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="min-h-[46px] rounded-full border border-sand px-6 text-sm font-semibold text-forest hover:bg-stone"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploadingPhotos}
              className="min-h-[46px] rounded-full bg-forest px-7 text-sm font-semibold text-ivory hover:bg-forest-soft disabled:opacity-60"
            >
              {saving
                ? "Saving..."
                : editingRoomId
                ? "Save & Sync Changes"
                : "Create & Publish Room"}
            </button>
          </div>
        </form>
      )}

      {/* Existing Rooms List */}
      {state.rooms.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-sand bg-white p-8 text-center">
          <p className="font-serif text-xl text-forest">No rooms added yet</p>
          <p className="mt-1 text-sm text-slate-olive">
            Click &ldquo;Add New Room&rdquo; above to publish your first room and tariff.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {state.rooms.map((room) => {
            const cover = room.photos[0] ? resolveMediaUrl(room.photos[0]) : "";
            const quickPriceVal = quickPrices[room.id] ?? String(room.price);
            const rawQuick = (quickPrices[room.id] ?? "").trim();
            const priceChanged =
              quickPrices[room.id] !== undefined &&
              rawQuick !== "" &&
              Number.isFinite(Number(rawQuick)) &&
              Number(rawQuick) >= 0 &&
              Number(rawQuick) !== room.price;

            return (
              <div
                key={room.id}
                className="flex flex-col gap-4 rounded-2xl border border-sand bg-white p-4 sm:p-5 shadow-sm lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-sand bg-stone">
                    {cover ? (
                      <img
                        src={cover}
                        alt={room.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[10px] text-slate-olive">
                        No photo
                      </div>
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-serif text-xl font-semibold text-forest truncate">
                        {room.name}
                      </h3>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          room.isPublished
                            ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                            : "bg-stone text-slate-olive border border-sand"
                        }`}
                      >
                        {room.isPublished ? "Live" : "Hidden"}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          room.isAvailable
                            ? "bg-ivory text-forest border border-sand"
                            : "bg-amber-50 text-amber-800 border border-amber-200"
                        }`}
                      >
                        {room.isAvailable ? "Available" : "Occupied"}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-olive">
                      Current Tariff:{" "}
                      <strong className="text-forest">
                        {formatPrice(room.price, currency)}
                      </strong>{" "}
                      / {room.priceUnit} &bull; {room.capacity} guests &bull;{" "}
                      {room.photos.length} photo(s)
                    </p>
                  </div>
                </div>

                {/* Quick Price Update & Actions */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="flex items-center gap-1.5 rounded-xl border border-sand bg-ivory/70 p-1">
                    <span className="pl-2 text-xs font-semibold text-slate-olive">
                      {currency}
                    </span>
                    <input
                      type="number"
                      min={0}
                      step="any"
                      aria-label={`Quick price for ${room.name}`}
                      value={quickPriceVal}
                      onChange={(e) =>
                        setQuickPrices((prev) => ({
                          ...prev,
                          [room.id]: e.target.value,
                        }))
                      }
                      className="w-24 bg-transparent py-1.5 text-sm font-semibold text-forest outline-none"
                    />
                    <button
                      type="button"
                      disabled={!priceChanged || busyId === room.id}
                      onClick={() => handleQuickPriceSave(room)}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-forest px-3 text-xs font-semibold text-ivory disabled:opacity-40"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>Set Price</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={busyId === room.id}
                    onClick={() => handleToggleField(room, "isAvailable")}
                    title={room.isAvailable ? "Mark as occupied" : "Mark as available"}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-sand bg-white px-3 text-xs font-semibold text-forest hover:bg-stone"
                  >
                    <span>{room.isAvailable ? "Available" : "Occupied"}</span>
                  </button>

                  <button
                    type="button"
                    disabled={busyId === room.id}
                    onClick={() => handleToggleField(room, "isPublished")}
                    title={room.isPublished ? "Hide from website" : "Publish to website"}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-sand bg-white px-3 text-xs font-semibold text-forest hover:bg-stone"
                  >
                    {room.isPublished ? (
                      <>
                        <Eye className="h-3.5 w-3.5 text-emerald-700" />
                        <span>Live</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3.5 w-3.5 text-slate-olive" />
                        <span>Hidden</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={busyId === room.id}
                    onClick={() => openEditForm(room)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-sand bg-white px-3 text-xs font-semibold text-forest hover:border-gold"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>

                  <button
                    type="button"
                    disabled={busyId === room.id}
                    onClick={() => handleDeleteRoom(room)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 text-xs font-semibold text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
