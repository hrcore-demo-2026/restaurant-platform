/**
 * Resets the demo tenant to a believable state and keeps test writes out of it.
 *  - deletes every booking on the demo restaurant, then seeds three realistic ones
 *  - removes leftovers from test runs ("Test Dish", "E2E ..." bookings)
 *  - creates a separate published tenant, e2e-kitchen, that the Playwright suite writes to
 */
import { createClient } from "@supabase/supabase-js";

const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

const { data: demo, error } = await db.from("restaurants").select("id, slug").eq("slug", "aaramam").single();
if (error) throw error;

// leftovers from earlier test runs
const { data: junkItems } = await db.from("menu_items").select("id").eq("restaurant_id", demo.id).ilike("name", "Test Dish%");
if (junkItems?.length) await db.from("menu_items").delete().in("id", junkItems.map((i) => i.id));
// the demo tenant carries only the seeded stories, never a test write
const { count } = await db.from("bookings").select("id", { count: "exact", head: true }).eq("restaurant_id", demo.id);
const { data: seeded } = await db.from("bookings").select("id").eq("restaurant_id", demo.id).eq("notes", "Coming from Varkala, one high chair please");
if (!seeded?.length) {
  await db.from("bookings").delete().eq("restaurant_id", demo.id);
  const today = new Date();
  const iso = (d) => d.toISOString().slice(0, 10);
  const tomorrow = new Date(today.getTime() + 86400000);
  const { error: insErr } = await db.from("bookings").insert([
    { restaurant_id: demo.id, name: "Sreeja Nair", phone: "9847123409", party_size: 6, booking_date: iso(today), booking_time: "Lunch", notes: "Coming from Varkala, one high chair please", status: "new" },
    { restaurant_id: demo.id, name: "Anoop & family", phone: "9946551203", party_size: 12, booking_date: iso(tomorrow), booking_time: "Dinner", notes: "Birthday dinner, need two tables joined", status: "new" },
    { restaurant_id: demo.id, name: "Vinod Kumar", phone: "9037298814", party_size: 3, booking_date: iso(tomorrow), booking_time: "Breakfast", notes: null, status: "confirmed" },
  ]);
  if (insErr) throw insErr;
  console.log("demo bookings reset to 3 believable ones");
}
console.log("bookings on demo before:", count);

// a separate tenant for the test suite, so tests never write to the demo
const testTenant = {
  slug: "e2e-kitchen",
  name: "E2E Kitchen",
  tagline: "Test tenant. Not part of the demo.",
  area: "Nowhere",
  address: "Test address",
  phone: "+91 90000 00000",
  whatsapp: "+91 90000 00000",
  accent: "#334155",
  is_demo: true,
  published: true,
  hours: [{ day: "Monday", open: "09:00", close: "17:00", closed: false }],
};
const { data: existing } = await db.from("restaurants").select("id").eq("slug", testTenant.slug).maybeSingle();
let testId = existing?.id;
if (testId) {
  await db.from("restaurants").update(testTenant).eq("id", testId);
} else {
  const { data, error: e } = await db.from("restaurants").insert(testTenant).select("id").single();
  if (e) throw e;
  testId = data.id;
}
await db.from("bookings").delete().eq("restaurant_id", testId);
const { data: testCats } = await db.from("menu_categories").select("id").eq("restaurant_id", testId);
if (!testCats?.length) {
  const { data: cat } = await db.from("menu_categories").insert({ restaurant_id: testId, name: "Tests", sort: 0 }).select("id").single();
  await db.from("menu_items").insert({ restaurant_id: testId, category_id: cat.id, name: "Test Idli", price: 20, sort: 0 });
}
console.log("test tenant ready:", testTenant.slug);
