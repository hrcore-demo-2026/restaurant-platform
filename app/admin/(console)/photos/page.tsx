"use client";
import { useEffect, useState } from "react";
import PhotosManager from "@/components/PhotosManager";
import { db } from "@/lib/db";
import { useOwner } from "@/lib/useOwner";
import type { Photo } from "@/lib/types";

export default function PhotosPage() {
  const { loading, restaurant } = useOwner();
  const [photos, setPhotos] = useState<Photo[] | null>(null);

  useEffect(() => {
    if (!restaurant) return;
    let alive = true;
    db()
      .from("photos")
      .select("*")
      .eq("restaurant_id", restaurant.id)
      .order("sort")
      .then(({ data }) => alive && setPhotos((data ?? []) as Photo[]));
    return () => {
      alive = false;
    };
  }, [restaurant]);

  if (loading || photos === null) return <main className="admin-main"><div className="card"><p className="sub">Loading…</p></div></main>;
  if (!restaurant) return <main className="admin-main"><div className="card">No restaurant linked.</div></main>;

  return (
    <main className="admin-main">
      <PhotosManager restaurant={restaurant} photos={photos} />
    </main>
  );
}
