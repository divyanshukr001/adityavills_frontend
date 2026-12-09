const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/avif",
]);
const MAX_UPLOAD_FILES = 10;
const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
const TARGET_PROXY_SAFE_BYTES = 3.5 * 1024 * 1024;

function handleUnauthorizedRedirect(status: number) {
  if (status === 401 && typeof window !== "undefined") {
    window.location.assign("/owner/login");
  }
}

async function parseErrorResponse(res: Response, fallback: string): Promise<string> {
  if (res.status === 413) {
    return "Selected image upload exceeds the 4.5 MB server proxy limit. Please choose a smaller image.";
  }
  const text = await res.text().catch(() => "");
  if (!text) return fallback;
  try {
    const parsed = JSON.parse(text) as { error?: string };
    return parsed?.error || fallback;
  } catch {
    return fallback;
  }
}

async function compressImageIfNeeded(file: File): Promise<File> {
  if (
    typeof window === "undefined" ||
    typeof document === "undefined" ||
    file.size <= TARGET_PROXY_SAFE_BYTES
  ) {
    return file;
  }

  return new Promise<File>((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const maxDim = 2200;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.max(1, Math.round(width * ratio));
          height = Math.max(1, Math.round(height * ratio));
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          resolve(file);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);

        const targetMime = file.type.toLowerCase() === "image/webp" ? "image/webp" : "image/jpeg";
        const targetExt = targetMime === "image/webp" ? ".webp" : ".jpg";
        canvas.toBlob(
          (blob) => {
            URL.revokeObjectURL(objectUrl);
            if (!blob || blob.size >= file.size) {
              resolve(file);
              return;
            }
            const nextName = file.name.replace(/\.[^.]+$/, "") + targetExt;
            resolve(new File([blob], nextName, { type: targetMime }));
          },
          targetMime,
          0.86
        );
      } catch {
        URL.revokeObjectURL(objectUrl);
        resolve(file);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };
    img.src = objectUrl;
  });
}

async function uploadSingleFileToOwnerApi(file: File): Promise<string> {
  const prepared = await compressImageIfNeeded(file);
  const formData = new FormData();
  formData.append("files", prepared);

  const res = await fetch("/api/owner/upload", {
    method: "POST",
    body: formData,
    cache: "no-store",
  });

  if (!res.ok) {
    handleUnauthorizedRedirect(res.status);
    const msg = await parseErrorResponse(res, "Image upload failed");
    const err = new Error(msg) as Error & { status?: number };
    err.status = res.status;
    throw err;
  }

  const data = (await res.json().catch(() => ({}))) as { urls?: unknown };
  const url = Array.isArray(data.urls) ? (data.urls[0] as string | undefined) : undefined;
  if (!url) {
    throw new Error("Server did not return an uploaded image URL.");
  }
  return url;
}

export async function uploadImagesToOwnerApi(files: FileList | File[]): Promise<string[]> {
  const fileArray = Array.from(files);
  if (fileArray.length === 0) return [];

  if (fileArray.length > MAX_UPLOAD_FILES) {
    throw new Error(`You can upload up to ${MAX_UPLOAD_FILES} images at once.`);
  }

  for (const file of fileArray) {
    if (file.type && !ALLOWED_IMAGE_TYPES.has(file.type.toLowerCase())) {
      throw new Error(`Unsupported file type "${file.name}". Use JPG, PNG, WebP, or AVIF.`);
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      throw new Error(`"${file.name}" exceeds the 8 MB per-image limit.`);
    }
  }

  // Upload each image individually so multi-photo selections do not exceed Vercel's 4.5 MB request cap
  const urls: string[] = [];
  for (const file of fileArray) {
    const uploadedUrl = await uploadSingleFileToOwnerApi(file);
    urls.push(uploadedUrl);
  }
  return urls;
}

export async function ownerApiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(`/api/owner/${path.replace(/^\/+/, "")}`, {
    ...options,
    headers,
    cache: "no-store",
  });

  if (!res.ok) {
    handleUnauthorizedRedirect(res.status);
    const msg = await parseErrorResponse(res, "Request failed");
    const err = new Error(msg) as Error & { status?: number };
    err.status = res.status;
    throw err;
  }

  return (await res.json()) as T;
}
