"use client";

import { useEffect, useState } from "react";
import { formatHours, londonClock } from "@/lib/hours";
import { DAY_NAMES, HOURS, type Day } from "@/lib/site";
import s from "./ContactPage.module.css";

/** The week's opening hours, a row a day, with today marked.
    The page is static, so "today" is only known in the browser: the server render is the
    plain timetable and the mark appears once the page has loaded (and moves at midnight). */
export function OpenToday() {
  const [today, setToday] = useState<Day | null>(null);

  useEffect(() => {
    const tick = () => setToday(londonClock(new Date()).day);
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, []);

  return (
    <dl className={s.hours}>
      {DAY_NAMES.map((name, i) => {
        const isToday = i === today;
        return (
          <div key={name} className={s.hoursRow} data-today={isToday || undefined}>
            <dt>
              {name}
              {isToday && <span className={s.todayChip}>Today</span>}
            </dt>
            <dd>{formatHours(HOURS[i as Day])}</dd>
          </div>
        );
      })}
    </dl>
  );
}
