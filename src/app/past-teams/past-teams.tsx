import { PageHeader } from "@/components/brand/PageHeader";
import { Section } from "@/components/brand/Section";
import OldTeamsRow from "@/components/OldTeamsRow";
import oldTeamsData from "@/data/old-teams.json";

const PastTeamsPage = () => (
  <>
    <PageHeader title="Past teams" />
    <Section>
      <OldTeamsRow teams={oldTeamsData.teams} />
    </Section>
  </>
);

export default PastTeamsPage;
