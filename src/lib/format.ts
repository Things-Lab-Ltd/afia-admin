import type { PriceMode } from "./types";

export const formatPrice = (priceKobo: number | null, priceMode: PriceMode) =>
  priceMode === "CALL_FOR_PRICE" || priceKobo == null ? "Call for price" : money(priceKobo);

export const nairaToKobo = (value: string) => Math.round(Number(value.replace(/[,\s₦]/g, "")) * 100);
export const koboToNaira = (kobo: number | null) => (kobo == null ? "" : String(kobo / 100));

export const formatDistance = (meters?: number) => {
  if (meters == null) return "";
  return meters < 1000 ? `${Math.round(meters / 10) * 10} m` : `${(meters / 1000).toFixed(1)} km`;
};

// Opens Google Maps (app or web) with directions to the shop.
export const directionsUrl = (lat: number, lng: number) =>
  `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

export const whatsappUrl = (phone: string, message: string) =>
  `https://wa.me/${phone.replace(/^\+/, "")}?text=${encodeURIComponent(message)}`;

export const telUrl = (phone: string) => `tel:${phone}`;

// "Shop 14, Line 5, Floor 2, Unity Plaza" style line for finding a shop in person.
export const locationLine = (shop: {
  shopNumber?: string | null;
  line?: string | null;
  floor?: string | null;
  building?: string | null;
  addressLine?: string | null;
  area?: string | null;
}) =>
  [
    shop.shopNumber && `Shop ${shop.shopNumber}`,
    shop.line && (/^line\b/i.test(shop.line) ? shop.line : `Line ${shop.line}`),
    shop.floor && `Floor ${shop.floor}`,
    shop.building,
    shop.addressLine,
    shop.area,
  ]
    // Skips repeats, e.g. a shop whose area is also its market: "Ogbete Main Market" once.
    .filter((part, i, all): part is string => Boolean(part) && all.findIndex((x) => x?.trim().toLowerCase() === part!.trim().toLowerCase()) === i)
    .join(", ");

const nairaWhole = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", minimumFractionDigits: 0, maximumFractionDigits: 0 });
const nairaKobo = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", minimumFractionDigits: 2, maximumFractionDigits: 2 });

// ₦12,500 or ₦12,500.50: always the exact amount, never rounded or shortened (no "₦28k").
// Business owners must see what's really there.
export const money = (kobo: number) => (kobo % 100 === 0 ? nairaWhole : nairaKobo).format(kobo / 100);


export const docNumber = (kind: "PUR", n: number | null) => (n == null ? "" : `${kind}-${String(n).padStart(4, "0")}`);

const dateFmt = new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Lagos" });
const timeFmt = new Intl.DateTimeFormat("en-NG", { hour: "numeric", minute: "2-digit", timeZone: "Africa/Lagos" });
export const formatDate = (iso: string) => dateFmt.format(new Date(iso));
export const formatDateTime = (iso: string) => `${dateFmt.format(new Date(iso))}, ${timeFmt.format(new Date(iso))}`;

// "Today, 2:15 pm" / "Yesterday" / "3 Dec"
export const relativeDay = (iso: string) => {
  const d = new Date(iso);
  const key = (x: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(x);
  const today = new Date();
  const yesterday = new Date(today.getTime() - 86_400_000);
  if (key(d) === key(today)) return `Today, ${timeFmt.format(d)}`;
  if (key(d) === key(yesterday)) return `Yesterday, ${timeFmt.format(d)}`;
  return new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "short", timeZone: "Africa/Lagos" }).format(d);
};

export const PAYMENT_LABELS = { CASH: "Cash", TRANSFER: "Bank transfer", POS: "POS", OTHER: "Other", ONLINE: "Paid online" } as const;
// The method inside a sentence ("paid by bank transfer", "paid by POS"): lower case, except POS.
export const paymentWord = (m: keyof typeof PAYMENT_LABELS) => (m === "POS" ? "POS" : PAYMENT_LABELS[m].toLowerCase());

export const localPhone = (phone?: string | null) => (phone ? phone.replace(/^\+234/, "0") : "");

// "Near X" for a landmark, whether or not the seller already typed "near".
export const nearLandmark = (landmark: string) => `Near ${landmark.trim().replace(/^near\s+/i, "")}`;

// "today", "yesterday", "5 days ago", "3 months ago": how fresh a price is.
export const ageLabel = (iso: string, now = Date.now()) => {
  const days = Math.max(0, Math.floor((now - new Date(iso).getTime()) / 86_400_000));
  if (days === 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 60) return `${days} days ago`;
  return `${Math.round(days / 30)} months ago`;
};

// Same rule as the API (backend/src/utils/phone.js): a Nigerian mobile number, in any usual form.
export const isNigerianMobile = (input: string) => {
  const digits = input.replace(/[\s\-()]/g, "").replace(/^\+/, "");
  const national = /^234\d{10}$/.test(digits) ? digits.slice(3) : /^0\d{10}$/.test(digits) ? digits.slice(1) : /^\d{10}$/.test(digits) ? digits : null;
  return national != null && /^[789][01]\d{8}$/.test(national);
};
