"use client";
import HoursEditor from "@/components/HoursEditor";
import { useOwner } from "@/lib/useOwner";

export default function HoursPage() {
  const { loading, restaurant } = useOwner();
  if (loading) return <main className="admin-main"><div className="card"><p className="sub">Loading…</p></div></main>;
  if (!restaurant) return <main className="admin-main"><div className="card">No restaurant linked.</div></main>;
  return (
    <main className="admin-main">
      <HoursEditor restaurant={restaurant} />
    </main>
  );
}
