"use client";
import { useMemo, useState } from "react";
import type { MenuCategory, MenuItem } from "@/lib/types";
import { rupee } from "@/lib/types";

type Props = { categories: MenuCategory[]; items: MenuItem[] };

export default function Menu({ categories, items }: Props) {
  const [lang, setLang] = useState<"en" | "ml">("en");
  const [active, setActive] = useState<string>("all");

  const visible = useMemo(
    () => (active === "all" ? categories : categories.filter((c) => c.id === active)),
    [active, categories]
  );

  return (
    <div>
      <div className="section-head">
        <div>
          <div className="kicker">The menu</div>
          <h2>What they cook</h2>
        </div>
        <div className="menu-switch" role="group" aria-label="Menu language">
          <button type="button" aria-pressed={lang === "en"} onClick={() => setLang("en")}>English</button>
          <button type="button" aria-pressed={lang === "ml"} onClick={() => setLang("ml")}>മലയാളം</button>
        </div>
      </div>

      {categories.length > 1 ? (
        <div className="cats" role="tablist" aria-label="Menu categories">
          <button type="button" className="cat-chip" aria-pressed={active === "all"} onClick={() => setActive("all")}>All</button>
          {categories.map((c) => (
            <button key={c.id} type="button" className="cat-chip" aria-pressed={active === c.id} onClick={() => setActive(c.id)}>
              {lang === "ml" && c.name_ml ? c.name_ml : c.name}
            </button>
          ))}
        </div>
      ) : null}

      {visible.map((cat) => {
        const rows = items.filter((i) => i.category_id === cat.id);
        if (rows.length === 0) return null;
        return (
          <section className="menu-group" key={cat.id} aria-label={cat.name}>
            <h3 className={lang === "ml" && cat.name_ml ? "ml" : undefined}>
              {lang === "ml" && cat.name_ml ? cat.name_ml : cat.name}
            </h3>
            {rows.map((item) => {
              const name = lang === "ml" && item.name_ml ? item.name_ml : item.name;
              const desc = lang === "ml" ? item.description_ml || item.description_en : item.description_en;
              return (
                <div className={`menu-item${item.available ? "" : " off"}`} key={item.id}>
                  <div className={`name${lang === "ml" ? " ml" : ""}`}>
                    {item.is_veg !== null ? <i className={`veg-dot${item.is_veg ? "" : " non"}`} aria-label={item.is_veg ? "Vegetarian" : "Non-vegetarian"} /> : null}
                    {name}
                  </div>
                  <div className="price">{rupee(item.price)}</div>
                  {desc ? <p className={`desc${lang === "ml" ? " ml" : ""}`}>{desc}</p> : null}
                </div>
              );
            })}
          </section>
        );
      })}
    </div>
  );
}
