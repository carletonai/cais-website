import { Link } from "react-router";
import { PageHeader } from "@/components/brand/PageHeader";
import { Section, actionClass } from "@/components/brand/Section";
import { MemberGrid } from "@/components/MemberCard";
import teamData from "@/data/team.json";

const TeamPage = () => (
  <>
    <PageHeader title="Team" />
    <Section>
      <MemberGrid members={teamData.members} />
      <Link to="/team/past" className={`${actionClass} mt-6`}>
        Past teams
      </Link>
    </Section>
  </>
);

export default TeamPage;
