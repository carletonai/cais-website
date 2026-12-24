import { useDiscordPresence } from "@/lib/discord";

const number = new Intl.NumberFormat("en-CA");

/** ", 42 online now", once Discord has answered; else nothing. */
export function DiscordPresence() {
  const presence = useDiscordPresence();
  if (!presence) return null;
  return <>, {number.format(presence.online)} online now</>;
}
