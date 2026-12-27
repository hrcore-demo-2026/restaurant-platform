import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createSupabaseAnonClient } from "@/lib/supabase/server";
import { DAYS, MenuCategory, MenuItem, Photo, Restaurant } from "@/lib/types";
import { prettyTime, todayName, todayStatus } from "@/lib/hours";
import Menu from "@/components/Menu";
import Icon from "@/components/Icon";
import BookingForm from "@/components/BookingForm";
import Gallery from "@/components/Gallery";
import Offers from "@/components/Offers";
import Reveal from "@/components/Reveal";
import SiteHeader from "@/components/SiteHeader";

export const dynamic = "force-dynamic";

async function load(slug: string) {
  const supabase = createSupabaseAnonClient();
  const { data: restaurant } = await supabase
    .from("restaurants")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  if (!restaurant) return null;
  const r = restaurant as Restaurant;
  const [{ data: cats }, { data: items }, { data: photos }] = await Promise.all([
    supabase.from("menu_categories").select("*").eq("restaurant_id", r.id).order("sort"),
    supabase.from("menu_items").select("*").eq("restaurant_id", r.id).order("sort"),
    supabase.from("photos").select("*").eq("restaurant_id", r.id).order("sort"),
  ]);
  return {
    restaurant: r,
    categories: (cats ?? []) as MenuCategory[],
    items: (items ?? []) as MenuItem[],
    photos: (photos ?? []) as Photo[],
  };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const data = await load(slug);
  if (!data) return { title: "Not found" };
  const { restaurant } = data;
  return {
    title: `${restaurant.is_demo ? "Sample · " : ""}${restaurant.name}${restaurant.area ? " · " + restaurant.area : ""}`,
    description: restaurant.tagline ?? `${restaurant.name}, ${restaurant.area ?? ""}`,
    openGraph: {
      title: restaurant.name,
      description: restaurant.tagline ?? undefined,
      images: restaurant.hero_url ? [restaurant.hero_url] : undefined,
    },
  };
}

