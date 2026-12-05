export function formatPrice(price: number, currencySymbol: string = "₹"): string {
  const safePrice = Number.isFinite(price) ? price : 0;
  const locale = currencySymbol === "₹" ? "en-IN" : "en-US";
  return `${currencySymbol}${safePrice.toLocaleString(locale)}`;
}

export function buildTelHref(phone: string | undefined | null): string | null {
  if (!phone) return null;
  const cleaned = phone.replace(/[^\d+]/g, "");
  if (cleaned.replace(/\D/g, "").length < 6) return null;
  return `tel:${cleaned}`;
}

export function sanitizeExternalUrl(url: string | undefined | null): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function buildWhatsAppHref(
  whatsappNumber: string | undefined | null,
  message?: string
): string | null {
  if (!whatsappNumber) return null;
  const digits = whatsappNumber.replace(/\D/g, "");
  if (digits.length < 7) return null;
  const base = `https://wa.me/${digits}`;
  if (message && message.trim().length > 0) {
    return `${base}?text=${encodeURIComponent(message.trim())}`;
  }
  return base;
}
