function getSettings() {
  const root = document.documentElement;
  return {
    locale: root.dataset.language === "km" ? "km-KH" : "en-US",
    dateFormat: root.dataset.dateFormat || "weekday",
    timeFormat: root.dataset.timeFormat || "12h",
    timezone: root.dataset.timezone || "Asia/Phnom_Penh",
  };
}

function parseDate(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatAppDate(value) {
  const date = parseDate(value);
  if (!date) return "—";

  const { locale, dateFormat, timezone } = getSettings();
  if (dateFormat === "weekday") {
    return new Intl.DateTimeFormat(locale, {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone: timezone,
    }).format(date);
  }

  const parts = new Intl.DateTimeFormat(locale, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: timezone,
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value: part }) => [type, part]));

  if (dateFormat === "dd/MM/yyyy") return `${values.day}/${values.month}/${values.year}`;
  if (dateFormat === "MM/dd/yyyy") return `${values.month}/${values.day}/${values.year}`;
  return `${values.year}-${values.month}-${values.day}`;
}

export function formatAppDateTime(value) {
  const date = parseDate(value);
  if (!date) return "—";

  const { locale, timeFormat, timezone } = getSettings();
  return `${formatAppDate(value)} ${new Intl.DateTimeFormat(locale, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: timeFormat === "12h",
    timeZone: timezone,
  }).format(date)}`;
}
