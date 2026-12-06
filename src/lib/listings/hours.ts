import type { Hours, Span } from "./types";

// Opening hours come from OpenStreetMap's opening_hours tag. We read the plain
// weekly patterns ("Mo-Fr 09:00-18:00; Sa 10:00-14:00") into a table, along
// with single days of the year that have their own hours ("Dec 25 off").
// Anything seasonal or irregular is kept as written and shown as text, and
// never counts as "open now". Public-holiday rules are left out: holidays may differ.

const DAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
export const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const DAY_SHORT = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const TIME = /^(\d{1,2}):(\d{2})$/;

function clock(text: string): string | null {
  const m = text.trim().match(TIME);
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h > 24 || min > 59 || (h === 24 && min > 0)) return null;
  return `${String(h).padStart(2, "0")}:${m[2]}`;
}

function daysOf(text: string): number[] | null {
  const out = new Set<number>();
  for (const piece of text.split(",")) {
    const part = piece.trim();
    if (!part || part === "PH" || part === "SH") continue;
    const [from, to] = part.split("-").map((x) => DAYS.indexOf(x.trim()));
    if (from < 0 || to === -1) return null;
    if (to === undefined) out.add(from);
    else for (let i = from; ; i = (i + 1) % 7) {
      out.add(i);
      if (i === to) break;
    }
  }
  return [...out];
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEKDAY = "(?:Mo|Tu|We|Th|Fr|Sa|Su|PH|SH)";
const MONTH = `(?:${MONTHS.join("|")})`;
/** "Dec 25", "Dec 24-26", "Dec 24,31", "Dec 25,Dec 26": days of the year, never a season. */
const DATES = new RegExp(`^(${MONTH} \\d{1,2}(?:-\\d{1,2})?(?:,\\s*(?:${MONTH} )?\\d{1,2}(?:-\\d{1,2})?)*)\\s+(.+)$`);

/** "09:00-13:00,14:00-18:00", "off" or "closed" as spans. Null when it is anything else. */
function spansOf(text: string): Span[] | null {
  if (/^(off|closed)$/i.test(text)) return [];
  const spans: Span[] = [];
  for (const range of text.split(",")) {
    const [a, b, extra] = range.split("-");
    const open = clock(a ?? "");
    const close = clock(b ?? "");
    if (!open || !close || extra !== undefined) return null;
    spans.push([open, close]);
  }
  return spans.length ? spans : null;
}

function datesOf(text: string): { month: number; day: number }[] | null {
  const out: { month: number; day: number }[] = [];
  let month = -1;
  for (const piece of text.split(",")) {
    const m = piece.trim().match(new RegExp(`^(${MONTH} )?(\\d{1,2})(?:-(\\d{1,2}))?$`));
    if (!m) return null;
    if (m[1]) month = MONTHS.indexOf(m[1].trim());
    const from = Number(m[2]);
    const to = Number(m[3] ?? m[2]);
    if (month < 0 || from < 1 || to > 31 || to < from) return null;
    for (let day = from; day <= to; day++) out.push({ month: month + 1, day });
  }
  return out;
}

/** Rules are split by semicolons, and by a comma when what follows starts a new set of days ("Mo-Sa 07:00-15:30, Su closed"). */
function rulesOf(text: string): string[] {
  const out: string[] = [];
  for (const piece of text.split(";")) {
    let rule = "";
    for (const part of piece.split(",")) {
      const settled = /\d:\d\d|\b(off|closed)\b/i.test(rule);
      if (rule && settled && new RegExp(`^\\s*${WEEKDAY}\\b`).test(part)) {
        out.push(rule);
        rule = part;
      } else rule = rule ? `${rule},${part}` : part;
    }
    out.push(rule);
  }
  return out.map((r) => r.trim()).filter(Boolean);
}

export function parseOpeningHours(raw: string): Hours {
  const text = raw.trim();
  const asText: Hours = { kind: "text", raw: text };
  if (text === "24/7") return { kind: "weekly", week: DAYS.map(() => [["00:00", "24:00"] as Span]), raw: text };
  const week: Span[][] = DAYS.map(() => []);
  const dates: { month: number; day: number; spans: Span[] }[] = [];
  let any = false;
  for (const rule of rulesOf(text)) {
    const dated = rule.match(DATES);
    if (dated) {
      const days = datesOf(dated[1]);
      const spans = spansOf(dated[2].trim());
      if (!days || !spans) return asText;
      for (const d of days) dates.push({ ...d, spans });
      continue;
    }
    const m = rule.match(new RegExp(`^((?:${WEEKDAY}\\s*[-,]?\\s*)+)?(.*)$`));
    if (!m) return asText;
    const dayText = (m[1] ?? "").trim().replace(/[-,]$/, "");
    const days = dayText ? daysOf(dayText) : [0, 1, 2, 3, 4, 5, 6];
    if (!days) return asText;
    // A rule for public holidays only says nothing about the week.
    if (dayText && !days.length) continue;
    const spans = spansOf(m[2].trim());
    if (!spans) return asText;
    for (const d of days) week[d] = spans;
    any = any || spans.length > 0;
  }
  return any ? { kind: "weekly", week, ...(dates.length ? { dates } : {}), raw: text } : asText;
}

const minutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));

