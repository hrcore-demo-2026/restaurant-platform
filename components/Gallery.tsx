"use client";
import { useCallback, useEffect, useState } from "react";
import type { Photo } from "@/lib/types";

export default function Gallery({ photos, name }: { photos: Photo[]; name: string }) {
  const [open, setOpen] = useState<number | null>(null);

  const close = useCallback(() => setOpen(null), []);
  const step = useCallback(
    (dir: number) => setOpen((i) => (i === null ? null : (i + dir + photos.length) % photos.length)),
    [photos.length]
  );

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, close, step]);

  return (
    <>
      <div className="gallery">
        {photos.map((p, i) => (
          <figure key={p.id} className={`gal-${i}`}>
            <button type="button" onClick={() => setOpen(i)} aria-label={`Open photo ${i + 1} of ${photos.length}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.url} alt={p.caption ?? name} loading="lazy" />
            </button>
            {p.caption ? <figcaption>{p.caption}</figcaption> : null}
          </figure>
        ))}
      </div>

      {open !== null ? (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={`${name} photos`} onClick={close}>
          <button type="button" className="lb-close" onClick={close} aria-label="Close">
            ✕
          </button>
          {photos.length > 1 ? (
            <>
              <button type="button" className="lb-prev" onClick={(e) => { e.stopPropagation(); step(-1); }} aria-label="Previous photo">
                ‹
              </button>
              <button type="button" className="lb-next" onClick={(e) => { e.stopPropagation(); step(1); }} aria-label="Next photo">
                ›
              </button>
            </>
          ) : null}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="lb-img"
            src={photos[open].url}
            alt={photos[open].caption ?? name}
            onClick={(e) => e.stopPropagation()}
          />
          <div className="lb-cap">
            {photos[open].caption ? <span>{photos[open].caption}</span> : null}
            <span className="lb-count">{open + 1} / {photos.length}</span>
          </div>
        </div>
      ) : null}
    </>
  );
}
