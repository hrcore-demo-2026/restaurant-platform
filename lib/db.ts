"use client";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { Booking, DayHours, MenuCategory, MenuItem, Offer, Photo, Restaurant } from "@/lib/types";

export function db() {
  return createSupabaseBrowserClient();
}

export type Bundle = {
  restaurant: Restaurant;
  categories: MenuCategory[];
  items: MenuItem[];
  photos: Photo[];
};

export async function listRestaurants() {
  const { data, error } = await db()
    .from("restaurants")
    .select("slug, name, area, is_demo")
    .eq("published", true)
    .order("created_at");
  if (error) throw new Error(error.message);
  return (data ?? []) as { slug: string; name: string; area: string | null; is_demo: boolean }[];
}

export async function loadSite(slug: string): Promise<Bundle | null> {
  const supabase = db();
  const { data: restaurant, error } = await supabase
    .from("restaurants")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  if (error || !restaurant) return null;
  const r = restaurant as Restaurant;
  const [{ data: cats }, { data: items }, { data: photos }] = await Promise.all([
    supabase.from("menu_categories").select("*").eq("restaurant_id", r.id).order("sort"),
    supabase.from("menu_items").select("*").eq("restaurant_id", r.id).order("sort"),
    supabase.from("photos").select("*").eq("restaurant_id", r.id).order("sort"),
  ]);
  return {
    restaurant: r,
    categories: (cats ?? []) as MenuCategory[],
    items: (items ?? []) as MenuItem[],
    photos: (photos ?? []) as Photo[],
  };
}

/* ---------- console: session and owner ---------- */

export async function signIn(email: string, password: string) {
  const { data, error } = await db().auth.signInWithPassword({ email, password });
  if (error) throw new Error(error.message);
  return data.user;
}

export async function signOut() {
  await db().auth.signOut();
}

export async function currentOwner() {
  const supabase = db();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { user: null, restaurant: null as Restaurant | null };
  const { data: membership } = await supabase
    .from("members")
    .select("restaurant_id, role")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();
  if (!membership) return { user, restaurant: null };
  const { data: restaurant } = await supabase
    .from("restaurants")
    .select("*")
    .eq("id", membership.restaurant_id)
    .maybeSingle();
  return { user, restaurant: (restaurant as Restaurant) ?? null };
}

/* ---------- console: writes (RLS authorises by membership) ---------- */

export async function saveRestaurant(restaurantId: string, patch: Record<string, unknown>) {
  const { error } = await db().from("restaurants").update(patch).eq("id", restaurantId);
  if (error) throw new Error(error.message);
}

export async function saveOffers(restaurantId: string, offers: Offer[]) {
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
  await saveRestaurant(restaurantId, { offers: clean });
  return clean;
}

export async function saveHours(restaurantId: string, hours: DayHours[]) {
  await saveRestaurant(restaurantId, { hours });
}

export async function addItem(restaurantId: string, input: { category_id: string; name: string; name_ml?: string; price?: number | null; description_en?: string }) {
  const name = input.name.trim();
  if (!name) throw new Error("Give the dish a name");
  const supabase = db();
  const { data: last } = await supabase
    .from("menu_items")
    .select("sort")
    .eq("restaurant_id", restaurantId)
    .order("sort", { ascending: false })
    .limit(1)
    .maybeSingle();
  const { data, error } = await supabase
    .from("menu_items")
    .insert({
      restaurant_id: restaurantId,
      category_id: input.category_id,
      name,
      name_ml: input.name_ml?.trim() || null,
      description_en: input.description_en?.trim() || null,
      price: input.price ?? null,
      sort: (last?.sort ?? 0) + 1,
    })
    .select("id")
    .single();
  if (error) throw new Error(error.message);
  return data.id as string;
}

export async function updateItem(id: string, restaurantId: string, patch: Record<string, unknown>) {
  const { error } = await db().from("menu_items").update(patch).eq("id", id).eq("restaurant_id", restaurantId);
  if (error) throw new Error(error.message);
}

export async function deleteItem(id: string, restaurantId: string) {
  const { error } = await db().from("menu_items").delete().eq("id", id).eq("restaurant_id", restaurantId);
  if (error) throw new Error(error.message);
}

export async function addCategory(restaurantId: string, name: string) {
  const clean = name.trim();
  if (!clean) throw new Error("Give the section a name");
  const supabase = db();
  const { data: last } = await supabase
    .from("menu_categories")
    .select("sort")
    .eq("restaurant_id", restaurantId)
    .order("sort", { ascending: false })
    .limit(1)
    .maybeSingle();
  const { error } = await supabase
    .from("menu_categories")
    .insert({ restaurant_id: restaurantId, name: clean, sort: (last?.sort ?? 0) + 1 });
  if (error) throw new Error(error.message);
}

export async function listBookings(restaurantId: string) {
  const { data, error } = await db()
    .from("bookings")
    .select("*")
    .eq("restaurant_id", restaurantId)
    .order("created_at", { ascending: false })
    .limit(80);
  if (error) throw new Error(error.message);
  return (data ?? []) as Booking[];
}

export async function setBookingStatus(id: string, restaurantId: string, status: Booking["status"]) {
  const { error } = await db().from("bookings").update({ status }).eq("id", id).eq("restaurant_id", restaurantId);
  if (error) throw new Error(error.message);
}

export async function createBooking(slug: string, input: {
  name: string; phone: string; party_size: number; booking_date: string; booking_time: string; notes?: string;
}) {
  const supabase = db();
  const { data: restaurant, error: findError } = await supabase
    .from("restaurants")
    .select("id")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  if (findError || !restaurant) throw new Error("This restaurant is not taking requests right now");
  const { error } = await supabase.from("bookings").insert({
    id: crypto.randomUUID(),
    restaurant_id: restaurant.id,
    name: input.name,
    phone: input.phone,
    party_size: input.party_size,
    booking_date: input.booking_date,
    booking_time: input.booking_time,
    notes: input.notes?.trim() || null,
  });
  if (error) throw new Error("Could not save the request. Please call instead.");
}

export async function addPhoto(restaurantId: string, url: string, caption?: string) {
  const supabase = db();
  const { data: last } = await supabase
    .from("photos")
    .select("sort")
    .eq("restaurant_id", restaurantId)
    .order("sort", { ascending: false })
    .limit(1)
    .maybeSingle();
  const { error } = await supabase
    .from("photos")
    .insert({ restaurant_id: restaurantId, url, caption: caption?.trim() || null, sort: (last?.sort ?? 0) + 1 });
  if (error) throw new Error(error.message);
}

export async function deletePhoto(restaurantId: string, id: string) {
  const supabase = db();
  const { data: row } = await supabase.from("photos").select("url").eq("id", id).maybeSingle();
  const { error } = await supabase.from("photos").delete().eq("id", id).eq("restaurant_id", restaurantId);
  if (error) throw new Error(error.message);
  if (row?.url?.includes("/storage/v1/object/public/photos/")) {
    const key = row.url.split("/storage/v1/object/public/photos/")[1];
    if (key) await supabase.storage.from("photos").remove([key]);
  }
}
