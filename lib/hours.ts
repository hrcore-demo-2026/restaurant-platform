import { DayHours, DAYS } from "./types";

export function todayName(now = new Date()) {
  // Restaurant local day, Asia/Kolkata.
  const local = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
  return DAYS[(local.getDay() + 6) % 7];
}

export function todayStatus(hours: DayHours[] | null | undefined, now = new Date()) {
  const list = hours ?? [];
  const day = todayName(now);
  const row = list.find((h) => h.day === day);
  if (!row) return { day, label: "Hours not set", open: null as boolean | null, row: null as DayHours | null };
  if (row.closed || !row.open || !row.close) return { day, label: "Closed today", open: false, row };
  const local = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
  const mins = local.getHours() * 60 + local.getMinutes();
  const [oh, om] = row.open.split(":").map(Number);
  const [ch, cm] = row.close.split(":").map(Number);
  const openM = oh * 60 + om;
  let closeM = ch * 60 + cm;
  if (closeM <= openM) closeM += 24 * 60; // past midnight
  const isOpen = mins >= openM && mins <= closeM;
  return {
    day,
    label: isOpen ? `Open now, until ${row.close}` : `Closed now, opens ${row.open}`,
    open: isOpen,
    row,
  };
}

export function prettyTime(t: string) {
  if (!t) return "";
  const [h, m] = t.split(":").map(Number);
  const suffix = h >= 12 ? "pm" : "am";
  const hh = h % 12 === 0 ? 12 : h % 12;
  return `${hh}${m ? ":" + String(m).padStart(2, "0") : ""} ${suffix}`;
}
