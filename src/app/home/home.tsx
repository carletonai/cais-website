import Hero from "../../components/Hero";
import { RecentEvents } from "../../components/RecentEvents";
import { NextUp } from "../../components/events/NextUp";
import { Partners } from "../../components/Partners";

/** What the club is, what is on next, what it has done lately, and with whom. */
const HomePage = () => (
  <>
    <Hero />
    <NextUp />
    <RecentEvents />
    <Partners />
  </>
);

export default HomePage;
