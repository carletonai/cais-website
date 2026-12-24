import { Section } from "@/components/brand/Section";
import { Lightbox } from "@/components/Lightbox";
import { type ClubEvent, posterThumb } from "@/lib/events";

/**
 * Pictures from the event, under its page: a grid of the 600px copies, each
 * opening at full size over the page.
 */
export function EventPhotos({ event }: { event: ClubEvent }) {
  const photos = event.photos ?? [];
  if (photos.length === 0) return null;

  return (
    <Section title="Photos" headingId="event-photos">
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {photos.map((photo, i) => (
          <li key={photo.src}>
            <Lightbox
              src={photo.src}
              alt={photo.alt}
              title={`${event.title}, photo ${i + 1} of ${photos.length}`}
              openLabel={`Enlarge photo: ${photo.alt}`}
              closeLabel="Close photo"
              fromScale={0.3}
              className="rounded-lg"
            >
              <img
                src={posterThumb(photo.src)}
                alt={photo.alt}
                width={photo.width}
                height={photo.height}
                loading="lazy"
                decoding="async"
                className="block aspect-[4/3] h-auto w-full object-cover"
              />
            </Lightbox>
          </li>
        ))}
      </ul>
    </Section>
  );
}
