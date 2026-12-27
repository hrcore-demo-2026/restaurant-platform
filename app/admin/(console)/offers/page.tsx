"use client";
import OffersEditor from "@/components/OffersEditor";
import { useOwner } from "@/lib/useOwner";
import type { Offer } from "@/lib/types";

export default function OffersPage() {
  const { loading, restaurant } = useOwner();
  if (loading) return <main className="admin-main"><div className="card"><p className="sub">Loading…</p></div></main>;
  if (!restaurant) return <main className="admin-main"><div className="card">No restaurant linked.</div></main>;
  const offers = Array.isArray(restaurant.offers) ? (restaurant.offers as Offer[]) : [];
  return (
    <main className="admin-main">
      <OffersEditor initial={offers} />
    </main>
  );
}
