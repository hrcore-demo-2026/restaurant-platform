export type DayHours = { day: string; open: string; close: string; closed: boolean };

export type Restaurant = {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  area: string | null;
  address: string | null;
  phone: string | null;
  whatsapp: string | null;
  map_url: string | null;
  hero_url: string | null;
  accent: string;
  hours: DayHours[];
  published: boolean;
  is_demo: boolean;
  offers: Offer[];
};

export type Offer = {
  id: string;
  title: string;
  detail?: string | null;
  price?: string | null;
  until?: string | null;
  active: boolean;
};

export type MenuItem = {
  id: string;
  restaurant_id: string;
  category_id: string;
  name: string;
  name_ml: string | null;
  description_en: string | null;
  description_ml: string | null;
  price: number | null;
  is_veg: boolean | null;
  available: boolean;
  sort: number;
};

export type MenuCategory = { id: string; restaurant_id: string; name: string; name_ml: string | null; sort: number };

export type Photo = { id: string; restaurant_id: string; url: string; caption: string | null; sort: number };

export type Booking = {
  id: string;
  restaurant_id: string;
  name: string;
  phone: string;
  party_size: number;
  booking_date: string;
  booking_time: string;
  notes: string | null;
  status: "new" | "confirmed" | "done" | "cancelled";
  created_at: string;
};

export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export function prettyDate(iso: string) {
  const d = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
}

export function rupee(value: number | null | undefined) {
  if (value === null || value === undefined) return "";
  const n = Number(value);
  return "₹" + (Number.isInteger(n) ? n.toString() : n.toFixed(2));
}
