"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { setBookingStatus } from "@/app/admin/actions";
import { prettyDate, type Booking } from "@/lib/types";

function beep() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sine";
    o.frequency.value = 880;
    g.gain.value = 0.08;
    o.connect(g).connect(ctx.destination);
    o.start();
    o.frequency.setValueAtTime(1180, ctx.currentTime + 0.12);
    o.stop(ctx.currentTime + 0.26);
  } catch {
    /* audio is a nicety */
  }
}

export default function BookingsLive({ restaurantId, initial, whatsapp, isDemo = false }: { restaurantId: string; initial: Booking[]; whatsapp: string | null; isDemo?: boolean }) {
  const [rows, setRows] = useState<Booking[]>(initial);
  const [flash, setFlash] = useState<string | null>(null);
  const [perm, setPerm] = useState<NotificationPermission | "unsupported">("unsupported");
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const mounted = useRef(false);

  useEffect(() => {
    setPerm(typeof Notification !== "undefined" ? Notification.permission : "unsupported");
    mounted.current = true;
    const channel = supabase
      .channel(`bookings-${restaurantId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "bookings", filter: `restaurant_id=eq.${restaurantId}` },
        (payload) => {
          const row = payload.new as Booking;
          setRows((prev) => [row, ...prev.filter((r) => r.id !== row.id)]);
          setFlash(`${row.name} · ${row.party_size} people · ${row.booking_time}`);
          beep();
          if (typeof Notification !== "undefined" && Notification.permission === "granted") {
            new Notification("New table request", { body: `${row.name} · ${row.party_size} people · ${prettyDate(row.booking_date)} ${row.booking_time}` });
          }
          setTimeout(() => setFlash(null), 9000);
        }
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [restaurantId, supabase]);

  async function askNotify() {
    if (typeof Notification === "undefined") return;
    const res = await Notification.requestPermission();
    setPerm(res);
  }

  async function change(id: string, status: Booking["status"]) {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    await setBookingStatus(id, status);
  }

  const newCount = rows.filter((r) => r.status === "new").length;

  return (
    <div style={{ display: "grid", gap: 14 }}>
      {flash ? <div className="new-banner"><span>New booking: {flash}</span><span aria-hidden>🔔</span></div> : null}

      <div className="stat-row">
        <div className="stat"><b>{newCount}</b><span>New</span></div>
        <div className="stat"><b>{rows.filter((r) => r.status === "confirmed").length}</b><span>Confirmed</span></div>
        <div className="stat"><b>{rows.length}</b><span>All</span></div>
      </div>

      {perm !== "granted" && perm !== "unsupported" ? (
        <button className="mini solid" type="button" onClick={askNotify}>Turn on phone notifications</button>
      ) : null}

      <div className="card">
        <h2>Table requests</h2>
        <p className="sub">
          {isDemo
            ? "Demo only. These requests come from a sample page and were never sent to any hotel."
            : "They arrive here the moment a guest sends one."}
        </p>
        {rows.length === 0 ? <p className="sub" style={{ marginTop: 12 }}>Nothing yet.</p> : null}
        {rows.map((b) => {
          const digits = b.phone.replace(/[^0-9]/g, "");
          const reply = encodeURIComponent(`Hello ${b.name}, your table for ${b.party_size} on ${b.booking_date} (${b.booking_time}) is confirmed. - thanks for booking with us.`);
          const forward = encodeURIComponent(`New table request: ${b.name}, ${b.phone}, ${b.party_size} people, ${b.booking_date} ${b.booking_time}${b.notes ? `, note: ${b.notes}` : ""}`);
          return (
            <div className="booking-row" key={b.id}>
              <div className="head">
                <span className="who">
                  {b.name}
                  {isDemo ? <span className="demo-chip">Demo</span> : null}
                </span>
                <span className={`tag ${b.status}`}>{b.status}</span>
              </div>
              <div className="meta">{b.party_size} people · {prettyDate(b.booking_date)} · {b.booking_time}</div>
              <div className="meta"><a href={`tel:${digits}`}>{b.phone}</a></div>
              {b.notes ? <div className="meta">“{b.notes}”</div> : null}
              <div className="row-actions">
                {b.status !== "confirmed" ? <button className="mini solid" type="button" onClick={() => change(b.id, "confirmed")}>Confirm</button> : null}
                {b.status !== "done" ? <button className="mini" type="button" onClick={() => change(b.id, "done")}>Done</button> : null}
                {b.status !== "cancelled" ? <button className="mini danger" type="button" onClick={() => change(b.id, "cancelled")}>Cancel</button> : null}
                <a className="mini" href={`https://wa.me/${digits}?text=${reply}`} target="_blank" rel="noreferrer">WhatsApp guest</a>
                {whatsapp ? (
                  <a className="mini" href={`https://wa.me/${whatsapp.replace(/[^0-9]/g, "")}?text=${forward}`} target="_blank" rel="noreferrer">Send to my WhatsApp</a>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
