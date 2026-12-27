import { getOwnerContext } from "@/lib/admin";
import SettingsForm from "@/components/SettingsForm";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const { restaurant } = await getOwnerContext();
  if (!restaurant) return <main className="admin-main"><div className="card">No restaurant linked.</div></main>;
  return (
    <main className="admin-main">
      <SettingsForm restaurant={restaurant} />
    </main>
  );
}
