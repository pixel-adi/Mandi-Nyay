/**
 * Formats an INR amount in Indian comma grouping (en-IN) while dropping
 * trailing `.00` for crisp, human-friendly voice and chat display.
 */
export function formatINRCompact(value: string | number | undefined | null): string {
  if (value === undefined || value === null || value === "") return "₹0";
  const num = typeof value === "number" ? value : Number(String(value).replace(/,/g, ""));
  if (!Number.isFinite(num)) return `₹${value}`;
  const hasPaise = Math.abs(num - Math.round(num)) >= 0.01;
  return `₹${num.toLocaleString("en-IN", {
    minimumFractionDigits: hasPaise ? 2 : 0,
    maximumFractionDigits: hasPaise ? 2 : 0,
  })}`;
}
