import { Button } from "@/components/ui/button";
import { type ClubEvent, postLink, resourceLinks, rsvpFor } from "@/lib/events";
import { cn } from "@/lib/utils";

export function RsvpButton({
  event,
  now,
  className,
}: {
  event: ClubEvent;
  now: Date;
  className?: string;
}) {
  const rsvp = rsvpFor(event, now);
  if (!rsvp) return null;
  return (
    <Button asChild className={className}>
      <a href={rsvp.href} target="_blank" rel="noopener noreferrer">
        {rsvp.label}
        <span className="sr-only"> for {event.title} (opens in a new tab)</span>
      </a>
    </Button>
  );
}

/**
 * Code, notebooks, recordings and event pages, labelled by where they go;
 * `withPost` adds the Instagram post it was announced in.
 */
export function ResourceLinks({
  event,
  withPost = false,
  className,
}: {
  event: ClubEvent;
  withPost?: boolean;
  className?: string;
}) {
  const post = withPost ? postLink(event) : null;
  const links = post ? [...resourceLinks(event), post] : resourceLinks(event);
  if (links.length === 0) return null;
  return (
    <ul className={cn("flex flex-wrap gap-2", className)}>
      {links.map((link) => (
        <li key={link.kind}>
          <Button asChild variant="outline" size="sm">
            <a href={link.href} target="_blank" rel="noopener noreferrer">
              {link.label}
              <span className="sr-only">
                {" "}
                for {event.title} (opens in a new tab)
              </span>
            </a>
          </Button>
        </li>
      ))}
    </ul>
  );
}
