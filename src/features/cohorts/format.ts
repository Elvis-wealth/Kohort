const WAT_TIME_ZONE = "Africa/Lagos";

const WAT_DATE_PART_FORMATTER = new Intl.DateTimeFormat("en-GB", {
  timeZone: WAT_TIME_ZONE,
  weekday: "short",
  day: "numeric",
  month: "short",
});

const WAT_TIME_PART_FORMATTER = new Intl.DateTimeFormat("en-US", {
  timeZone: WAT_TIME_ZONE,
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

const WAT_FULL_DATE_FORMATTER = new Intl.DateTimeFormat("en-GB", {
  timeZone: WAT_TIME_ZONE,
  day: "numeric",
  month: "short",
  year: "numeric",
});

function toDate(value: Date | string): Date {
  return typeof value === "string" ? new Date(value) : value;
}

export function formatNairaFromKobo(kobo: number): string {
  const rounded = Math.round(kobo);
  const sign = rounded < 0 ? "-" : "";
  const abs = Math.abs(rounded);
  const naira = Math.trunc(abs / 100);
  const remainder = abs % 100;
  const whole = naira.toLocaleString("en-NG");

  if (remainder === 0) {
    return `${sign}₦${whole}`;
  }

  return `${sign}₦${whole}.${String(remainder).padStart(2, "0")}`;
}

export function formatWatDateTime(utcDate: Date | string): string {
  const date = toDate(utcDate);
  const datePart = WAT_DATE_PART_FORMATTER.format(date);
  const timePart = WAT_TIME_PART_FORMATTER.format(date);
  return `${datePart} · ${timePart} WAT`;
}

export function formatWatDate(utcDate: Date | string): string {
  return WAT_FULL_DATE_FORMATTER.format(toDate(utcDate));
}
