import { getOwnerContext } from "@/lib/admin";
import BookingsLive from "@/components/BookingsLive";
import type { Booking } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminHome() {
  const { restaurant, supabase } = await getOwnerContext();
  if (!restaurant) {
    return (
      <main className="admin-main">
        <div className="card">
          <h2>No restaurant linked</h2>
          <p className="sub">This account is not attached to a restaurant yet. Ask for the owner account to be linked.</p>
        </div>
      </main>
    );
  }

  const { data } = await supabase
    .from("bookings")
    .select("*")
    .eq("restaurant_id", restaurant.id)
    .order("created_at", { ascending: false })
    .limit(60);

  return (
    <main className="admin-main">
      <BookingsLive
        restaurantId={restaurant.id}
        initial={(data ?? []) as Booking[]}
        whatsapp={restaurant.whatsapp}
        isDemo={restaurant.is_demo}
      />
    </main>
  );
}
