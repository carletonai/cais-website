import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { DISCORD_URL } from "@/lib/links";

/** What the club is, in one breath, and the two things to do about it. */
export default function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="mx-auto w-full max-w-5xl px-4 pb-12 pt-20 sm:px-6 sm:pb-16 sm:pt-32"
    >
      <h1
        id="hero-title"
        className="text-[min(3rem,15vw)] leading-none sm:text-7xl"
      >
        Carleton AI Society
      </h1>
      <p className="mt-6 max-w-[38ch] text-xl text-muted-foreground">
        A student club for anyone interested in AI. Learn, build projects and
        meet people. No experience needed.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button
          asChild
          className="h-auto max-w-full whitespace-normal sm:h-12 sm:px-7 sm:text-base"
        >
          <a href={DISCORD_URL} target="_blank" rel="noopener noreferrer">
            Join the Discord
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </Button>
        <Button
          asChild
          variant="outline"
          className="h-auto max-w-full whitespace-normal sm:h-12 sm:px-7 sm:text-base"
        >
          <Link to="/events">See events</Link>
        </Button>
      </div>
    </section>
  );
}