export default async function RestaurantSite({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await load(slug);
  if (!data) notFound();
  const { restaurant, categories, items, photos } = data;

  const hours = Array.isArray(restaurant.hours) ? restaurant.hours : [];
  const status = todayStatus(hours);
  const day = todayName();
  const waNumber = (restaurant.whatsapp || restaurant.phone || "").replace(/[^0-9]/g, "");
  const waText = encodeURIComponent(`Hello ${restaurant.name}, I found you online.`);
  const gallery = photos.slice(0, 6);
  const offers = Array.isArray(restaurant.offers) ? restaurant.offers : [];
  const openLabel = status.open !== null ? (status.open ? `Open till ${prettyTime(status.row?.close ?? "")}` : status.label) : null;
  const mapUrl =
    restaurant.map_url ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      [restaurant.name, restaurant.area, "Kerala"].filter(Boolean).join(", ")
    )}`;

  return (
    <main className="site" id="top" style={{ ["--site-accent" as string]: restaurant.accent }}>
      <div className="site-top">
        {restaurant.is_demo ? (
          <div className="demo-bar" role="note">
            <strong>Sample page.</strong>
            <span>
              This is an unofficial sample built for {restaurant.name}, not their website. Nothing booked here reaches
              the hotel.
            </span>
          </div>
        ) : null}
        <SiteHeader name={restaurant.name} phone={restaurant.phone} openLabel={openLabel} isOpen={status.open} />
      </div>

      <section className="hero">
        {restaurant.hero_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="hero-img" src={restaurant.hero_url} alt={`${restaurant.name}`} fetchPriority="high" />
        ) : (
          <div className="hero-img" style={{ background: "linear-gradient(160deg,#1d3b33,#0b1c18)" }} />
        )}
        <div className="hero-inner">
          <div className="hero-eyebrow rise">
            {restaurant.area ? <span>{restaurant.area}</span> : null}
            {status.open !== null ? (
              <span className={`pill ${status.open ? "open" : "closed"}`}>
                {status.open ? `Open now, until ${prettyTime(status.row?.close ?? "")}` : status.label}
              </span>
            ) : null}
          </div>
          <h1 className="rise-2">{restaurant.name}</h1>
          {restaurant.tagline ? <p className="hero-sub rise-3">{restaurant.tagline}</p> : null}
          <div className="hero-actions rise-3">
            <a className="btn" href="#book">
              Ask for a table
            </a>
            {restaurant.phone ? (
              <a className="btn ghost" href={`tel:${restaurant.phone.replace(/\s/g, "")}`}>
                Call the hotel
              </a>
            ) : null}
          </div>
        </div>
      </section>

      <div className="wrap">
        <Reveal as="section" className="section" delay={0}>
          <div className="about-grid" id="about">
            <div className="about-card">
              <h3>The place</h3>
              <p className="lede">
                {restaurant.tagline ? restaurant.tagline : `${restaurant.name} in ${restaurant.area ?? "Kerala"}.`}
              </p>
              {restaurant.address ? (
                <p className="address" style={{ marginTop: 10 }}>
                  {restaurant.address}
                </p>
              ) : null}
              <div className="row-actions" style={{ marginTop: 16 }}>
                {restaurant.phone ? (
                  <a className="mini solid" href={`tel:${restaurant.phone.replace(/\s/g, "")}`}>
                    Call {restaurant.phone}
                  </a>
                ) : null}
                {waNumber ? (
                  <a className="mini" href={`https://wa.me/${waNumber}?text=${waText}`} target="_blank" rel="noreferrer">
                    WhatsApp
                  </a>
                ) : null}
              </div>
            </div>
            <div className="about-card">
              <h3>Hours</h3>
              {hours.length > 0 ? (
                <ul className="hours-list">
                  {DAYS.map((d) => {
                    const row = hours.find((h) => h.day === d);
                    return (
                      <li key={d} className={d === day ? "today" : undefined}>
                        <span>{d}</span>
                        <span>
                          {row && !row.closed && row.open ? `${prettyTime(row.open)} – ${prettyTime(row.close)}` : "Closed"}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="lede" style={{ marginTop: 8 }}>
                  Hours are not published yet. Call and they will tell you today&apos;s timing.
                </p>
              )}
            </div>
          </div>
        </Reveal>

        {offers.length > 0 ? (
          <Reveal as="section" className="section" delay={40}>
            <div className="section-head">
              <div>
                <div className="kicker">On offer</div>
                <h2>This week at the counter</h2>
              </div>
            </div>
            <Offers offers={offers} />
          </Reveal>
        ) : null}

        <Reveal as="section" className="section" delay={60}>
          <div id="menu">
            {items.length > 0 ? (
              <Menu categories={categories} items={items} />
            ) : (
              <div className="section-head">
                <div>
                  <div className="kicker">The menu</div>
                  <h2>Menu coming soon</h2>
                </div>
              </div>
            )}
          </div>
        </Reveal>

        {gallery.length > 0 ? (
          <Reveal as="section" className="section" delay={60}>
            <div id="photos">
              <div className="section-head">
                <div>
                  <div className="kicker">Inside</div>
                  <h2>Photos</h2>
                </div>
                <span className="head-note">Tap to enlarge</span>
              </div>
              <Gallery photos={gallery} name={restaurant.name} />
            </div>
          </Reveal>
        ) : null}

        <Reveal as="section" className="section" delay={60}>
          <div id="find">
            <div className="section-head">
              <div>
                <div className="kicker">Find us</div>
                <h2>On the map</h2>
              </div>
            </div>
            <div className="find">
              {restaurant.address ? <p className="address">{restaurant.address}</p> : null}
              <div className="map-strip">
                <div>
                  <strong>{restaurant.name}</strong>
                  <div style={{ fontSize: 13, color: "var(--ink-faint)" }}>{restaurant.area ?? "Kerala"}</div>
                </div>
                <a className="mini solid" href={mapUrl} target="_blank" rel="noreferrer">
                  Open in Maps
                </a>
              </div>
            </div>
          </div>
        </Reveal>

        <Reveal as="section" className="section" delay={60}>
          <div id="book">
            <div className="section-head">
              <div>
                <div className="kicker">Bookings</div>
                <h2>{restaurant.is_demo ? "Sample booking form" : "Ask for a table"}</h2>
              </div>
            </div>
            <BookingForm
              slug={restaurant.slug}
              restaurantName={restaurant.name}
              phone={restaurant.phone}
              whatsapp={restaurant.whatsapp}
              isDemo={restaurant.is_demo}
            />
          </div>
        </Reveal>

        <footer className="site-footer">
          <div className="footer-grid">
            <div>
              <strong>{restaurant.name}</strong>
              {restaurant.area ? <> · {restaurant.area}</> : null}
              {restaurant.address ? <p className="footer-line">{restaurant.address}</p> : null}
            </div>
            <div>
              {restaurant.phone ? (
                <p className="footer-line">
                  <a href={`tel:${restaurant.phone.replace(/\s/g, "")}`}>{restaurant.phone}</a>
                </p>
              ) : null}
              {waNumber ? (
                <p className="footer-line">
                  <a href={`https://wa.me/${waNumber}?text=${waText}`} target="_blank" rel="noreferrer">
                    WhatsApp the hotel
                  </a>
                </p>
              ) : null}
            </div>
          </div>
          {restaurant.is_demo ? (
            <p style={{ marginTop: 14 }}>
              <strong>Sample page.</strong> This is not {restaurant.name}&apos;s website and it is not run by the hotel.
              The menu, prices and hours are examples prepared for a demonstration, and the photos are placeholders. A
              table request sent from this page is stored only inside this demo and never reaches the hotel. To book a
              real table, call {restaurant.phone ?? "the hotel"} directly.
            </p>
          ) : null}
        </footer>
      </div>

      <nav className="dock" aria-label="Quick actions">
        {restaurant.phone ? (
          <a href={`tel:${restaurant.phone.replace(/\s/g, "")}`}>
            <Icon name="phone" />
            Call
          </a>
        ) : (
          <span />
        )}
        {waNumber ? (
          <a href={`https://wa.me/${waNumber}?text=${waText}`} target="_blank" rel="noreferrer">
            <Icon name="chat" />
            WhatsApp
          </a>
        ) : (
          <span />
        )}
        <a className="primary" href="#book">
          <Icon name="table" />
          Book a table
        </a>
      </nav>
    </main>
  );
}
