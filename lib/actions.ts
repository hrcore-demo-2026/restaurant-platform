"use client";
/**
 * Console writes, done in the browser.
 *
 * The static build has no server, so every write goes straight to Supabase with
 * the signed-in user's session. Row-level security is the authorisation: these
 * functions never trust an id from the page, and every table policy checks
 * membership of the restaurant before a row changes.
 */
import { db } from "@/lib/db";
import type { DayHours, Offer } from "@/lib/types";

let cachedRestaurantId: string | null = null;

async function restaurantId(): Promise<string> {
  if (cachedRestaurantId) return cachedRestaurantId;
  const supabase = db();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not signed in");
  const { data, error } = await supabase
    .from("members")
    .select("restaurant_id")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("This account is not attached to a restaurant yet");
  cachedRestaurantId = data.restaurant_id as string;
  return cachedRestaurantId;
}

export function forgetRestaurant() {
  cachedRestaurantId = null;
}

export async function updateItem(input: {
  id: string;
  name?: string;
  name_ml?: string;
  price?: number | null;
  description_en?: string;
  description_ml?: string;
  available?: boolean;
  is_veg?: boolean | null;
}) {
  const { id, ...fields } = input;
  const patch: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(fields)) if (v !== undefined) patch[k] = v;
  const { error } = await db().from("menu_items").update(patch).eq("id", id);
  if (error) throw new Error(error.message);
  return { ok: true };
}

export async function addItem(input: { category_id: string; name: string; price?: number | null; name_ml?: string }) {
  const rid = await restaurantId();
  const name = input.name.trim();
  if (!name) throw new Error("Give the dish a name");
  const supabase = db();
  const { data: last } = await supabase
    .from("menu_items")
    .select("sort")
    .eq("restaurant_id", rid)
    .order("sort", { ascending: false })
    .limit(1)
    .maybeSingle();
  const { data, error } = await supabase
    .from("menu_items")
    .insert({
      restaurant_id: rid,
      category_id: input.category_id,
      name,
      name_ml: input.name_ml?.trim() || null,
      price: input.price ?? null,
      sort: (last?.sort ?? 0) + 1,
    })
    .select("id")
    .single();
  if (error) throw new Error(error.message);
  return { ok: true, id: data.id as string };
}

export async function deleteItem(id: string) {
  const { error } = await db().from("menu_items").delete().eq("id", id);
  if (error) throw new Error(error.message);
  return { ok: true };
}

export async function addCategory(name: string) {
  const rid = await restaurantId();
  const clean = name.trim();
  if (!clean) throw new Error("Give the section a name");
  const supabase = db();
  const { data: last } = await supabase
    .from("menu_categories")
    .select("sort")
    .eq("restaurant_id", rid)
    .order("sort", { ascending: false })
    .limit(1)
    .maybeSingle();
  const { error } = await supabase
    .from("menu_categories")
    .insert({ restaurant_id: rid, name: clean, sort: (last?.sort ?? 0) + 1 });
  if (error) throw new Error(error.message);
  return { ok: true };
}

export async function importMenuItems(input: {
  category_id: string;
  items: { name: string; name_ml?: string; price?: number | null; description_en?: string; description_ml?: string }[];
}) {
  const rid = await restaurantId();
  if (!input.items.length) return { ok: true, added: 0 };
  const supabase = db();
  const { data: last } = await supabase
    .from("menu_items")
    .select("sort")
    .eq("restaurant_id", rid)
    .order("sort", { ascending: false })
    .limit(1)
    .maybeSingle();
  let sort = (last?.sort ?? 0) + 1;
  const rows = input.items.map((i) => ({
    restaurant_id: rid,
    category_id: input.category_id,
    name: i.name.trim(),
    name_ml: i.name_ml?.trim() || null,
    description_en: i.description_en?.trim() || null,
    description_ml: i.description_ml?.trim() || null,
    price: i.price ?? null,
    sort: sort++,
  }));
  const { error } = await supabase.from("menu_items").insert(rows);
  if (error) throw new Error(error.message);
  return { ok: true, added: rows.length };
}

export async function saveRestaurant(input: {
  name?: string;
  tagline?: string;
  area?: string;
  address?: string;
  phone?: string;
  whatsapp?: string;
  map_url?: string;
  hours?: DayHours[];
  accent?: string;
  hero_url?: string;
  published?: boolean;
}) {
  const rid = await restaurantId();
  const patch: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(input)) if (v !== undefined) patch[k] = v;
  const { error } = await db().from("restaurants").update(patch).eq("id", rid);
  if (error) throw new Error(error.message);
  return { ok: true };
}

export async function setBookingStatus(id: string, status: "new" | "confirmed" | "done" | "cancelled") {
  const { error } = await db().from("bookings").update({ status }).eq("id", id);
  if (error) throw new Error(error.message);
  return { ok: true };
}

export async function addPhoto(url: string, caption?: string) {
  const rid = await restaurantId();
  const supabase = db();
  const { data: last } = await supabase
    .from("photos")
    .select("sort")
    .eq("restaurant_id", rid)
    .order("sort", { ascending: false })
    .limit(1)
    .maybeSingle();
  const { error } = await supabase
    .from("photos")
    .insert({ restaurant_id: rid, url, caption: caption?.trim() || null, sort: (last?.sort ?? 0) + 1 });
  if (error) throw new Error(error.message);
  return { ok: true };
}

export async function deletePhoto(id: string) {
  const supabase = db();
  const { data: row } = await supabase.from("photos").select("url").eq("id", id).maybeSingle();
  const { error } = await supabase.from("photos").delete().eq("id", id);
  if (error) throw new Error(error.message);
  if (row?.url?.includes("/storage/v1/object/public/photos/")) {
    const key = row.url.split("/storage/v1/object/public/photos/")[1];
    if (key) await supabase.storage.from("photos").remove([key]);
  }
  return { ok: true };
}

export async function saveOffers(offers: Offer[]) {
  const rid = await restaurantId();
  const clean = offers
    .filter((o) => o.title.trim())
    .map((o) => ({
      id: o.id || crypto.randomUUID(),
      title: o.title.trim().slice(0, 80),
      detail: o.detail?.trim().slice(0, 160) || null,
      price: o.price?.trim().slice(0, 24) || null,
      until: o.until?.trim() || null,
      active: Boolean(o.active),
    }));
  const { error } = await db().from("restaurants").update({ offers: clean }).eq("id", rid);
  if (error) throw new Error(error.message);
  return { ok: true, offers: clean };
}
