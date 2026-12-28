export function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export function addDaysISO(days: number, from = new Date()) {
  const date = new Date(from);
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

export function formatDate(value?: string | Date | null) {
  if (!value) return "Sin fecha";
  const date = typeof value === "string" ? new Date(`${value}T00:00:00`) : value;
  return new Intl.DateTimeFormat("es-MX", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatDateTime(value?: Date | string | null) {
  if (!value) return "Sin fecha";
  const date = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("es-MX", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function daysBetween(start?: string | null, end?: string | null) {
  if (!start) return null;
  const from = new Date(`${start}T00:00:00`);
  const to = end ? new Date(`${end}T00:00:00`) : new Date();
  return Math.max(0, Math.round((to.getTime() - from.getTime()) / 86400000));
}

export function hoursFromMinutes(minutes: number) {
  return Math.round((minutes / 60) * 10) / 10;
}

export function formatDuration(minutes: number) {
  if (minutes <= 0) return "0 min";
  if (minutes < 60) return `${minutes} min`;
  return `${hoursFromMinutes(minutes)} h`;
}

export function quadrantLabel(urgent: boolean, important: boolean) {
  if (urgent && important) return "Hacer ahora";
  if (!urgent && important) return "Planear";
  if (urgent && !important) return "Delegar o acotar";
  return "Después";
}