interface Local {
  /** Monday is 0. */
  day: number;
  /** Minutes past midnight. */
  minutes: number;
  month: number;
  date: number;
}

/** The weekday, time and date in a time zone. */
export function localTime(at: Date, timeZone: string): Local {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone, weekday: "short", hour: "2-digit", minute: "2-digit", month: "numeric", day: "numeric", hourCycle: "h23" }).formatToParts(at);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return { day: Math.max(0, DAY_SHORT.indexOf(get("weekday"))), minutes: Number(get("hour")) * 60 + Number(get("minute")), month: Number(get("month")), date: Number(get("day")) };
}

type Weekly = Extract<Hours, { kind: "weekly" }>;

/** The spans for a day: its own if the date has a rule, otherwise the weekday's. */
const spansOn = (hours: Weekly, now: Local): Span[] => hours.dates?.find((d) => d.month === now.month && d.day === now.date)?.spans ?? hours.week[now.day];

/** Whether it is open at a moment. Undefined when we have no hours we can read. */
export function isOpenAt(hours: Hours | undefined, at: Date, timeZone: string): boolean | undefined {
  if (!hours || hours.kind === "text") return undefined;
  return hours.kind === "always" || openAt(hours, localTime(at, timeZone));
}

function openAt(hours: Weekly, now: Local): boolean {
  const today = spansOn(hours, now).some(([o, c]) => {
    const open = minutes(o);
    const close = minutes(c);
    return close > open ? now.minutes >= open && now.minutes < close : now.minutes >= open;
  });
  // Or a span that started yesterday and runs past midnight.
  return today || hours.week[(now.day + 6) % 7].some(([o, c]) => minutes(c) <= minutes(o) && now.minutes < minutes(c));
}

/** "9 am", "7:30 pm", "noon", "midnight" */
export function clockText(t: string): string {
  const total = minutes(t) % (24 * 60);
  if (total === 0) return "midnight";
  if (total === 12 * 60) return "noon";
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h < 12 ? "am" : "pm"}`;
}

const spansText = (spans: Span[]): string => (spans.length ? spans.map(([o, c]) => (o === "00:00" && c === "24:00" ? "All day" : `${clockText(o)} to ${clockText(c)}`)).join(", ") : "Closed");

/** The week as rows, with days that share the same hours grouped: "Monday to Friday", "9 am to 6 pm". */
export function weekRows(hours: Weekly): { days: string; hours: string }[] {
  const rows: { from: number; to: number; text: string }[] = [];
  hours.week.forEach((spans, i) => {
    const text = spansText(spans);
    const last = rows[rows.length - 1];
    if (last && last.text === text) last.to = i;
    else rows.push({ from: i, to: i, text });
  });
  if (rows.length === 1) return [{ days: "Every day", hours: rows[0].text }];
  return rows.map((r) => ({ days: r.from === r.to ? DAY_NAMES[r.from] : r.to - r.from === 1 ? `${DAY_NAMES[r.from]} and ${DAY_NAMES[r.to]}` : `${DAY_NAMES[r.from]} to ${DAY_NAMES[r.to]}`, hours: r.text }));
}

/** Days of the year with their own hours, grouped: "1 January, 1 May and 25 December", "Closed". */
export function dateRows(hours: Weekly): { days: string; hours: string }[] {
  const rows = new Map<string, string[]>();
  for (const d of hours.dates ?? []) {
    const text = spansText(d.spans);
    rows.set(text, [...(rows.get(text) ?? []), `${d.day} ${MONTH_NAMES[d.month - 1]}`]);
  }
  return [...rows].map(([text, days]) => ({ days: days.length > 1 ? `${days.slice(0, -1).join(", ")} and ${days[days.length - 1]}` : days[0], hours: text }));
}

/** One line for a list: today's hours. */
export function todayText(hours: Hours | undefined, at: Date, timeZone: string): string | undefined {
  if (!hours) return undefined;
  if (hours.kind === "always") return "Always open";
  if (hours.kind === "text") return undefined;
  const spans = spansOn(hours, localTime(at, timeZone));
  return spans.length ? `Today: ${spansText(spans).toLowerCase()}` : "Closed today";
}
