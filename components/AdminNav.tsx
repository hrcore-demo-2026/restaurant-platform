"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "./Icon";

const TABS = [
  { href: "/admin", label: "Today", icon: "list" as const },
  { href: "/admin/bookings", label: "Bookings", icon: "table" as const },
  { href: "/admin/menu", label: "Menu", icon: "menu" as const },
  { href: "/admin/hours", label: "Hours", icon: "clock" as const },
  { href: "/admin/photos", label: "Photos", icon: "camera" as const },
  { href: "/admin/offers", label: "Offers", icon: "tag" as const },
  { href: "/admin/settings", label: "Settings", icon: "cog" as const },
];

export default function AdminNav() {
  const pathname = usePathname();
  return (
    <nav className="admin-nav" aria-label="Console sections">
      {TABS.map((t) => {
        const active = t.href === "/admin" ? pathname === "/admin" : pathname.startsWith(t.href);
        return (
          <Link key={t.href} href={t.href} aria-current={active ? "page" : undefined}>
            <span className="ico">
              <Icon name={t.icon} />
            </span>
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
