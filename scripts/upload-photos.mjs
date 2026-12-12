import { createClient } from "@supabase/supabase-js";
import { readFile } from "node:fs/promises";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
const db = createClient(url, key, { auth: { persistSession: false } });

// Web-sized JPEGs (max 1600px, ~220-360 KB) made from the originals.
const files = [
  ["/tmp/aaramam-hero.jpg", "Banana-leaf lunch", "aaramam-hero.jpg"],
  ["/tmp/aaramam-interior.jpg", "Inside the dining room", "aaramam-interior.jpg"],
  ["/tmp/aaramam-puttu.jpg", "Puttu and kadala curry", "aaramam-puttu.jpg"],
  ["/tmp/aaramam-fishfry.jpg", "Nadan fish fry", "aaramam-fishfry.jpg"],
  ["/tmp/aaramam-chaya.jpg", "Chaya and vada", "aaramam-chaya.jpg"],
  ["/tmp/aaramam-exterior.jpg", "On the main road, by the bus stand", "aaramam-exterior.jpg"],
];

const { data: r, error: rErr } = await db.from("restaurants").select("id").eq("slug", "aaramam").single();
if (rErr) throw rErr;

const { data: old } = await db.storage.from("photos").list(r.id);
if (old?.length) await db.storage.from("photos").remove(old.map((o) => `${r.id}/${o.name}`));
await db.from("photos").delete().eq("restaurant_id", r.id);

let sort = 0;
let heroUrl = null;
for (const [path, caption, name] of files) {
  const bytes = await readFile(path);
  const key2 = `${r.id}/${name}`;
  const { error } = await db.storage.from("photos").upload(key2, bytes, { contentType: "image/jpeg", upsert: true });
  if (error) throw error;
  const { data } = db.storage.from("photos").getPublicUrl(key2);
  if (!heroUrl) heroUrl = data.publicUrl;
  const { error: insErr } = await db.from("photos").insert({ restaurant_id: r.id, url: data.publicUrl, caption, sort: sort++ });
  if (insErr) throw insErr;
  console.log("uploaded", name, Math.round(bytes.length / 1024) + "KB");
}

await db.from("restaurants").update({ hero_url: heroUrl }).eq("id", r.id);
console.log("hero:", heroUrl);
