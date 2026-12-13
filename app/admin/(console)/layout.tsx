import Link from "next/link";
import { redirect } from "next/navigation";
import { getOwnerContext } from "@/lib/admin";
import Icon from "@/components/Icon";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, restaurant } = await getOwnerContext();
  if (!user) redirect("/admin/login");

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
          <div className="who">{user.email}</div>
        </div>
        {restaurant ? (
          <Link className="mini" href={`/${restaurant.slug}`} target="_blank">View site</Link>
        ) : null}
      </header>
      <nav className="admin-nav">
        <Link href="/admin"><span className="ico"><Icon name="list" /></span>Bookings</Link>
        <Link href="/admin/menu"><span className="ico"><Icon name="menu" /></span>Menu</Link>
        <Link href="/admin/hours"><span className="ico"><Icon name="clock" /></span>Hours</Link>
        <Link href="/admin/photos"><span className="ico"><Icon name="camera" /></span>Photos</Link>
      </nav>
      {children}
    </div>
  );
}
