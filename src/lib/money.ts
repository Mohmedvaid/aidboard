/** Whole-dollar award amounts, grouped, never fractional cents. */
export function formatMoney(amount: number): string {
  return `$${Math.round(amount).toLocaleString('en-US')}`;
}
