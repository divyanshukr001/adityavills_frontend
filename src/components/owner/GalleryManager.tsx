"use client";

import { useState } from "react";
import { Pencil, RefreshCw, Trash2, Upload, X } from "lucide-react";
import type { GalleryItem, SiteState } from "@/lib/types";
import { resolveMediaUrl } from "@/lib/api";
import { ownerApiFetch, uploadImagesToOwnerApi } from "@/lib/ownerClient";
import { buildChangedPatch } from "@/lib/ownerDiff";

interface GalleryManagerProps {
  state: SiteState;
  onStateChange: (next: SiteState) => void;
  onNotify: (msg: string, type?: "success" | "error") => void;
}

export function GalleryManager({
  state,
  onStateChange,
  onNotify,
}: GalleryManagerProps) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Villa");
  const [caption, setCaption] = useState("");
  const [uploading, setUploading] = useState(false);

  const [editing, setEditing] = useState<GalleryItem | null>(null);
  const [replacingEditImg, setReplacingEditImg] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const handleUploadNew = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    let latestState: SiteState | null = null;
    let addedCount = 0;
    try {
      const urls = await uploadImagesToOwnerApi(files);
      for (const imageUrl of urls) {
        const res = await ownerApiFetch<{ state: SiteState }>("gallery", {
          method: "POST",
          body: JSON.stringify({
            imageUrl,
            title: title.trim(),
            category: category.trim() || "Villa",
            caption: caption.trim(),
          }),
        });
        latestState = res.state;
        addedCount += 1;
      }
      setTitle("");
      setCaption("");
      onNotify(`Added ${addedCount} photo(s) to gallery live`);
    } catch (err) {
      onNotify((err as Error).message, "error");
    } finally {
      if (latestState) {
        onStateChange(latestState);
      }
      setUploading(false);
    }
  };

  const handleReplaceEditImage = async (files: FileList | null) => {
    if (!files || files.length === 0 || !editing) return;
    setReplacingEditImg(true);
    try {
      const [newUrl] = await uploadImagesToOwnerApi([files[0]]);
      if (newUrl) {
        setEditing((prev) => (prev ? { ...prev, imageUrl: newUrl } : prev));
        onNotify("Replacement photo uploaded — click Save Changes to publish");
      }
    } catch (err) {
      onNotify((err as Error).message, "error");
    } finally {
      setReplacingEditImg(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSavingEdit(true);
    try {
      const existing = state.gallery.find((g) => g.id === editing.id);
      const nextFields = {
        title: editing.title.trim(),
        category: editing.category.trim(),
        caption: editing.caption.trim(),
        imageUrl: editing.imageUrl,
      };
      const patch = existing ? buildChangedPatch(existing, nextFields) : nextFields;
      if (existing && Object.keys(patch).length === 0) {
        setEditing(null);
        onNotify("No changes to save");
        return;
      }
      const res = await ownerApiFetch<{ state: SiteState }>(`gallery/${editing.id}`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      });
      onStateChange(res.state);
      setEditing(null);
      onNotify("Gallery item updated live");
    } catch (err) {
      onNotify((err as Error).message, "error");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Remove this image from the gallery?")) return;
    setBusyId(id);
    try {
      const res = await ownerApiFetch<{ state: SiteState }>(`gallery/${id}`, {
        method: "DELETE",
      });
      onStateChange(res.state);
      if (editing?.id === id) setEditing(null);
      onNotify("Gallery image removed live");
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
          Gallery Manager
        </h2>
        <p className="text-sm text-slate-olive">
          Upload villa, pool, exterior, and dining photos. Changes appear immediately on the Gallery page.
        </p>
      </div>

      {/* Upload Box */}
      <div className="rounded-3xl border border-sand bg-white p-5 sm:p-6 shadow-sm space-y-4">
        <h3 className="font-serif text-xl font-semibold text-forest">
          Add Gallery Photos
        </h3>

        <div className="grid gap-3 sm:grid-cols-3">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title (optional)"
            className="min-h-[42px] rounded-xl border border-sand bg-ivory/50 px-3.5 text-sm outline-none focus:border-gold focus:bg-white"
          />
          <input
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Category (e.g. Pool, Suites, Garden)"
            className="min-h-[42px] rounded-xl border border-sand bg-ivory/50 px-3.5 text-sm outline-none focus:border-gold focus:bg-white"
          />
          <input
            type="text"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Caption (optional)"
            className="min-h-[42px] rounded-xl border border-sand bg-ivory/50 px-3.5 text-sm outline-none focus:border-gold focus:bg-white"
          />
        </div>

        <label className="flex min-h-[52px] cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-gold/50 bg-ivory/60 px-6 py-4 text-sm font-semibold text-forest transition hover:bg-stone">
          <Upload className="h-4 w-4 text-gold-deep" />
          <span>{uploading ? "Uploading Images..." : "Select & Upload Photos (Multiple Allowed)"}</span>
          <input
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp,image/avif"
            multiple
            disabled={uploading}
            onChange={(e) => {
              const files = e.target.files;
              void handleUploadNew(files);
              e.target.value = "";
            }}
            className="hidden"
          />
        </label>
      </div>

      {/* Edit Modal */}
      {editing && (
        <form
          onSubmit={handleSaveEdit}
          className="rounded-3xl border border-gold/40 bg-white p-5 sm:p-6 shadow-sm space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-xl font-semibold text-forest">
              Edit Gallery Photo
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-sand"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <img
              src={resolveMediaUrl(editing.imageUrl)}
              alt={editing.title || "Preview"}
              className="h-16 w-24 rounded-xl object-cover border border-sand"
            />
            <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-full border border-sand bg-stone px-4 text-xs font-semibold text-forest hover:border-gold">
              <RefreshCw className="h-3.5 w-3.5" />
              <span>{replacingEditImg ? "Uploading..." : "Replace Image"}</span>
              <input
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp,image/avif"
                disabled={replacingEditImg}
                onChange={(e) => {
                  const files = e.target.files;
                  void handleReplaceEditImage(files);
                  e.target.value = "";
                }}
                className="hidden"
              />
            </label>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <input
              type="text"
              maxLength={120}
              value={editing.title}
              onChange={(e) => setEditing({ ...editing, title: e.target.value })}
              placeholder="Title"
              className="min-h-[42px] rounded-xl border border-sand bg-ivory/50 px-3.5 text-sm"
            />
            <input
              type="text"
              maxLength={60}
              value={editing.category}
              onChange={(e) => setEditing({ ...editing, category: e.target.value })}
              placeholder="Category"
              className="min-h-[42px] rounded-xl border border-sand bg-ivory/50 px-3.5 text-sm"
            />
            <input
              type="text"
              maxLength={300}
              value={editing.caption}
              onChange={(e) => setEditing({ ...editing, caption: e.target.value })}
              placeholder="Caption"
              className="min-h-[42px] rounded-xl border border-sand bg-ivory/50 px-3.5 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="min-h-[42px] rounded-full border border-sand px-5 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingEdit || replacingEditImg}
              className="min-h-[42px] rounded-full bg-forest px-6 text-xs font-semibold text-ivory disabled:opacity-60"
            >
              {savingEdit ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      )}

      {/* Gallery Grid */}
      {state.gallery.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-sand bg-white p-8 text-center text-sm text-slate-olive">
          No gallery photos yet. Upload photos above to populate the gallery.
        </div>
      ) : (
        <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {state.gallery.map((item) => (
            <div
              key={item.id}
              className="overflow-hidden rounded-2xl border border-sand bg-white shadow-sm"
            >
              <img
                src={resolveMediaUrl(item.imageUrl)}
                alt={item.title || "Gallery photo"}
                className="aspect-[4/3] w-full object-cover"
              />
              <div className="p-3.5 space-y-2">
                <div>
                  {item.category && (
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-gold-deep">
                      {item.category}
                    </span>
                  )}
                  <p className="truncate font-serif text-lg font-semibold text-forest">
                    {item.title || "Untitled Photo"}
                  </p>
                  {item.caption && (
                    <p className="truncate text-xs text-slate-olive">{item.caption}</p>
                  )}
                </div>
                <div className="flex items-center justify-end gap-2 border-t border-sand pt-2">
                  <button
                    type="button"
                    onClick={() => setEditing(item)}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-sand px-2.5 text-xs font-semibold text-forest hover:bg-stone"
                  >
                    <Pencil className="h-3 w-3" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => handleDelete(item.id)}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-red-200 px-2.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                  >
                    <Trash2 className="h-3 w-3" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
