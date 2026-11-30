import { DAY_NAMES, HOURS, type Day, type Hours } from "./site";

export type OpenState =
  | { state: "open"; detail: string }
  | { state: "soon"; detail: string }
  | { state: "closed"; detail: string };

/** Minutes before closing when "Open now" becomes "Closing soon". */
export const SOON_MINUTES = 60;

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

/** The weekday (Mon = 0) and minutes past midnight in London for an instant. */
export function londonClock(now: Date): { day: Day; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const day = (["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(get("weekday")) as Day);
  return { day, minutes: Number(get("hour")) * 60 + Number(get("minute")) };
}

/** The next opening after `day` at `minutes`, phrased for people: "opens today 17:00", "opens Tue 17:00". */
function nextOpening(day: Day, minutes: number, hours: Record<Day, Hours>): string {
  for (let step = 0; step < 8; step++) {
    const d = ((day + step) % 7) as Day;
    const h = hours[d];
    if (!h) continue;
    if (step === 0 && minutes >= toMinutes(h.open)) continue;
    const when = step === 0 ? "today" : step === 1 ? "tomorrow" : DAY_NAMES[d].slice(0, 3);
    return `opens ${when} ${h.open}`;
  }
  return "check our hours";
}

/** Open, closing soon or closed, with the next change, for a given instant. */
export function openState(now: Date, hours: Record<Day, Hours> = HOURS): OpenState {
  const { day, minutes } = londonClock(now);
  const today = hours[day];
  if (today) {
    const open = toMinutes(today.open);
    const close = toMinutes(today.close);
    if (minutes >= open && minutes < close) {
      return close - minutes <= SOON_MINUTES
        ? { state: "soon", detail: `closes at ${today.close}` }
        : { state: "open", detail: `until ${today.close}` };
    }
  }
  return { state: "closed", detail: nextOpening(day, minutes, hours) };
}

/** "17:00 – 21:30" or "Closed". */
export const formatHours = (h: Hours) => (h ? `${h.open} – ${h.close}` : "Closed");

/** The week as rows for a timetable, with runs of days that keep the same hours joined:
    Monday Closed, Tue – Thu 17:00 – 21:30, Friday … A single day keeps its full name. */
export function hoursRows(hours: Record<Day, Hours> = HOURS): { days: string; hours: string }[] {
  const rows: { days: string; hours: string }[] = [];
  let start = 0;
  for (let d = 1; d <= 7; d++) {
    if (d < 7 && formatHours(hours[d as Day]) === formatHours(hours[start as Day])) continue;
    const end = d - 1;
    rows.push({
      days: start === end ? DAY_NAMES[start] : `${DAY_NAMES[start].slice(0, 3)} – ${DAY_NAMES[end].slice(0, 3)}`,
      hours: formatHours(hours[start as Day]),
    });
    start = d;
  }
  return rows;
}
