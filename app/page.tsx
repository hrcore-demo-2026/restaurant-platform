import Link from "next/link";
import { createSupabaseAnonClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function Landing() {
  const supabase = createSupabaseAnonClient();
  const { data } = await supabase
    .from("restaurants")
    .select("slug, name, area")
    .eq("published", true)
    .order("created_at")
    .limit(6);

  return (
    <main className="landing">
      <div className="landing-card">
        <div className="hero-eyebrow rise">Restaurant websites</div>
        <h1 className="rise-2">Their name. Their food. Their menu, edited by them.</h1>
        <p className="rise-3">
          A site for the restaurant and a console for the owner: change a price, add a dish, set Saturday&apos;s
          hours, and read the bookings that came in. No developer needed after this.
        </p>
        <ul className="rise-3">
          <li>Menu with photos, prices, Malayalam and English</li>
          <li>Bookings land on the owner&apos;s phone as they arrive</li>
          <li>Loads fast on a village connection, built for one thumb</li>
        </ul>
        <div className="actions rise-3">
          {data && data.length > 0 ? (
            <Link className="btn" href={`/${data[0].slug}`}>
              Open the {data[0].name} demo
            </Link>
          ) : null}
          <Link className="btn ghost" href="/admin">
            Owner console
          </Link>
        </div>
      </div>
    </main>
  );
}
