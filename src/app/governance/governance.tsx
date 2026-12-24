import { PageHeader } from "@/components/brand/PageHeader";
import { Section, actionClass, rowsClass } from "@/components/brand/Section";
import { CONSTITUTION_URL } from "@/lib/links";

const ROLES = [
  ["President", "Leads the club and represents it to the university."],
  ["VP Academics", "Plans and runs the workshops."],
  ["VP Community", "Looks after members and social media."],
  ["VP Events", "Organizes every event, from the room to the day itself."],
  ["VP Finance", "Manages the budget and applies for funding."],
  ["VP Projects/Technology", "Leads the club's projects and runs its website."],
];

const Governance = () => (
  <>
    <PageHeader
      title="Governance"
      lede="Six executives run the club, each with one area to look after."
    />
    <Section>
      <dl className={rowsClass}>
        {ROLES.map(([title, does]) => (
          <div
            key={title}
            className="grid gap-x-6 gap-y-1 py-4 sm:grid-cols-[14rem_1fr]"
          >
            <dt className="font-medium">{title}</dt>
            <dd className="text-muted-foreground">{does}</dd>
          </div>
        ))}
      </dl>
      <a href={CONSTITUTION_URL} className={`${actionClass} mt-6`}>
        Read the constitution (PDF)
      </a>
    </Section>
  </>
);

export default Governance;
