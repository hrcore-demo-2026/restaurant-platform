/**
 * Seeds the Aaramam demo restaurant. Facts (name, area, phone, address) come from the
 * restaurant's own listing; menu lines are clearly labelled examples in the UI until the
 * owner sends the real menu.
 *
 * Run: npm run seed
 */
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}
const db = createClient(url, key, { auth: { persistSession: false } });

const HERO = process.env.SEED_HERO_URL || null;
const PHOTO_URLS = (process.env.SEED_PHOTO_URLS || "").split(",").map((s) => s.trim()).filter(Boolean);

const restaurant = {
  slug: "aaramam",
  name: "Hotel Aaramam",
  tagline: "Full meals at lunch, short eats through the day, beside the Attingal bus stand.",
  area: "Attingal",
  address: "Main Road, near the bus stand, Attingal 695101",
  phone: "+91 94473 32505",
  whatsapp: "+91 94473 32505",
  map_url: "https://www.google.com/maps/search/?api=1&query=Hotel%20Aaramam%20Attingal%20Kerala",
  accent: "#0e5c4a",
  hero_url: HERO,
  is_demo: true,
  published: true,
  hours: [
    { day: "Monday", open: "07:00", close: "21:30", closed: false },
    { day: "Tuesday", open: "07:00", close: "21:30", closed: false },
    { day: "Wednesday", open: "07:00", close: "21:30", closed: false },
    { day: "Thursday", open: "07:00", close: "21:30", closed: false },
    { day: "Friday", open: "07:00", close: "21:30", closed: false },
    { day: "Saturday", open: "07:00", close: "22:00", closed: false },
    { day: "Sunday", open: "07:00", close: "21:00", closed: false },
  ],
};

const menu = [
  {
    name: "Breakfast",
    name_ml: "പ്രാതൽ",
    items: [
      { name: "Idli", name_ml: "ഇഡ്ഡലി", price: 20, is_veg: true, en: "Two steamed rice cakes with sambar and chutney", ml: "സാമ്പാറും ചട്നിയും ഒപ്പം രണ്ട് ഇഡ്ഡലി" },
      { name: "Dosa", name_ml: "ദോശ", price: 35, is_veg: true, en: "Crisp rice pancake with sambar and chutney", ml: "സാമ്പാറും ചട്നിയും ഒപ്പം ദോശ" },
      { name: "Puttu", name_ml: "പുട്ട്", price: 40, is_veg: true, en: "Steamed rice puttu with kadala curry", ml: "കടലക്കറിയും ഒപ്പം പുട്ട്" },
      { name: "Appam", name_ml: "അപ്പം", price: 30, is_veg: true, en: "Lace-edged appam with coconut milk", ml: "തേങ്ങാപ്പാലും ഒപ്പം അപ്പം" },
      { name: "Pazham pori", name_ml: "പഴം പൊരി", price: 15, is_veg: true, en: "Banana fritter, fried to order", ml: "ഓർഡർ ചെയ്ത് പൊരിച്ച എത്തപ്പഴം" },
    ],
  },
  {
    name: "Meals",
    name_ml: "ഊണ്",
    items: [
      { name: "Full meals", name_ml: "ഫുൾ മീൽസ്", price: 120, is_veg: true, en: "Rice, sambar, rasam, thoran, pickle, pappad", ml: "ചോറ്, സാമ്പാർ, രസം, തോരൻ, അച്ചാർ, പപ്പടം" },
      { name: "Fish curry meals", name_ml: "മീൻ കറി ഊണ്", price: 180, is_veg: false, en: "Meals with today's fish curry", ml: "ഇന്നത്തെ മീൻ കറിയോട് കൂടിയ ഊണ്" },
      { name: "Chicken curry meals", name_ml: "ചിക്കൻ കറി ഊണ്", price: 190, is_veg: false, en: "Meals with nadan chicken curry", ml: "നാടൻ ചിക്കൻ കറിയോട് കൂടിയ ഊണ്" },
      { name: "Kanji and payar", name_ml: "കഞ്ഞിയും പയറും", price: 70, is_veg: true, en: "Rice gruel with green gram, pickle and pappad", ml: "പയറും അച്ചാറും പപ്പടവും ഒപ്പം കഞ്ഞി" },
    ],
  },
  {
    name: "Short eats",
    name_ml: "ചെറുകടി",
    items: [
      { name: "Parippu vada", name_ml: "പരിപ്പ് വട", price: 12, is_veg: true, en: "Lentil vada, fried in the evening", ml: "വൈകുന്നേരം പൊരിച്ച പരിപ്പ് വട" },
      { name: "Uzhunnu vada", name_ml: "ഉഴുന്ന് വട", price: 12, is_veg: true, en: "Urad dal vada with chutney", ml: "ചട്നിയും ഒപ്പം ഉഴുന്ന് വട" },
      { name: "Egg puffs", name_ml: "എഗ്ഗ് പഫ്സ്", price: 30, is_veg: false, en: "Bakery puff with a boiled egg", ml: "മുട്ടയും ഉള്ള ബേക്കറി പഫ്സ്" },
      { name: "Fish fry", name_ml: "മീൻ ഫ്രൈ", price: 90, is_veg: false, en: "Nadan masala fish fry, one piece", ml: "നാടൻ മസാല മീൻ ഫ്രൈ, ഒരു കഷണം" },
    ],
  },
  {
    name: "Drinks",
    name_ml: "പാനീയങ്ങൾ",
    items: [
      { name: "Chaya", name_ml: "ചായ", price: 12, is_veg: true, en: "Kerala milk tea, strong", ml: "കട്ടൻ കൂടിയ പാല് ചായ" },
      { name: "Coffee", name_ml: "കാപ്പി", price: 15, is_veg: true, en: "Filter coffee with milk", ml: "പാലും ചേർത്ത ഫിൽട്ടർ കാപ്പി" },
      { name: "Lime juice", name_ml: "നാരങ്ങ വെള്ളം", price: 25, is_veg: true, en: "Fresh lime, salt or sweet", ml: "ഉപ്പോ പഞ്ചാരയോ ചേർത്ത നാരങ്ങ വെള്ളം" },
    ],
  },
];

