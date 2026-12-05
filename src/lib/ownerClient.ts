const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/avif",
]);
const MAX_UPLOAD_FILES = 10;
const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;

function handleUnauthorizedRedirect(status: number) {
  if (status === 401 && typeof window !== "undefined") {
    window.location.assign("/owner/login");
  }
}

async function parseErrorResponse(res: Response, fallback: string): Promise<string> {
  if (res.status === 413) {
    return "Selected image upload is too large for the server proxy. Try uploading fewer or smaller images.";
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

export async function uploadImagesToOwnerApi(files: FileList | File[]): Promise<string[]> {
  const fileArray = Array.from(files);
  if (fileArray.length === 0) return [];

  if (fileArray.length > MAX_UPLOAD_FILES) {
    throw new Error(`You can upload up to ${MAX_UPLOAD_FILES} images at once.`);
  }

  for (const file of fileArray) {
    if (file.type && !ALLOWED_IMAGE_TYPES.has(file.type)) {
      throw new Error(`Unsupported file type "${file.name}". Use JPG, PNG, WebP, or AVIF.`);
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      throw new Error(`"${file.name}" exceeds the 8 MB per-image limit.`);
    }
  }

  const formData = new FormData();
  for (const file of fileArray) {
    formData.append("files", file);
  }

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
  return Array.isArray(data.urls) ? (data.urls as string[]) : [];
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
