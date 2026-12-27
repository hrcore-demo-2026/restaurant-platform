"use client";
import Link from "next/link";
import AdminNav from "@/components/AdminNav";
import { useOwner } from "@/lib/useOwner";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { loading, email, restaurant, logout } = useOwner();

  if (loading) {
    return (
      <div className="admin">
        <main className="admin-main">
          <div className="card">
            <p className="sub">Opening the console…</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="admin">
      {restaurant?.is_demo ? (
        <div className="admin-demo-bar" role="note">
          <strong>Sample console.</strong> {restaurant.name} is a demonstration page, not a real customer. Bookings shown
          here came from the sample form and were never sent to the hotel.
        </div>
      ) : null}
      <header className="admin-top">
        <div>
          <h1>{restaurant?.name ?? "Owner console"}</h1>
          <div className="who">{email}</div>
        </div>
        <div className="row-actions" style={{ marginTop: 0 }}>
          {restaurant ? (
            <Link className="mini" href={`/${restaurant.slug}/`} target="_blank">
              View site
            </Link>
          ) : null}
          <button className="mini" type="button" onClick={logout}>
            Sign out
          </button>
        </div>
      </header>
      <AdminNav />
      {children}
    </div>
  );
}
