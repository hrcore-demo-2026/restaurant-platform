"use client";
import { useEffect, useState } from "react";
import BookingsLive from "@/components/BookingsLive";
import { listBookings } from "@/lib/db";
import { useOwner } from "@/lib/useOwner";
import type { Booking } from "@/lib/types";

export default function BookingsPage() {
  const { loading, restaurant } = useOwner();
  const [rows, setRows] = useState<Booking[] | null>(null);

  useEffect(() => {
    if (!restaurant) return;
    let alive = true;
    listBookings(restaurant.id)
      .then((b) => alive && setRows(b))
      .catch(() => alive && setRows([]));
    return () => {
      alive = false;
    };
  }, [restaurant]);

  if (loading) return <main className="admin-main"><div className="card"><p className="sub">Loading…</p></div></main>;
  if (!restaurant) return <main className="admin-main"><div className="card">No restaurant linked.</div></main>;
  if (rows === null) return <main className="admin-main"><div className="card"><p className="sub">Loading bookings…</p></div></main>;

  return (
    <main className="admin-main">
      <BookingsLive restaurantId={restaurant.id} initial={rows} whatsapp={restaurant.whatsapp} isDemo={restaurant.is_demo} />
    </main>
  );
}
