"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { listBookings } from "@/lib/db";
import { useOwner } from "@/lib/useOwner";
import { prettyDate, type Booking } from "@/lib/types";

function istParts() {
  const now = new Date();
  const fmt = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "numeric",
    hour12: false,
  });
  const parts = Object.fromEntries(fmt.formatToParts(now).map((p) => [p.type, p.value]));
  const iso = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
  const hour = Number(parts.hour ?? "9");
  return {
    today: iso,
    pretty: `${parts.weekday} ${parts.day} ${parts.month}`,
    greeting: hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening",
  };
}

export default function AdminHome() {
  const { loading, restaurant } = useOwner();
  const [bookings, setBookings] = useState<Booking[] | null>(null);

  useEffect(() => {
    if (!restaurant) return;
    let alive = true;
    listBookings(restaurant.id)
      .then((rows) => alive && setBookings(rows))
      .catch(() => alive && setBookings([]));
    return () => {
      alive = false;
    };
  }, [restaurant]);

  if (loading) return <main className="admin-main"><div className="card"><p className="sub">Loading…</p></div></main>;
  if (!restaurant) {
    return (
      <main className="admin-main">
        <div className="card">
          <h2>No restaurant linked</h2>
          <p className="sub">This account is not attached to a restaurant yet. Ask for the owner account to be linked.</p>
        </div>
      </main>
    );
  }

  const rows = bookings ?? [];
  const { today, pretty, greeting } = istParts();
  const weekEnd = new Date(`${today}T12:00:00`);
  weekEnd.setDate(weekEnd.getDate() + 7);
  const weekIso = weekEnd.toISOString().slice(0, 10);

  const fresh = rows.filter((b) => b.status === "new");
  const todays = rows.filter((b) => b.booking_date === today && b.status !== "cancelled");
  const week = rows.filter((b) => b.booking_date >= today && b.booking_date <= weekIso && b.status !== "cancelled");
  const guests = week.reduce((sum, b) => sum + b.party_size, 0);
  const offers = Array.isArray(restaurant.offers) ? restaurant.offers.filter((o) => o.active) : [];

  return (
    <main className="admin-main">
      <div className="dash-head">
        <div>
          <div className="kicker">{pretty}</div>
          <h2 className="dash-title">{greeting}</h2>
        </div>
        <Link className="mini solid" href={`/${restaurant.slug}/`} target="_blank">
          View public site
        </Link>
      </div>

      <div className="stat-grid">
        <Link className="stat stat-link" href="/admin/bookings/">
          <b>{bookings === null ? "…" : fresh.length}</b>
          <span>New requests</span>
        </Link>
        <div className="stat">
          <b>{bookings === null ? "…" : todays.length}</b>
          <span>Tables today</span>
        </div>
        <div className="stat">
          <b>{bookings === null ? "…" : week.length}</b>
          <span>Next 7 days</span>
        </div>
        <div className="stat">
          <b>{bookings === null ? "…" : guests}</b>
          <span>Guests booked</span>
        </div>
      </div>

      <section className="card">
        <div className="card-head">
          <h2>Latest requests</h2>
          <Link className="mini" href="/admin/bookings/">
            Open bookings
          </Link>
        </div>
        {bookings === null ? (
          <p className="sub">Loading…</p>
        ) : rows.length === 0 ? (
          <p className="sub">No requests yet. When a guest sends one from the website it lands here.</p>
        ) : (
          <ul className="mini-list">
            {rows.slice(0, 4).map((b) => (
              <li key={b.id}>
                <div>
                  <strong>{b.name}</strong>
                  <span className="sub">
                    {b.party_size} people · {prettyDate(b.booking_date)} · {b.booking_time}
                  </span>
                </div>
                <span className={`tag ${b.status}`}>{b.status}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card">
        <div className="card-head">
          <h2>Manage the site</h2>
        </div>
        <div className="quick-grid">
          <Link href="/admin/menu/" className="quick">
            <strong>Menu</strong>
            <span>Dishes and prices</span>
          </Link>
          <Link href="/admin/hours/" className="quick">
            <strong>Hours</strong>
            <span>Open and closed days</span>
          </Link>
          <Link href="/admin/photos/" className="quick">
            <strong>Photos</strong>
            <span>Upload and remove</span>
          </Link>
          <Link href="/admin/offers/" className="quick">
            <strong>Offers</strong>
            <span>{offers.length > 0 ? `${offers.length} live` : "Nothing live"}</span>
          </Link>
          <Link href="/admin/settings/" className="quick">
            <strong>Settings</strong>
            <span>Name, phone, colours</span>
          </Link>
        </div>
      </section>

      <section className="card">
        <div className="card-head">
          <h2>At a glance</h2>
        </div>
        <ul className="mini-list">
          <li>
            <div>
              <strong>Phone on the site</strong>
              <span className="sub">{restaurant.phone ?? "not set yet"}</span>
            </div>
            <Link className="mini" href="/admin/settings/">
              Change
            </Link>
          </li>
          <li>
            <div>
              <strong>Site status</strong>
              <span className="sub">{restaurant.published ? "Published and reachable" : "Hidden from the public"}</span>
            </div>
            <Link className="mini" href="/admin/settings/">
              Change
            </Link>
          </li>
          <li>
            <div>
              <strong>Offers live</strong>
              <span className="sub">{offers.length > 0 ? offers.map((o) => o.title).join(", ") : "None right now"}</span>
            </div>
            <Link className="mini" href="/admin/offers/">
              Edit
            </Link>
          </li>
        </ul>
      </section>
    </main>
  );
}
