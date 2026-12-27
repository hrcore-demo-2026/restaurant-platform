"use client";
import { useEffect, useState } from "react";
import MenuEditor from "@/components/MenuEditor";
import { db } from "@/lib/db";
import { useOwner } from "@/lib/useOwner";
import type { MenuCategory, MenuItem } from "@/lib/types";

export default function MenuPage() {
  const { loading, restaurant } = useOwner();
  const [data, setData] = useState<{ cats: MenuCategory[]; items: MenuItem[] } | null>(null);

  useEffect(() => {
    if (!restaurant) return;
    let alive = true;
    const supabase = db();
    Promise.all([
      supabase.from("menu_categories").select("*").eq("restaurant_id", restaurant.id).order("sort"),
      supabase.from("menu_items").select("*").eq("restaurant_id", restaurant.id).order("sort"),
    ]).then(([cats, items]) => {
      if (!alive) return;
      setData({ cats: (cats.data ?? []) as MenuCategory[], items: (items.data ?? []) as MenuItem[] });
    });
    return () => {
      alive = false;
    };
  }, [restaurant]);

  if (loading || !data) return <main className="admin-main"><div className="card"><p className="sub">Loading…</p></div></main>;
  if (!restaurant) return <main className="admin-main"><div className="card">No restaurant linked.</div></main>;

  return (
    <main className="admin-main">
      <MenuEditor categories={data.cats} items={data.items} />
    </main>
  );
}
