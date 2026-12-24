import { DiscordPresence } from "@/components/DiscordPresence";
import { NewsletterForm } from "@/components/NewsletterForm";
import { PageHeader } from "@/components/brand/PageHeader";
import { Section, rowsClass } from "@/components/brand/Section";
import { NEWSLETTER_USERNAME, SOCIAL_LINKS } from "@/lib/links";

const ContactPage = () => (
  <>
    <PageHeader title="Contact" lede="Join us on Discord, or send an email." />
    <Section>
      <ul className={rowsClass}>
        {SOCIAL_LINKS.map(({ label, handle, url }) => {
          const external = !url.startsWith("mailto:");
          return (
            <li key={url}>
              <a
                href={url}
                {...(external && {
                  target: "_blank",
                  rel: "noopener noreferrer",
                })}
                className="group grid gap-x-6 py-4 sm:grid-cols-[10rem_1fr]"
              >
                <span className="font-medium group-hover:underline group-hover:underline-offset-4">
                  {label}
                </span>
                <span className="text-muted-foreground">
                  {handle}
                  {label === "Discord" && <DiscordPresence />}
                </span>
                {external && (
                  <span className="sr-only"> (opens in a new tab)</span>
                )}
              </a>
            </li>
          );
        })}
      </ul>
      {NEWSLETTER_USERNAME && (
        <NewsletterForm username={NEWSLETTER_USERNAME} className="mt-14" />
      )}
    </Section>
  </>
);

export default ContactPage;
