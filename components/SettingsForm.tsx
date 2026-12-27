"use client";
import { useState } from "react";
import { saveRestaurant } from "@/lib/actions";
import type { Restaurant } from "@/lib/types";

const ACCENTS = ["#0e5c4a", "#8a2f1d", "#1f3d7a", "#5b2f6b", "#7a4a12", "#111111"];

export default function SettingsForm({ restaurant }: { restaurant: Restaurant }) {
  const [form, setForm] = useState({
    name: restaurant.name,
    tagline: restaurant.tagline ?? "",
    area: restaurant.area ?? "",
    address: restaurant.address ?? "",
    phone: restaurant.phone ?? "",
    whatsapp: restaurant.whatsapp ?? "",
    map_url: restaurant.map_url ?? "",
    accent: restaurant.accent,
    published: restaurant.published,
  });
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");

  function set<K extends keyof typeof form>(k: K, v: (typeof form)[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await saveRestaurant({
        name: form.name.trim(),
        // Empty means "remove it": send an empty string so the field actually clears.
        tagline: form.tagline.trim(),
        area: form.area.trim(),
        address: form.address.trim(),
        phone: form.phone.trim(),
        whatsapp: form.whatsapp.trim(),
        map_url: form.map_url.trim(),
        accent: form.accent,
        published: form.published,
      });
      setToast("Saved");
      setTimeout(() => setToast(""), 2600);
    } catch (err) {
      setToast(err instanceof Error ? err.message : "Could not save");
      setTimeout(() => setToast(""), 3200);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="stack" onSubmit={submit}>
      {toast ? <div className="toast">{toast}</div> : null}

      <section className="card">
        <div className="card-head">
          <div>
            <h2>The restaurant</h2>
            <p className="sub">What guests see at the top of the site and in the footer.</p>
          </div>
        </div>
        <div className="field">
          <label htmlFor="s-name">Name</label>
          <input id="s-name" className="input" value={form.name} onChange={(e) => set("name", e.target.value)} required />
        </div>
        <div className="field">
          <label htmlFor="s-tagline">One line about the place</label>
          <input id="s-tagline" className="input" value={form.tagline} onChange={(e) => set("tagline", e.target.value)} placeholder="Full meals at lunch, short eats through the day" />
        </div>
        <div className="row-2">
          <div className="field">
            <label htmlFor="s-area">Area</label>
            <input id="s-area" className="input" value={form.area} onChange={(e) => set("area", e.target.value)} placeholder="Attingal" />
          </div>
          <div className="field">
            <label htmlFor="s-phone">Phone</label>
            <input id="s-phone" className="input" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+91 90000 00000" inputMode="tel" />
          </div>
        </div>
        <div className="field">
          <label htmlFor="s-address">Address</label>
          <input id="s-address" className="input" value={form.address} onChange={(e) => set("address", e.target.value)} placeholder="Main Road, near the bus stand" />
        </div>
        <div className="field">
          <label htmlFor="s-wa">WhatsApp number</label>
          <input id="s-wa" className="input" value={form.whatsapp} onChange={(e) => set("whatsapp", e.target.value)} placeholder="Same as phone, if you use WhatsApp" inputMode="tel" />
        </div>
        <div className="field">
          <label htmlFor="s-map">Map link</label>
          <input id="s-map" className="input" value={form.map_url} onChange={(e) => set("map_url", e.target.value)} placeholder="Paste a Google Maps link, or leave empty" />
        </div>
      </section>

      <section className="card">
        <div className="card-head">
          <div>
            <h2>Look</h2>
            <p className="sub">The colour of buttons and highlights on the site.</p>
          </div>
        </div>
        <div className="swatches" role="group" aria-label="Accent colour">
          {ACCENTS.map((c) => (
            <button
              key={c}
              type="button"
              className={`swatch${form.accent === c ? " on" : ""}`}
              style={{ background: c }}
              aria-label={`Use ${c}`}
              aria-pressed={form.accent === c}
              onClick={() => set("accent", c)}
            />
          ))}
        </div>
      </section>

      <section className="card">
        <div className="card-head">
          <div>
            <h2>Visibility</h2>
            <p className="sub">Unpublish while the site is still being prepared.</p>
          </div>
        </div>
        <label className="switch big">
          <input type="checkbox" checked={form.published} onChange={(e) => set("published", e.target.checked)} />
          <span>{form.published ? "Published" : "Hidden"}</span>
        </label>
      </section>

      <button className="btn" type="submit" disabled={busy}>
        {busy ? "Saving…" : "Save changes"}
      </button>
    </form>
  );
}
