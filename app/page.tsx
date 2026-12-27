"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { listRestaurants } from "@/lib/db";
import Reveal from "@/components/Reveal";

type Row = { slug: string; name: string; area: string | null; is_demo: boolean };

export default function Landing() {
  const [demos, setDemos] = useState<Row[] | null>(null);

  useEffect(() => {
    listRestaurants()
      .then((rows) => setDemos(rows))
      .catch(() => setDemos([]));
  }, []);

  const first = demos?.[0];

  return (
    <main className="landing">
      <div className="landing-inner">
        <Reveal className="landing-hero">
          <div className="hero-eyebrow">Restaurant websites, run by the owner</div>
          <h1>
            A website a restaurant
            <br />
            can run itself.
          </h1>
          <p>
            Menu, prices, hours, photos, offers and table requests. The owner changes everything from a phone, and every
            booking lands in the console the second it arrives. No developer after this.
          </p>
          <div className="actions">
            {first ? (
              <Link className="btn" href={`/${first.slug}/`}>
                Open the {first.name} site
              </Link>
            ) : null}
            <Link className="btn ghost" href="/admin/">
              Owner console
            </Link>
          </div>
        </Reveal>

        <Reveal className="landing-features" delay={120}>
          <div className="feature">
            <h3>Menu, in two languages</h3>
            <p>Prices, descriptions, Malayalam alongside English. Change a price in ten seconds.</p>
          </div>
          <div className="feature">
            <h3>Table requests, live</h3>
            <p>A guest asks for a table and it appears in the console with a phone number, ready to confirm.</p>
          </div>
          <div className="feature">
            <h3>Offers this week</h3>
            <p>A lunch plate, a festival sadya, a tea-time price. Put it up, take it down, no calls.</p>
          </div>
        </Reveal>

        {demos && demos.length > 0 ? (
          <Reveal className="landing-demos" delay={200}>
            <div className="kicker">Live sites</div>
            <ul>
              {demos.map((d) => (
                <li key={d.slug}>
                  <Link href={`/${d.slug}/`}>
                    <span className="demo-name">{d.name}</span>
                    <span className="demo-area">{d.area ?? "Kerala"}</span>
                    <span className="demo-go">Open</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>
        ) : null}

        <footer className="landing-foot">
          <span>Built for hotels and small restaurants in Kerala.</span>
          <span>Fast on a phone, no app to install.</span>
        </footer>
      </div>
    </main>
  );
}
