"use server";
import { revalidatePath } from "next/cache";
import { getOwnerContext } from "@/lib/admin";
import type { DayHours, Offer } from "@/lib/types";

async function ctx() {
  const { restaurant, supabase, user } = await getOwnerContext();
  if (!user) throw new Error("Not signed in");
  if (!restaurant) throw new Error("No restaurant linked to this account");
  return { restaurant, supabase };
}

function paths(slug: string) {
  revalidatePath("/admin");
  revalidatePath("/admin/menu");
  revalidatePath("/admin/hours");
  revalidatePath("/admin/photos");
  revalidatePath(`/${slug}`);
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
  const { restaurant, supabase } = await ctx();
  const { id, ...fields } = input;
  const patch: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(fields)) if (v !== undefined) patch[k] = v;
  const { error } = await supabase.from("menu_items").update(patch).eq("id", id).eq("restaurant_id", restaurant.id);
  if (error) throw new Error(error.message);
  paths(restaurant.slug);
  return { ok: true };
}

export async function addItem(input: { category_id: string; name: string; price?: number | null; name_ml?: string }) {
  const { restaurant, supabase } = await ctx();
  const name = input.name.trim();
  if (!name) throw new Error("Give the dish a name");
  const { data: last } = await supabase
    .from("menu_items")
    .select("sort")
    .eq("restaurant_id", restaurant.id)
    .order("sort", { ascending: false })
    .limit(1)
    .maybeSingle();
  const { data, error } = await supabase
    .from("menu_items")
    .insert({
      restaurant_id: restaurant.id,
      category_id: input.category_id,
      name,
      name_ml: input.name_ml?.trim() || null,
      price: input.price ?? null,
      sort: (last?.sort ?? 0) + 1,
    })
    .select("id")
    .single();
  if (error) throw new Error(error.message);
  paths(restaurant.slug);
  return { ok: true, id: data.id };
}

export async function deleteItem(id: string) {
  const { restaurant, supabase } = await ctx();
  const { error } = await supabase.from("menu_items").delete().eq("id", id).eq("restaurant_id", restaurant.id);
  if (error) throw new Error(error.message);
  paths(restaurant.slug);
  return { ok: true };
}

export async function addCategory(name: string) {
  const { restaurant, supabase } = await ctx();
  const clean = name.trim();
  if (!clean) throw new Error("Give the section a name");
  const { data: last } = await supabase
    .from("menu_categories")
    .select("sort")
    .eq("restaurant_id", restaurant.id)
    .order("sort", { ascending: false })
    .limit(1)
    .maybeSingle();
  const { error } = await supabase.from("menu_categories").insert({
    restaurant_id: restaurant.id,
    name: clean,
    sort: (last?.sort ?? 0) + 1,
  });
  if (error) throw new Error(error.message);
  paths(restaurant.slug);
  return { ok: true };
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
  const { restaurant, supabase } = await ctx();
  const patch: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(input)) if (v !== undefined) patch[k] = v;
  const { error } = await supabase.from("restaurants").update(patch).eq("id", restaurant.id);
  if (error) throw new Error(error.message);
  paths(restaurant.slug);
  return { ok: true };
}

export async function setBookingStatus(id: string, status: "new" | "confirmed" | "done" | "cancelled") {
  const { restaurant, supabase } = await ctx();
  const { error } = await supabase
    .from("bookings")
    .update({ status })
    .eq("id", id)
    .eq("restaurant_id", restaurant.id);
  if (error) throw new Error(error.message);
  paths(restaurant.slug);
  return { ok: true };
}

export async function addPhoto(url: string, caption?: string) {
  const { restaurant, supabase } = await ctx();
  const { data: last } = await supabase
    .from("photos")
    .select("sort")
    .eq("restaurant_id", restaurant.id)
    .order("sort", { ascending: false })
    .limit(1)
    .maybeSingle();
  const { error } = await supabase.from("photos").insert({
    restaurant_id: restaurant.id,
    url,
    caption: caption?.trim() || null,
    sort: (last?.sort ?? 0) + 1,
  });
  if (error) throw new Error(error.message);
  paths(restaurant.slug);
  return { ok: true };
}

export async function deletePhoto(id: string) {
  const { restaurant, supabase } = await ctx();
  const { data: row } = await supabase.from("photos").select("url").eq("id", id).maybeSingle();
  const { error } = await supabase.from("photos").delete().eq("id", id).eq("restaurant_id", restaurant.id);
  if (error) throw new Error(error.message);
  if (row?.url?.includes("/storage/v1/object/public/photos/")) {
    const key = row.url.split("/storage/v1/object/public/photos/")[1];
    if (key) await supabase.storage.from("photos").remove([key]);
  }
  paths(restaurant.slug);
  return { ok: true };
}

export async function importMenuItems(input: {
  category_id: string;
  items: { name: string; name_ml?: string; price?: number | null; description_en?: string; description_ml?: string }[];
}) {
  const { restaurant, supabase } = await ctx();
  if (!input.items.length) return { ok: true, added: 0 };
  const { data: last } = await supabase
    .from("menu_items")
    .select("sort")
    .eq("restaurant_id", restaurant.id)
    .order("sort", { ascending: false })
    .limit(1)
    .maybeSingle();
  let sort = (last?.sort ?? 0) + 1;
  const rows = input.items.map((i) => ({
    restaurant_id: restaurant.id,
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
  paths(restaurant.slug);
  return { ok: true, added: rows.length };
}

export async function saveOffers(offers: Offer[]) {
  const { restaurant, supabase } = await ctx();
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
  const { error } = await supabase.from("restaurants").update({ offers: clean }).eq("id", restaurant.id);
  if (error) throw new Error(error.message);
  paths(restaurant.slug);
  return { ok: true, offers: clean };
}
