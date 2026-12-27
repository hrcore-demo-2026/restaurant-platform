import { getOwnerContext } from "@/lib/admin";
import OffersEditor from "@/components/OffersEditor";
import type { Offer } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function OffersPage() {
  const { restaurant } = await getOwnerContext();
  if (!restaurant) return <main className="admin-main"><div className="card">No restaurant linked.</div></main>;
  const offers = Array.isArray(restaurant.offers) ? (restaurant.offers as Offer[]) : [];
  return (
    <main className="admin-main">
      <OffersEditor initial={offers} />
    </main>
  );
}
