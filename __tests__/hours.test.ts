import { describe, expect, it } from "vitest";
import { formatHours, hoursRows } from "@/lib/hours";
import { HOURS, type Day, type Hours } from "@/lib/site";

const week = (f: (d: Day) => Hours) =>
  Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map((d) => [d, f(d as Day)])) as Record<Day, Hours>;
const h = (open: string, close: string) => ({ open, close });

describe("formatHours", () => {
  it("formats open hours with an en dash and null as Closed", () => {
    expect(formatHours(h("17:00", "21:30"))).toBe("17:00 – 21:30");
    expect(formatHours(null)).toBe("Closed");
  });
});

describe("hoursRows", () => {
  it("joins the real week into five rows", () => {
    expect(hoursRows()).toEqual([
      { days: "Monday", hours: "Closed" },
      { days: "Tue – Thu", hours: "17:00 – 21:30" },
      { days: "Friday", hours: "17:00 – 22:00" },
      { days: "Saturday", hours: "12:30 – 22:00" },
      { days: "Sunday", hours: "12:30 – 21:00" },
    ]);
  });

  it("defaults to HOURS", () => {
    expect(hoursRows()).toEqual(hoursRows(HOURS));
  });

  it("gives one Mon – Sun row when every day is the same", () => {
    expect(hoursRows(week(() => h("12:00", "22:00")))).toEqual([{ days: "Mon – Sun", hours: "12:00 – 22:00" }]);
    expect(hoursRows(week(() => null))).toEqual([{ days: "Mon – Sun", hours: "Closed" }]);
  });

  it("keeps seven full-name rows when the hours alternate", () => {
    const rows = hoursRows(week((d) => (d % 2 ? h("17:00", "22:00") : null)));
    expect(rows.map((r) => r.days)).toEqual([
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
      "Sunday",
    ]);
    expect(rows.map((r) => r.hours)).toEqual([
      "Closed",
      "17:00 – 22:00",
      "Closed",
      "17:00 – 22:00",
      "Closed",
      "17:00 – 22:00",
      "Closed",
    ]);
  });

  it("closes a run that reaches the end of the week", () => {
    const rows = hoursRows(week((d) => (d < 4 ? h("17:00", "22:00") : null)));
    expect(rows).toEqual([
      { days: "Mon – Thu", hours: "17:00 – 22:00" },
      { days: "Fri – Sun", hours: "Closed" },
    ]);
  });

  it("joins a two-day run at the end and keeps a single day at the start", () => {
    const rows = hoursRows(week((d) => (d === 0 ? null : d < 5 ? h("17:00", "22:00") : h("12:00", "23:00"))));
    expect(rows).toEqual([
      { days: "Monday", hours: "Closed" },
      { days: "Tue – Fri", hours: "17:00 – 22:00" },
      { days: "Sat – Sun", hours: "12:00 – 23:00" },
    ]);
  });

  it("does not join days that are equal-looking but not consecutive", () => {
    const rows = hoursRows(week((d) => (d === 0 || d === 6 ? null : h("17:00", "22:00"))));
    expect(rows.map((r) => r.days)).toEqual(["Monday", "Tue – Sat", "Sunday"]);
  });
});
