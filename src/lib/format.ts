const DAY = 24 * 60 * 60 * 1000;

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" }).format(new Date(value));
}

export function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

/** Calendar days since the date, so a request sent last night counts as one day. */
export function formatAge(value: string, now = new Date()) {
  const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const days = Math.round((startOfDay(now) - startOfDay(new Date(value))) / DAY);
  return days <= 0 ? "Hari ini" : `${days} hari`;
}
