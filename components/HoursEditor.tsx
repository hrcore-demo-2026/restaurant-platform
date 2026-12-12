"use client";
import { useState } from "react";
import { saveRestaurant } from "@/app/admin/actions";
import { DAYS, type DayHours, type Restaurant } from "@/lib/types";

export default function HoursEditor({ restaurant }: { restaurant: Restaurant }) {
  const initial: DayHours[] = DAYS.map((day) => {
    const found = (restaurant.hours ?? []).find((h) => h.day === day);
    return found ?? { day, open: "07:00", close: "22:00", closed: false };
  });
  const [hours, setHours] = useState<DayHours[]>(initial);
  const [details, setDetails] = useState({
    tagline: restaurant.tagline ?? "",
    area: restaurant.area ?? "",
    address: restaurant.address ?? "",
    phone: restaurant.phone ?? "",
    whatsapp: restaurant.whatsapp ?? "",
    map_url: restaurant.map_url ?? "",
    accent: restaurant.accent ?? "#0e5c4a",
  });
  const [toast, setToast] = useState("");
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true);
    try {
      await saveRestaurant({ ...details, hours });
      setToast("Saved. The site is updated.");
    } catch (e) {
      setToast(e instanceof Error ? e.message : "Could not save");
    } finally {
      setBusy(false);
      setTimeout(() => setToast(""), 2600);
    }
  }

  return (
    <div style={{ display: "grid", gap: 16 }}>
      {toast ? <div className="toast">{toast}</div> : null}

      <div className="card">
        <h2>Opening hours</h2>
        <p className="sub">Tap a day to close it. The site shows the same hours.</p>
        <div style={{ display: "grid", gap: 8, marginTop: 14 }}>
          {hours.map((h, idx) => (
            <div key={h.day} style={{ display: "grid", gridTemplateColumns: "1fr auto auto auto", gap: 8, alignItems: "center" }}>
              <strong style={{ fontSize: 14 }}>{h.day.slice(0, 3)}</strong>
              <input
                className="input"
                type="time"
                value={h.open}
                disabled={h.closed}
                aria-label={`${h.day} opens`}
                onChange={(e) => setHours((prev) => prev.map((p, i) => (i === idx ? { ...p, open: e.target.value } : p)))}
              />
              <input
                className="input"
                type="time"
                value={h.close}
                disabled={h.closed}
                aria-label={`${h.day} closes`}
                onChange={(e) => setHours((prev) => prev.map((p, i) => (i === idx ? { ...p, close: e.target.value } : p)))}
              />
              <button
                type="button"
                className={`mini${h.closed ? " solid" : ""}`}
                aria-pressed={h.closed}
                onClick={() => setHours((prev) => prev.map((p, i) => (i === idx ? { ...p, closed: !p.closed } : p)))}
              >
                {h.closed ? "Closed" : "Open"}
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h2>The details</h2>
        <p className="sub">What shows at the top of the site and on the buttons.</p>
        <div style={{ display: "grid", gap: 12, marginTop: 12 }}>
          <div className="field"><label htmlFor="d-tagline">One line about the place</label><input className="input" id="d-tagline" value={details.tagline} onChange={(e) => setDetails({ ...details, tagline: e.target.value })} /></div>
          <div className="field"><label htmlFor="d-area">Area</label><input className="input" id="d-area" value={details.area} onChange={(e) => setDetails({ ...details, area: e.target.value })} /></div>
          <div className="field"><label htmlFor="d-address">Address</label><input className="input" id="d-address" value={details.address} onChange={(e) => setDetails({ ...details, address: e.target.value })} /></div>
          <div className="row-2">
            <div className="field"><label htmlFor="d-phone">Phone</label><input className="input" id="d-phone" value={details.phone} onChange={(e) => setDetails({ ...details, phone: e.target.value })} /></div>
            <div className="field"><label htmlFor="d-wa">WhatsApp</label><input className="input" id="d-wa" value={details.whatsapp} onChange={(e) => setDetails({ ...details, whatsapp: e.target.value })} /></div>
          </div>
          <div className="field"><label htmlFor="d-map">Map link</label><input className="input" id="d-map" value={details.map_url} onChange={(e) => setDetails({ ...details, map_url: e.target.value })} /></div>
          <div className="field">
            <label htmlFor="d-accent">Brand colour</label>
            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <input id="d-accent" type="color" value={details.accent} onChange={(e) => setDetails({ ...details, accent: e.target.value })} style={{ width: 54, height: 40, border: "1px solid var(--line)", borderRadius: 10, background: "#fff" }} />
              <span style={{ fontSize: 13, color: "var(--ink-faint)" }}>{details.accent}</span>
            </div>
          </div>
        </div>
      </div>

      <button className="btn block" type="button" onClick={save} disabled={busy}>{busy ? "Saving..." : "Save changes"}</button>
    </div>
  );
}
