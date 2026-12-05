/** "2025-03-01" -> "2025-03" (the value format of <input type="month">). */
export function toMonthInput(isoDate: string): string {
  return isoDate.slice(0, 7);
}

/** "2025-03" -> "2025-03-01". */
export function fromMonthInput(month: string): string {
  return `${month}-01`;
}

/** The current month as "YYYY-MM", in local time. */
export function currentMonth(now = new Date()): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

/** "2025-03" -> "2025-04". */
export function nextMonth(month: string): string {
  const [year, m] = month.split('-').map(Number);
  return m === 12 ? `${year + 1}-01` : `${year}-${String(m + 1).padStart(2, '0')}`;
}

/** "2025-03-01" -> "Mar 2025". */
export function formatMonth(isoDate: string, style: 'short' | 'long' = 'short'): string {
  const [year, month] = isoDate.split('-').map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString('en-US', { month: style, year: 'numeric' });
}
