"use client";
import SettingsForm from "@/components/SettingsForm";
import { useOwner } from "@/lib/useOwner";

export default function SettingsPage() {
  const { loading, restaurant } = useOwner();
  if (loading) return <main className="admin-main"><div className="card"><p className="sub">Loading…</p></div></main>;
  if (!restaurant) return <main className="admin-main"><div className="card">No restaurant linked.</div></main>;
  return (
    <main className="admin-main">
      <SettingsForm restaurant={restaurant} />
    </main>
  );
}
