import { rowsClass } from "@/components/brand/Section";
import { seasonLabel } from "@/lib/utils";
import { type Member, MemberGrid } from "./MemberCard";

interface OldTeamsRowProps {
  teams: Array<{ year: string; members: Member[] }>;
}

/** Every past executive team, newest first, each folded under its year. */
const OldTeamsRow = ({ teams }: OldTeamsRowProps) => (
  <div className={rowsClass}>
    {teams.map((team, index) => (
      <details key={team.year} id={`team-${team.year}`} open={index === 0}>
        <summary className="min-h-14 cursor-pointer content-center marker:text-muted-foreground">
          <h2 className="inline font-sans text-lg font-medium tracking-normal">
            {seasonLabel(team.year)}
          </h2>
        </summary>
        <div className="mb-8 sm:ml-5">
          <MemberGrid members={team.members} />
        </div>
      </details>
    ))}
  </div>
);

export default OldTeamsRow;
