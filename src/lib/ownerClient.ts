export async function uploadImagesToOwnerApi(files: FileList | File[]): Promise<string[]> {
  const fileArray = Array.from(files);
  if (fileArray.length === 0) return [];

  const formData = new FormData();
  for (const file of fileArray) {
    formData.append("files", file);
  }

  const res = await fetch("/api/owner/upload", {
    method: "POST",
    body: formData,
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || "Image upload failed");
  }

  return Array.isArray(data.urls) ? data.urls : [];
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

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data?.error || "Request failed") as Error & { status?: number };
    err.status = res.status;
    throw err;
  }

  return data as T;
}
