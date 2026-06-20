// format.ts — locale-aware (es) formatting for indicator values and dates.

/** Full value with fixed decimals; appends the unit ("2,1%", "430 pb", "1.470 ARS/USD"). */
export function fmtNum(v: number | null | undefined, dec = 2, unit = ""): string {
  if (v == null || isNaN(v)) return "–";
  const s = Number(v).toLocaleString("es", { minimumFractionDigits: dec, maximumFractionDigits: dec });
  if (!unit) return s;
  if (unit === "%") return s + "%";
  return s + " " + unit;
}

/** Compact value for axis ticks: max (not min) decimals, "%" inline, other units omitted. */
export function fmtAxisNum(v: number | null | undefined, dec = 2, unit = ""): string {
  if (v == null || isNaN(v)) return "–";
  const s = Number(v).toLocaleString("es", { maximumFractionDigits: dec });
  return unit === "%" ? s + "%" : s;
}

export function fmtInt(v: number): string {
  return Number(v).toLocaleString("es");
}

const MONTHS_ES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

/** "2024-06-16" → "jun 24" (string-parsed, timezone-safe). */
export function fmtDateLabel(iso: string): string {
  const m = +iso.slice(5, 7) - 1;
  const yy = iso.slice(2, 4);
  return (MONTHS_ES[m] ?? "") + " " + yy;
}

/** "2024-06-16" → "16 jun 2024". */
export function fmtDateFull(iso: string): string {
  const d = +iso.slice(8, 10);
  const m = +iso.slice(5, 7) - 1;
  const y = iso.slice(0, 4);
  return `${d} ${MONTHS_ES[m] ?? ""} ${y}`;
}
