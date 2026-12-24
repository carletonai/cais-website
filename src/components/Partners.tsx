import { Section } from "@/components/brand/Section";
import { type Partner, partnerInitials, partners } from "@/lib/partners";

const markClass =
  "flex size-14 items-center justify-center rounded-lg sm:size-16";

/** A partner's logo, or its initials until there is one. */
function PartnerMark({ partner }: { partner: Partner }) {
  return partner.logo ? (
    <img
      src={partner.logo}
      alt={partner.name}
      width={96}
      height={96}
      loading="lazy"
      decoding="async"
      className={`${markClass} bg-white object-contain`}
    />
  ) : (
    <span
      role="img"
      aria-label={partner.name}
      className={`${markClass} border border-border text-sm font-medium`}
    >
      {partnerInitials(partner.name)}
    </span>
  );
}

/** The organizations the club has run events with: their logos, linked. */
export function Partners() {
  if (partners.length === 0) return null;

  return (
    <Section id="partners" title="Partners" headingId="partners-heading">
      <ul className="flex flex-wrap gap-3">
        {partners.map((partner) => (
          <li key={partner.id} title={partner.name}>
            {partner.url ? (
              <a
                href={partner.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block transition-opacity hover:opacity-75"
              >
                <PartnerMark partner={partner} />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : (
              <PartnerMark partner={partner} />
            )}
          </li>
        ))}
      </ul>
    </Section>
  );
}
