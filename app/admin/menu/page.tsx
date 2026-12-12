import { getOwnerContext } from "@/lib/admin";
import MenuEditor from "@/components/MenuEditor";
import type { MenuCategory, MenuItem } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function MenuPage() {
  const { restaurant, supabase } = await getOwnerContext();
  if (!restaurant) return <main className="admin-main"><div className="card">No restaurant linked.</div></main>;

  const [{ data: cats }, { data: items }] = await Promise.all([
    supabase.from("menu_categories").select("*").eq("restaurant_id", restaurant.id).order("sort"),
    supabase.from("menu_items").select("*").eq("restaurant_id", restaurant.id).order("sort"),
  ]);

  return (
    <main className="admin-main">
      <MenuEditor categories={(cats ?? []) as MenuCategory[]} items={(items ?? []) as MenuItem[]} />
    </main>
  );
}
