import { Lightbox } from "@/components/Lightbox";
import type { ClubEvent } from "@/lib/events";

/**
 * The poster on an event's page, whole and at its own aspect ratio. Clicking
 * it shows it alone over the page, as large as the screen allows. Events that
 * never had a poster show nothing.
 */
export function EventPoster({ event }: { event: ClubEvent }) {
  const { poster, posterWidth, posterHeight, title } = event;
  if (!poster) return null;

  return (
    <Lightbox
      src={poster}
      alt={`Poster for ${title}`}
      title={title}
      openLabel={`Enlarge poster for ${title}`}
      closeLabel="Close poster"
      className="rounded-lg border border-border"
    >
      <img
        src={poster}
        alt={`Poster for ${title}`}
        width={posterWidth}
        height={posterHeight}
        fetchPriority="high"
        decoding="async"
        className="block h-auto w-full"
      />
    </Lightbox>
  );
}
