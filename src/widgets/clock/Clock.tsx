import { useNow } from "../../hooks/useNow.ts";
import type { WidgetProps } from "../types.ts";
import { formatDate, formatTime, showsSeconds } from "./format.ts";
import "./clock.css";

/** Large time and date, in the format and locale from the config. */
export function Clock({ config }: WidgetProps) {
  const { format, showDate } = config.clock;
  const now = useNow(showsSeconds(format) ? "second" : "minute");

  return (
    <div className="clock">
      <time className="clock-time" dateTime={now.toISOString()}>
        {formatTime(now, format, config.locale)}
      </time>
      {showDate && (
        <div className="clock-date">{formatDate(now, config.locale)}</div>
      )}
    </div>
  );
}
