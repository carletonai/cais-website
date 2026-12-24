import { FaLinkedin } from "react-icons/fa";

export interface Member {
  /** A headshot under public/, once one exists. */
  image?: string;
  name: string;
  title: string;
  description?: string;
  linkedinURL?: string;
}

/** The executives as a list: name, role, LinkedIn. */
export function MemberGrid({ members }: { members: Member[] }) {
  return (
    <ul className="grid gap-x-12 sm:grid-cols-2">
      {members
        .filter((member) => member.name)
        .map(({ name, title, image, linkedinURL }) => (
          <li
            key={name + title}
            className="flex min-h-18 items-center gap-4 border-b border-border py-3"
          >
            {image && (
              <img
                src={image}
                alt=""
                loading="lazy"
                className="size-12 rounded-full object-cover"
              />
            )}
            <span className="min-w-0 flex-1">
              <span className="block font-medium">{name}</span>
              <span className="block text-sm text-muted-foreground">
                {title}
              </span>
            </span>
            {linkedinURL && (
              <a
                href={linkedinURL}
                target="_blank"
                rel="noopener noreferrer"
                className="-mr-3 inline-flex size-11 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
              >
                <FaLinkedin aria-hidden="true" className="size-5" />
                <span className="sr-only">
                  {name} on LinkedIn (opens in a new tab)
                </span>
              </a>
            )}
          </li>
        ))}
    </ul>
  );
}