const { data: existing } = await db.from("restaurants").select("id").eq("slug", restaurant.slug).maybeSingle();
let id = existing?.id;
if (id) {
  const { error } = await db.from("restaurants").update(restaurant).eq("id", id);
  if (error) throw error;
  console.log("restaurant updated", restaurant.slug);
  await db.from("menu_items").delete().eq("restaurant_id", id);
  await db.from("menu_categories").delete().eq("restaurant_id", id);
} else {
  const { data, error } = await db.from("restaurants").insert(restaurant).select("id").single();
  if (error) throw error;
  id = data.id;
  console.log("restaurant created", restaurant.slug);
}

let catSort = 0;
let itemSort = 0;
for (const cat of menu) {
  const { data: catRow, error: catError } = await db
    .from("menu_categories")
    .insert({ restaurant_id: id, name: cat.name, name_ml: cat.name_ml, sort: catSort++ })
    .select("id")
    .single();
  if (catError) throw catError;
  const rows = cat.items.map((i) => ({
    restaurant_id: id,
    category_id: catRow.id,
    name: i.name,
    name_ml: i.name_ml,
    price: i.price,
    is_veg: i.is_veg,
    description_en: i.en,
    description_ml: i.ml,
    sort: itemSort++,
  }));
  const { error } = await db.from("menu_items").insert(rows);
  if (error) throw error;
}

if (PHOTO_URLS.length) {
  await db.from("photos").delete().eq("restaurant_id", id);
  const { error } = await db.from("photos").insert(
    PHOTO_URLS.map((u, i) => ({ restaurant_id: id, url: u, caption: null, sort: i }))
  );
  if (error) throw error;
}

console.log(`seeded ${menu.reduce((n, c) => n + c.items.length, 0)} dishes, ${PHOTO_URLS.length} photos`);
