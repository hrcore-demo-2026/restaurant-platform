"use client";
import { useRef, useState } from "react";
import { addPhoto, deletePhoto, saveRestaurant } from "@/app/admin/actions";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { Photo, Restaurant } from "@/lib/types";

export default function PhotosManager({ restaurant, photos }: { restaurant: Restaurant; photos: Photo[] }) {
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const supabase = createSupabaseBrowserClient();

  function say(m: string) {
    setToast(m);
    setTimeout(() => setToast(""), 2600);
  }

  async function upload(files: FileList) {
    setBusy(true);
    try {
      for (const file of Array.from(files).slice(0, 6)) {
        const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
        const key = `${restaurant.id}/${crypto.randomUUID()}.${ext}`;
        const { error } = await supabase.storage.from("photos").upload(key, file, { contentType: file.type, upsert: false });
        if (error) throw new Error(error.message);
        const { data } = supabase.storage.from("photos").getPublicUrl(key);
        await addPhoto(data.publicUrl, "");
      }
      say("Photo added");
    } catch (e) {
      say(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div style={{ display: "grid", gap: 16 }}>
      {toast ? <div className="toast">{toast}</div> : null}
      <div className="card">
        <h2>Photos</h2>
        <p className="sub">The first photo becomes the big picture at the top of the site.</p>
        <div className="row-actions" style={{ marginTop: 12 }}>
          <input ref={inputRef} id="photo-upload" type="file" accept="image/*" multiple style={{ display: "none" }} onChange={(e) => e.target.files && upload(e.target.files)} />
          <button className="mini solid" type="button" onClick={() => inputRef.current?.click()} disabled={busy}>{busy ? "Uploading..." : "Upload photos"}</button>
        </div>
        <div className="photo-grid" style={{ marginTop: 14 }}>
          {photos.map((p) => (
            <div key={p.id} style={{ display: "grid", gap: 6 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="thumb" src={p.url} alt={p.caption ?? "Restaurant photo"} />
              <div className="row-actions">
                <button
                  className="mini"
                  type="button"
                  onClick={async () => {
                    await saveRestaurant({ hero_url: p.url });
                    say("This is now the top picture");
                  }}
                >
                  Use at top
                </button>
                <button
                  className="mini danger"
                  type="button"
                  onClick={async () => {
                    if (confirm("Remove this photo?")) await deletePhoto(p.id);
                  }}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
        {photos.length === 0 ? <p className="sub" style={{ marginTop: 12 }}>No photos yet.</p> : null}
      </div>
    </div>
  );
}
