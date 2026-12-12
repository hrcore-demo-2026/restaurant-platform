import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "node:fs";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const pw = readFileSync("/tmp/owner_pw.txt", "utf8").trim();
const db = createClient(url, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, { auth: { persistSession: false } });
const { error: authErr } = await db.auth.signInWithPassword({ email: "aaramam-owner@mail.instinct.com", password: pw });
if (authErr) throw authErr;

const { data: r } = await db.from("restaurants").select("id").eq("slug", "aaramam").single();
const { data: before } = await db.from("menu_items").select("id,name").eq("restaurant_id", r.id).ilike("name", "Test Dish%");
console.log("Test Dish rows before:", before?.length ?? 0);

// add one, then delete it as the signed-in owner (the same path the console uses)
const { data: cat } = await db.from("menu_categories").select("id").eq("restaurant_id", r.id).limit(1).single();
const { data: made, error: insErr } = await db.from("menu_items").insert({ restaurant_id: r.id, category_id: cat.id, name: "Delete Probe", price: 1 }).select("id").single();
console.log("insert error:", insErr?.message ?? null, "id:", made?.id ?? null);

const { error: delErr, count } = await db.from("menu_items").delete({ count: "exact" }).eq("id", made.id).eq("restaurant_id", r.id);
console.log("delete error:", delErr?.message ?? null, "rows deleted:", count);
const { data: after } = await db.from("menu_items").select("id").eq("id", made.id);
console.log("probe still present:", after?.length ?? 0);
