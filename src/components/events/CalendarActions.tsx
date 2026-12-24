import { useState } from "react";
import { rowsClass } from "@/components/brand/Section";
import { Button, type ButtonProps } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { type ClubEvent, eventPath, formatWhen } from "@/lib/events";
import {
  googleCalendarUrl,
  icsPath,
  outlookCalendarUrl,
} from "@/lib/shared/ics.js";
import { cn } from "@/lib/utils";

/**
 * Every choice is a link, which Radix skips when it picks what to focus, so a
 * dialog opened with the keyboard started on its last button, "Copy link",
 * off the bottom of a phone screen. Start on the dialog itself: its title and
 * description are read first, and Tab reaches the first choice.
 */
const startOnDialog = (e: Event) => {
  e.preventDefault();
  (e.currentTarget as HTMLElement | null)?.focus();
};

/** A row in the calendar dialog. */
function Choice({
  href,
  external = false,
  title,
  detail,
}: {
  href: string;
  external?: boolean;
  title: string;
  detail?: string;
}) {
  return (
    <li>
      <a
        href={href}
        {...(external && { target: "_blank", rel: "noopener noreferrer" })}
        className="flex min-h-14 flex-col justify-center py-3 hover:underline hover:underline-offset-4"
      >
        <span className="font-medium">{title}</span>
        {detail && (
          <span className="text-sm text-muted-foreground">{detail}</span>
        )}
        {external && <span className="sr-only"> (opens in a new tab)</span>}
      </a>
    </li>
  );
}

/** Add one event to a calendar: a file for most apps, or Google/Outlook.com. */
export function AddToCalendarButton({
  event,
  variant = "outline",
  className,
}: {
  event: ClubEvent;
  variant?: ButtonProps["variant"];
  className?: string;
}) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant={variant} className={className}>
          Add to calendar
        </Button>
      </DialogTrigger>
      <DialogContent
        onOpenAutoFocus={startOnDialog}
        className="max-h-[90dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto"
      >
        <DialogTitle className="pr-10 text-2xl">
          Add to your calendar
        </DialogTitle>
        <DialogDescription className="mb-5 mt-2">
          {event.title}: {formatWhen(event, { year: true })}
        </DialogDescription>
        <ul className={rowsClass}>
          <Choice
            href={icsPath(event)}
            title="Apple Calendar, Outlook or other apps"
            detail="Downloads an .ics file"
          />
          <Choice
            href={googleCalendarUrl(event)}
            external
            title="Google Calendar"
          />
          <Choice
            href={outlookCalendarUrl(event)}
            external
            title="Outlook.com"
          />
        </ul>
      </DialogContent>
    </Dialog>
  );
}

/** Shares the event's page: the phone's share sheet, or a copied link. */
export function ShareButton({
  event,
  variant = "outline",
  className,
}: {
  event: ClubEvent;
  variant?: ButtonProps["variant"];
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const url = `${window.location.origin}${eventPath(event)}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: event.title,
          text: `${event.title}: ${formatWhen(event)}`,
          url,
        });
      } catch {
        // Dismissed share sheets reject; nothing to do.
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <>
      <Button
        variant={variant}
        className={cn(className)}
        onClick={share}
        aria-label={`Share ${event.title}`}
      >
        {copied ? "Link copied" : "Share"}
      </Button>
      <span role="status" className="sr-only">
        {copied ? "Link to the event copied" : ""}
      </span>
    </>
  );
}
