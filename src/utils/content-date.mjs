/** Accept YAML dates and Obsidian ISO strings without coercing empty values. */
export function normalizeContentDate(value) {
  if (value instanceof Date) return value;
  if (typeof value !== "string") return value;
  const match =
    /^(\d{4})-(\d{2})-(\d{2})(?:T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2}))?$/.exec(
      value
    );
  if (!match) return value;
  if (
    value.includes("T") &&
    (Number(value.slice(11, 13)) > 23 ||
      Number(value.slice(14, 16)) > 59 ||
      Number(value.slice(17, 19)) > 59)
  )
    return value;
  const [, year, month, day] = match;
  const calendar = new Date(
    Date.UTC(Number(year), Number(month) - 1, Number(day))
  );
  if (
    calendar.getUTCFullYear() !== Number(year) ||
    calendar.getUTCMonth() !== Number(month) - 1 ||
    calendar.getUTCDate() !== Number(day)
  )
    return value;
  const date = new Date(
    value.length === 10 ? `${value}T00:00:00+08:00` : value
  );
  return Number.isNaN(date.getTime()) ? value : date;
}

export function formatContentDate(
  value,
  locale = "zh-CN",
  timeZone = "Asia/Shanghai"
) {
  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone,
  }).format(new Date(value));
}

export function isPublished(data, now = Date.now()) {
  const date = normalizeContentDate(data.pubDatetime);
  return (
    data.publish === true &&
    data.draft !== true &&
    date instanceof Date &&
    date.getTime() <= now
  );
}
