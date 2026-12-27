"use client";
import { useState } from "react";
import { createBooking } from "@/lib/db";

type Props = { slug: string; restaurantName: string; phone: string | null; whatsapp: string | null; isDemo?: boolean };

const TIMES = ["Breakfast", "Lunch", "Evening", "Dinner"];

export default function BookingForm({ slug, restaurantName, phone, whatsapp, isDemo = false }: Props) {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const [summary, setSummary] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setState("sending");
    setError("");
    const payload = {
      slug,
      name: String(form.get("name") || "").trim(),
      phone: String(form.get("phone") || "").trim(),
      party_size: Number(form.get("party_size") || 2),
      booking_date: String(form.get("booking_date") || ""),
      booking_time: String(form.get("booking_time") || ""),
      notes: String(form.get("notes") || "").trim(),
    };
    try {
      if (!/^[0-9+\s-]{7,15}$/.test(payload.phone)) throw new Error("That phone number does not look right");
      if (!payload.name) throw new Error("Tell us your name");
      await createBooking(slug, {
        name: payload.name,
        phone: payload.phone,
        party_size: payload.party_size,
        booking_date: payload.booking_date,
        booking_time: payload.booking_time,
        notes: payload.notes,
      });
      setSummary(`${payload.party_size} on ${payload.booking_date}, ${payload.booking_time}`);
      setState("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send the request");
      setState("error");
    }
  }

  if (state === "done") {
    const wa = whatsapp || phone;
    const text = `Hello ${restaurantName}, I just sent a table request for ${summary} through your website.`;
    if (isDemo) {
      return (
        <div className="success">
          <div className="tick" aria-hidden>✓</div>
          <h3>Saved in this demo</h3>
          <p className="hint">
            Nothing was sent to {restaurantName}. This is a sample page, so the request you just made ({summary}) exists
            only inside this demo, on our server, and is shown in the demo console. To book a real table, call{" "}
            {phone ?? "the hotel"}.
          </p>
          {phone ? (
            <a className="btn block" href={`tel:${phone.replace(/\s/g, "")}`}>Call {phone}</a>
          ) : null}
        </div>
      );
    }
    return (
      <div className="success">
        <div className="tick" aria-hidden>✓</div>
        <h3>Request sent</h3>
        <p className="hint">{restaurantName} has it. They will call you back to confirm.</p>
        {wa ? (
          <a className="btn wa block" href={`https://wa.me/${wa.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer">
            Also message them on WhatsApp
          </a>
        ) : null}
      </div>
    );
  }

  return (
    <div className="booking" id="book">
      <h3>{isDemo ? "Sample booking form" : "Ask for a table"}</h3>
      {isDemo ? (
        <div className="demo-note">
          <div>
            <strong>This form does not reach {restaurantName}.</strong>
          </div>
          <div>
            It is here to show what a booking looks like. What you type is stored only inside this demo and appears in the
            demo console. No one at the hotel sees it. To book a real table, call {phone ?? "the hotel"}.
          </div>
        </div>
      ) : (
        <p className="hint">Goes straight to {restaurantName}. They call you back to confirm.</p>
      )}
      <form onSubmit={onSubmit}>
        <div className="field">
          <label htmlFor="bk-name">Your name</label>
          <input className="input" id="bk-name" name="name" required autoComplete="name" placeholder="Name" />
        </div>
        <div className="field">
          <label htmlFor="bk-phone">Phone</label>
          <input className="input" id="bk-phone" name="phone" required inputMode="tel" autoComplete="tel" placeholder="Mobile number" pattern="[0-9+\s-]{7,15}" />
        </div>
        <div className="row-2">
          <div className="field">
            <label htmlFor="bk-size">People</label>
            <select className="input" id="bk-size" name="party_size" defaultValue="2">
              {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="bk-date">Day</label>
            <input className="input" id="bk-date" name="booking_date" type="date" required defaultValue={new Date().toISOString().slice(0, 10)} />
          </div>
        </div>
        <div className="field">
          <label htmlFor="bk-time">When</label>
          <select className="input" id="bk-time" name="booking_time" defaultValue="Lunch">
            {TIMES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="bk-notes">Anything else (optional)</label>
          <textarea className="input" id="bk-notes" name="notes" rows={2} placeholder="Birthday, high chair, hall..." />
        </div>
        {state === "error" ? <p className="error">{error}</p> : null}
        <button className="btn block" type="submit" disabled={state === "sending"}>
          {state === "sending" ? "Sending..." : isDemo ? "Try the demo booking" : "Send request"}
        </button>
        <p className="note">
          {isDemo ? "Demo only. Nothing is sent to the hotel." : "No payment. The restaurant confirms by phone."}
        </p>
      </form>
    </div>
  );
}
