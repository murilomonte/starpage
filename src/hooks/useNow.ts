import { useEffect, useState } from "react";

/**
 * The current time, updated at the start of every second or minute so the
 * displayed time changes exactly when the real one does.
 */
export function useNow(precision: "second" | "minute"): Date {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const step = precision === "second" ? 1000 : 60_000;
    let timer: number;

    const schedule = () => {
      const delay = step - (Date.now() % step);
      timer = window.setTimeout(() => {
        setNow(new Date());
        schedule();
      }, delay);
    };

    setNow(new Date());
    schedule();
    return () => window.clearTimeout(timer);
  }, [precision]);

  return now;
}
