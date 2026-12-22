// Dates are "YYYY-MM-DD" and times "HH:mm", both in Bangladesh time (matches the API).

const dhakaDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Dhaka",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function dhakaToday() {
  return dhakaDate.format(new Date());
}

export function addDays(date: string, days: number) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** "6:30 PM" */
export function formatTime(time: string) {
  const [h, m] = time.split(":").map(Number);
  return `${h! % 12 || 12}:${String(m).padStart(2, "0")} ${h! < 12 ? "AM" : "PM"}`;
}

const parts = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", { timeZone: "UTC", ...options });

/** "Thu, 24 Dec" */
export const formatDate = (date: string) =>
  parts(date, { weekday: "short", day: "numeric", month: "short" });

export const weekday = (date: string) => parts(date, { weekday: "short" });
export const dayOfMonth = (date: string) => parts(date, { day: "numeric" });
export const monthYear = (date: string) => parts(date, { month: "long", year: "numeric" });
