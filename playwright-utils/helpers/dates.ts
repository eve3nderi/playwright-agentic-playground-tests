// A date in next month as YYYY-MM-DD (local time): always in the future, whatever today is.
export function nextMonthIsoDate(day: number): string {
  const now = new Date();
  const date = new Date(now.getFullYear(), now.getMonth() + 1, day);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${String(day).padStart(2, '0')}`;
}
