"use client";
import { useEffect, useState } from "react";
import Icon from "./Icon";

export default function SiteHeader({
  name,
  phone,
  openLabel,
  isOpen,
}: {
  name: string;
  phone: string | null;
  openLabel: string | null;
  isOpen: boolean | null;
}) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const onScroll = () => setShown(window.scrollY > 160);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`site-nav${shown ? " shown" : ""}`} aria-hidden={!shown}>
      <div className="site-nav-inner">
        <a className="site-nav-brand" href="#top">
          {name}
        </a>
        <nav className="site-nav-links" aria-label="Sections">
          <a href="#menu">Menu</a>
          <a href="#photos">Photos</a>
          <a href="#find">Find us</a>
        </nav>
        <div className="site-nav-actions">
          {openLabel ? (
            <span className={`nav-status${isOpen ? " open" : ""}`}>{openLabel}</span>
          ) : null}
          {phone ? (
            <a className="mini" href={`tel:${phone.replace(/\s/g, "")}`} aria-label={`Call ${name}`}>
              <Icon name="phone" />
            </a>
          ) : null}
          <a className="btn nav-book" href="#book">
            Book a table
          </a>
        </div>
      </div>
    </header>
  );
}
