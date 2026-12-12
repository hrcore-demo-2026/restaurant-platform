import { getOwnerContext } from "@/lib/admin";
import PhotosManager from "@/components/PhotosManager";
import type { Photo } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function PhotosPage() {
  const { restaurant, supabase } = await getOwnerContext();
  if (!restaurant) return <main className="admin-main"><div className="card">No restaurant linked.</div></main>;
  const { data } = await supabase.from("photos").select("*").eq("restaurant_id", restaurant.id).order("sort");
  return (
    <main className="admin-main">
      <PhotosManager restaurant={restaurant} photos={(data ?? []) as Photo[]} />
    </main>
  );
}
