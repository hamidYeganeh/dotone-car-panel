const arrivalTimeFormat = new Intl.DateTimeFormat("fa-IR", {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: "UTC",
});

export function ArrivalTime({ value }: { value: string }) {
  return (
    <time className="arrival-clock" dateTime={value} dir="ltr">
      {arrivalTimeFormat.format(new Date(`2000-01-01T${value}:00Z`))}
    </time>
  );
}
