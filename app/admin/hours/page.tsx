import { getOwnerContext } from "@/lib/admin";
import HoursEditor from "@/components/HoursEditor";

export const dynamic = "force-dynamic";

export default async function HoursPage() {
  const { restaurant } = await getOwnerContext();
  if (!restaurant) return <main className="admin-main"><div className="card">No restaurant linked.</div></main>;
  return (
    <main className="admin-main">
      <HoursEditor restaurant={restaurant} />
    </main>
  );
}
