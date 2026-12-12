"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { addCategory, addItem, deleteItem, importMenuItems, updateItem } from "@/app/admin/actions";
import type { MenuCategory, MenuItem } from "@/lib/types";
import { rupee } from "@/lib/types";

type Props = { categories: MenuCategory[]; items: MenuItem[] };

type AiItem = { name: string; name_ml?: string; price?: number | null; description_en?: string; description_ml?: string };

export default function MenuEditor({ categories, items }: Props) {
  const [busy, setBusy] = useState<string | null>(null);
  const [toast, setToast] = useState("");
  const [aiItems, setAiItems] = useState<AiItem[] | null>(null);
  const [aiCategory, setAiCategory] = useState(categories[0]?.id ?? "");
  const [newCat, setNewCat] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  function say(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 2600);
  }

  async function save(id: string, patch: Parameters<typeof updateItem>[0]) {
    setBusy(id);
    try {
      await updateItem(patch);
      router.refresh();
      say("Saved");
    } catch (e) {
      say(e instanceof Error ? e.message : "Could not save");
    } finally {
      setBusy(null);
    }
  }

  async function remove(id: string) {
    setBusy(id);
    try {
      await deleteItem(id);
      router.refresh();
      say("Removed");
    } catch (e) {
      say(e instanceof Error ? e.message : "Could not remove");
    } finally {
      setBusy(null);
    }
  }

  async function scanMenu(file: File) {
    setBusy("ai");
    try {
      const body = new FormData();
      body.append("photo", file);
      const res = await fetch("/api/ai/menu", { method: "POST", body });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Could not read that photo");
      setAiItems(json.items);
      say(`${json.items.length} dishes read from the photo`);
    } catch (e) {
      say(e instanceof Error ? e.message : "Could not read that photo");
    } finally {
      setBusy(null);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div style={{ display: "grid", gap: 16 }}>
      {toast ? <div className="toast">{toast}</div> : null}

      <div className="card">
        <h2>Read a menu from a photo</h2>
        <p className="sub">Photograph the printed menu. The dishes, prices and a Malayalam name come back for you to check.</p>
        <div className="row-actions" style={{ marginTop: 12 }}>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            capture="environment"
            id="menu-photo"
            style={{ display: "none" }}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) scanMenu(f);
            }}
          />
          <button className="mini solid" type="button" onClick={() => fileRef.current?.click()} disabled={busy === "ai"}>
            {busy === "ai" ? "Reading the photo..." : "Take or choose a photo"}
          </button>
        </div>
        {aiItems ? (
          <div style={{ marginTop: 14, display: "grid", gap: 8 }}>
            {aiItems.map((i, idx) => (
              <div key={idx} style={{ display: "flex", justifyContent: "space-between", gap: 10, fontSize: 14 }}>
                <span>{i.name}{i.name_ml ? <span className="ml"> · {i.name_ml}</span> : null}</span>
                <span>{rupee(i.price)}</span>
              </div>
            ))}
            <div className="row-actions">
              <select className="input" style={{ maxWidth: 220 }} value={aiCategory} onChange={(e) => setAiCategory(e.target.value)}>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <button
                className="mini solid"
                type="button"
                onClick={async () => {
                  if (!aiCategory) return say("Add a section first");
                  setBusy("import");
                  await importMenuItems({ category_id: aiCategory, items: aiItems });
                  router.refresh();
                  setAiItems(null);
                  setBusy(null);
                  say("Added to the menu");
                }}
                disabled={busy === "import"}
              >
                Add these dishes
              </button>
              <button className="mini" type="button" onClick={() => setAiItems(null)}>Discard</button>
            </div>
          </div>
        ) : null}
      </div>

      {categories.map((cat) => (
        <div className="card" key={cat.id}>
          <h2>{cat.name}{cat.name_ml ? <span className="ml" style={{ fontWeight: 400 }}> · {cat.name_ml}</span> : null}</h2>
          <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
            {items.filter((i) => i.category_id === cat.id).map((item) => (
              <ItemRow key={item.id} item={item} busy={busy === item.id} onSave={save} onRemove={remove} />
            ))}
          </div>
          <form
            className="row-actions"
            style={{ marginTop: 12 }}
            onSubmit={async (e) => {
              e.preventDefault();
              const form = e.currentTarget;
              const data = new FormData(form);
              setBusy(`new-${cat.id}`);
              try {
                await addItem({
                  category_id: cat.id,
                  name: String(data.get("name") || ""),
                  name_ml: String(data.get("name_ml") || ""),
                  price: data.get("price") ? Number(data.get("price")) : null,
                });
                form.reset();
                router.refresh();
                say("Dish added");
              } catch (err) {
                say(err instanceof Error ? err.message : "Could not add");
              } finally {
                setBusy(null);
              }
            }}
          >
            <input className="input" name="name" placeholder="New dish" required style={{ maxWidth: 200 }} />
            <input className="input ml" name="name_ml" placeholder="മലയാളം പേര്" style={{ maxWidth: 180 }} />
            <input className="input price-input" name="price" placeholder="₹" inputMode="decimal" />
            <button className="mini solid" type="submit" disabled={busy === `new-${cat.id}`}>Add</button>
          </form>
        </div>
      ))}

      <div className="card">
        <h2>New section</h2>
        <p className="sub">Breakfast, Lunch, Short eats, Drinks.</p>
        <form
          className="row-actions"
          style={{ marginTop: 12 }}
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy("cat");
            try {
              await addCategory(newCat);
              setNewCat("");
              say("Section added");
            } catch (err) {
              say(err instanceof Error ? err.message : "Could not add");
            } finally {
              setBusy(null);
            }
          }}
        >
          <input className="input" value={newCat} onChange={(e) => setNewCat(e.target.value)} placeholder="Section name" style={{ maxWidth: 220 }} required />
          <button className="mini solid" type="submit" disabled={busy === "cat"}>Add section</button>
        </form>
      </div>
    </div>
  );
}

