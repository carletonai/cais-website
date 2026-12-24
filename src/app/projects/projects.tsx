import { Link } from "react-router";
import { PageHeader } from "@/components/brand/PageHeader";
import { Section, rowsClass } from "@/components/brand/Section";
import projectsData from "@/data/projects.json";

interface Project {
  id?: string;
  title: string;
  status?: string;
  /** When it ran, e.g. "Fall 2019". */
  period?: string;
  /** Set for projects built at a CAIS hackathon, naming which one. */
  hackathon?: string;
  /** One sentence. */
  description: string;
  link?: string;
  /** For search and the terminal; not shown here. */
  tags?: string[];
}

const projects = projectsData.projects as Project[];
const club = projects.filter((project) => !project.hackathon);
const isActive = (project: Project) => project.status === "Active Project";

const SECTIONS = [
  {
    id: "club-projects",
    title: "Working on now",
    projects: club.filter(isActive),
  },
  {
    id: "past-projects",
    title: "Past projects",
    projects: club.filter((project) => !isActive(project)),
  },
  {
    id: "hackathon-projects",
    title: "Winners of our hackathons",
    projects: projects.filter((project) => project.hackathon),
  },
].filter((section) => section.projects.length > 0);

const linkClass =
  // The pseudo-element makes a finger-sized target without moving anything.
  "relative after:absolute after:inset-x-0 after:-inset-y-3 underline decoration-input underline-offset-4 hover:decoration-foreground";

const ProjectTitle = ({ title, link }: Project) =>
  link?.startsWith("/") ? (
    <Link to={link} className={linkClass}>
      {title}
    </Link>
  ) : link ? (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      className={linkClass}
    >
      {title}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  ) : (
    title
  );

const ProjectsPage = () => (
  <>
    <PageHeader title="Projects" />
    {SECTIONS.map((section) => (
      <Section key={section.id} title={section.title} headingId={section.id}>
        <ul className={rowsClass}>
          {section.projects.map((project) => (
            <li
              key={project.id ?? project.title}
              className="grid gap-x-6 gap-y-1 py-4 sm:grid-cols-[1fr_auto]"
            >
              <h3 className="font-sans text-base font-medium tracking-normal">
                <ProjectTitle {...project} />
              </h3>
              <p className="text-sm text-muted-foreground sm:row-span-2 sm:text-right">
                {project.hackathon
                  ? `${project.status}, ${project.period}`
                  : project.period}
              </p>
              <p className="mt-0 text-muted-foreground">
                {project.description}
              </p>
            </li>
          ))}
        </ul>
      </Section>
    ))}
  </>
);

export default ProjectsPage;
