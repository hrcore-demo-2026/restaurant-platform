"use client";
import { useState } from "react";
import { saveOffers } from "@/app/admin/actions";
import type { Offer } from "@/lib/types";

function blank(): Offer {
  return { id: crypto.randomUUID(), title: "", detail: "", price: "", until: "", active: true };
}

export default function OffersEditor({ initial }: { initial: Offer[] }) {
  const [offers, setOffers] = useState<Offer[]>(initial.length ? initial : []);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");

  function say(m: string) {
    setToast(m);
    setTimeout(() => setToast(""), 2600);
  }

  function patch(id: string, field: keyof Offer, value: string | boolean) {
    setOffers((prev) => prev.map((o) => (o.id === id ? { ...o, [field]: value } : o)));
  }

  async function save(next: Offer[]) {
    setBusy(true);
    try {
      await saveOffers(next);
      say("Offers saved");
    } catch (e) {
      say(e instanceof Error ? e.message : "Could not save");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="stack">
      {toast ? <div className="toast">{toast}</div> : null}

      <section className="card">
        <div className="card-head">
          <div>
            <h2>Offers</h2>
            <p className="sub">Shown on the website under “This week at the counter”. Turn one off to hide it without deleting it.</p>
          </div>
          <button className="mini solid" type="button" onClick={() => setOffers((p) => [...p, blank()])}>
            Add offer
          </button>
        </div>

        {offers.length === 0 ? <p className="sub" style={{ marginTop: 10 }}>No offers yet. Add today&apos;s special, a lunch plate, a festival thali.</p> : null}

        <div className="stack">
          {offers.map((o, i) => (
            <div className="offer-edit" key={o.id}>
              <div className="offer-edit-top">
                <span className="offer-index">Offer {i + 1}</span>
                <label className="switch">
                  <input type="checkbox" checked={o.active} onChange={(e) => patch(o.id, "active", e.target.checked)} />
                  <span>{o.active ? "Live" : "Hidden"}</span>
                </label>
              </div>
              <div className="field">
                <label htmlFor={`t-${o.id}`}>Title</label>
                <input
                  id={`t-${o.id}`}
                  className="input"
                  value={o.title}
                  placeholder="Lunch plate"
                  onChange={(e) => patch(o.id, "title", e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor={`d-${o.id}`}>What it is</label>
                <input
                  id={`d-${o.id}`}
                  className="input"
                  value={o.detail ?? ""}
                  placeholder="Rice, sambar, two curries, pickle, pappadam"
                  onChange={(e) => patch(o.id, "detail", e.target.value)}
                />
              </div>
              <div className="row-2">
                <div className="field">
                  <label htmlFor={`p-${o.id}`}>Price shown</label>
                  <input
                    id={`p-${o.id}`}
                    className="input"
                    value={o.price ?? ""}
                    placeholder="₹90"
                    onChange={(e) => patch(o.id, "price", e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor={`u-${o.id}`}>Runs until</label>
                  <input
                    id={`u-${o.id}`}
                    className="input"
                    type="date"
                    value={o.until ?? ""}
                    onChange={(e) => patch(o.id, "until", e.target.value)}
                  />
                </div>
              </div>
              <div className="row-actions">
                <button className="mini danger" type="button" onClick={() => setOffers((p) => p.filter((x) => x.id !== o.id))}>
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="row-actions" style={{ marginTop: 16 }}>
          <button className="btn" type="button" disabled={busy} onClick={() => save(offers)}>
            {busy ? "Saving…" : "Save offers"}
          </button>
        </div>
      </section>
    </div>
  );
}
