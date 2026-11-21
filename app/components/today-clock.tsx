"use client";

import { useEffect, useState } from "react";

const dateFormat = new Intl.DateTimeFormat("fa-IR", {
  calendar: "persian",
  weekday: "long",
  day: "numeric",
  month: "long",
});
const timeFormat = new Intl.DateTimeFormat("fa-IR", {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export function TodayClock() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <p className="today">
      {now && (
        <>
          <time className="today-date" dateTime={now.toISOString()}>{dateFormat.format(now)}</time>
          <time className="today-time" dateTime={now.toISOString()}>{timeFormat.format(now)}</time>
        </>
      )}
    </p>
  );
}
