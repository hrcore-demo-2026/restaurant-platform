import { NextResponse } from "next/server";
import { createSupabaseAnonClient } from "@/lib/supabase/server";
import { notifyOwner } from "@/lib/notify";

export const runtime = "nodejs";

type Body = {
  slug?: string;
  name?: string;
  phone?: string;
  party_size?: number;
  booking_date?: string;
  booking_time?: string;
  notes?: string;
};

export async function POST(request: Request) {
  let body: Body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }

  const name = (body.name ?? "").trim();
  const phone = (body.phone ?? "").trim();
  const slug = (body.slug ?? "").trim();
  const party = Number(body.party_size ?? 0);
  const date = (body.booking_date ?? "").trim();
  const time = (body.booking_time ?? "").trim();
  const notes = (body.notes ?? "").trim().slice(0, 500);

  if (!slug || !name || name.length > 80) return NextResponse.json({ error: "Tell us your name" }, { status: 400 });
  if (!/^[0-9+\s-]{7,15}$/.test(phone)) return NextResponse.json({ error: "That phone number does not look right" }, { status: 400 });
  if (!Number.isInteger(party) || party < 1 || party > 60) return NextResponse.json({ error: "How many people?" }, { status: 400 });
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return NextResponse.json({ error: "Pick a day" }, { status: 400 });
  if (!time) return NextResponse.json({ error: "Pick a time" }, { status: 400 });

  const supabase = createSupabaseAnonClient();
  const { data: restaurant, error: findError } = await supabase
    .from("restaurants")
    .select("id, name, phone, whatsapp, is_demo")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();

  if (findError || !restaurant) return NextResponse.json({ error: "Restaurant not found" }, { status: 404 });

  // The id is made here: asking PostgREST to return the row would need a SELECT
  // policy that anonymous guests must not have.
  const bookingId = crypto.randomUUID();
  const { error } = await supabase.from("bookings").insert({
    id: bookingId,
    restaurant_id: restaurant.id,
    name,
    phone,
    party_size: party,
    booking_date: date,
    booking_time: time,
    notes: notes || null,
  });

  if (error) {
    console.error("booking insert failed", error.message);
    return NextResponse.json({ error: "Could not save the request. Please call instead." }, { status: 500 });
  }

  // A sample page must never message a real hotel, so demo tenants never notify.
  if (restaurant.is_demo) {
    return NextResponse.json({ ok: true, id: bookingId, demo: true });
  }

  // Best effort, never blocks the guest.
  await notifyOwner({
    restaurantName: restaurant.name,
    bookingId,
    name,
    phone,
    party,
    date,
    time,
    notes,
  }).catch((e) => console.error("notify failed", e?.message ?? e));

  return NextResponse.json({ ok: true, id: bookingId });
}
