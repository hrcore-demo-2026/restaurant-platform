import type { Offer } from "@/lib/types";
import { prettyDate } from "@/lib/types";

export default function Offers({ offers }: { offers: Offer[] }) {
  const live = offers.filter((o) => o.active && o.title.trim());
  if (live.length === 0) return null;

  return (
    <div className="offers" role="list">
      {live.map((o) => (
        <article className="offer" key={o.id} role="listitem">
          <div className="offer-body">
            <h3>{o.title}</h3>
            {o.detail ? <p>{o.detail}</p> : null}
            {o.until ? <span className="offer-until">Till {prettyDate(o.until)}</span> : null}
          </div>
          {o.price ? <div className="offer-price">{o.price}</div> : null}
        </article>
      ))}
    </div>
  );
}
