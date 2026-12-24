import { type ClubEvent, formatDateRange, formatTimeRange } from "@/lib/events";
import { cn } from "@/lib/utils";

type EventMetaProps = {
  event: Pick<ClubEvent, "date" | "time" | "location" | "endDate">;
  /** Add the year, for events outside the current season. */
  withYear?: boolean;
  className?: string;
};

/** When and where, as plain lines of text. */
export function EventMeta({
  event,
  withYear = false,
  className,
}: EventMetaProps) {
  const time = formatTimeRange(event.time);
  return (
    <ul className={cn("space-y-1", className)}>
      <li>
        <span className="sr-only">Date: </span>
        <time dateTime={event.date}>
          {formatDateRange(event, { year: withYear })}
        </time>
      </li>
      {time && (
        <li>
          <span className="sr-only">Time: </span>
          <span>{time}</span>
        </li>
      )}
      {event.location && (
        <li>
          <span className="sr-only">Place: </span>
          <span>{event.location}</span>
        </li>
      )}
    </ul>
  );
}