function ItemRow({ item, busy, onSave, onRemove }: { item: MenuItem; busy: boolean; onSave: (id: string, patch: Parameters<typeof updateItem>[0]) => Promise<void>; onRemove: (id: string) => Promise<void> }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(item.name);
  const [nameMl, setNameMl] = useState(item.name_ml ?? "");
  const [price, setPrice] = useState(item.price?.toString() ?? "");
  const [en, setEn] = useState(item.description_en ?? "");
  const [ml, setMl] = useState(item.description_ml ?? "");

  return (
    <div className="item-edit">
      <div className="top">
        <input className="input" value={name} onChange={(e) => setName(e.target.value)} aria-label="Dish name" />
        <input
          className="input price-input"
          value={price}
          inputMode="decimal"
          onChange={(e) => setPrice(e.target.value)}
          aria-label={`Price for ${item.name}`}
          onBlur={() => {
            const next = price === "" ? null : Number(price);
            if ((item.price ?? null) !== next) onSave(item.id, { id: item.id, price: next });
          }}
        />
      </div>
      <div className="row-actions">
        <button className="mini" type="button" onClick={() => setOpen(!open)}>{open ? "Hide" : "More"}</button>
        <button className="mini" type="button" disabled={busy} onClick={() => onSave(item.id, { id: item.id, name, name_ml: nameMl, description_en: en, description_ml: ml })}>
          {busy ? "Saving..." : "Save"}
        </button>
        <button className="mini" type="button" onClick={() => onSave(item.id, { id: item.id, available: !item.available })}>
          {item.available ? "Mark sold out" : "Mark available"}
        </button>
        <button
          className="mini danger"
          type="button"
          onClick={async () => {
            if (confirm(`Remove ${item.name}?`)) await onRemove(item.id);
          }}
        >
          Remove
        </button>
      </div>
      {open ? (
        <div style={{ display: "grid", gap: 8 }}>
          <input className="input ml" value={nameMl} onChange={(e) => setNameMl(e.target.value)} placeholder="മലയാളം പേര്" aria-label="Malayalam name" />
          <input className="input" value={en} onChange={(e) => setEn(e.target.value)} placeholder="Description in English" aria-label="Description in English" />
          <input className="input ml" value={ml} onChange={(e) => setMl(e.target.value)} placeholder="മലയാളം വിവരണം" aria-label="Description in Malayalam" />
        </div>
      ) : null}
    </div>
  );
}
