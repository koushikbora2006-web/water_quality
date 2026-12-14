const numberFormatter = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 0,
});

/**
 * Formats a numeric volume in litres, e.g. 1850 -> "1,850 L".
 */
export function formatLitres(n: number): string {
  return `${numberFormatter.format(n)} L`;
}

/**
 * Formats a numeric percentage, e.g. 72 -> "72%".
 */
export function formatPercent(n: number): string {
  const formatted = Number.isInteger(n) ? n.toString() : n.toFixed(1);
  return `${formatted}%`;
}

/**
 * Formats a temperature in degrees Celsius, e.g. 26.4 -> "26.4 °C".
 */
export function formatTemp(n: number): string {
  return `${n.toFixed(1)} °C`;
}
