## Tech Stack

- **Framework**: Vite + React + TypeScript
- **Styling**: TailwindCSS
- **Package Manager**: pnpm
- **Deployment**: Vercel (every push to `master` deploys)
- **CI/CD**: GitHub Actions

## Prerequisites

- Node.js 24.11 or later (or 22.22 or later in the 22 line)
- pnpm 10 or later, which switches itself to the version in `packageManager`.
  It is required, not just recommended: npm and yarn ignore the lockfile, the
  `pnpm.overrides` security pins and the install guards in `pnpm-workspace.yaml`.

## Getting Started

1. Clone the repository:

```bash
git clone https://github.com/carletonai/cais-website.git
cd cais-website
```

2. Install dependencies:

```bash
pnpm install
```

3. Run the development server:

```bash
pnpm dev
```

Open [http://localhost:5173](http://localhost:5173) with your browser to see the result.

## Development Guidelines

- **Branch Naming Convention**:

  - Features: `feature/name`
  - Bugfixes: `bugfix/name`
  - Upgrade: `upgrade/name`

- **Branching Strategy**:

  - Main branch: Protected, requires pull request reviews
  - Feature branches: Created for specific features or sections
    - `feature/setup-initial-routes`: Initial page structure and routing
    - `feature/hero-section`: Hero section development
  - Create new feature branches for major components or sections
  - Keep changes focused and atomic

- **Code Quality**:
  - ESLint for code linting
  - Prettier for code formatting
  - Jest for testing

- **Forced dependency versions**:
  - `pnpm.overrides` in `package.json` lifts glob to 14.0.9+ and minimatch
    to 11.0.25+: glob 14.0.9 is the first release patched for
    GHSA-c2rc-mfgr-7g6v and everything before it, and minimatch 11.0.25 for
    GHSA-p9q2-3w37-w9wr and everything before it. Jest and
    babel-plugin-istanbul's test-exclude still ask for older versions.
    Dependabot does not raise an override, so a new advisory for glob or
    minimatch shows up as an alert with no pull request: raise the override
    by hand. Drop each override once those packages require the patched
    versions themselves. glob also bundles its own copy of minimatch, which
    neither the override nor Dependabot sees; it only ever matches this
    repository's own Jest config.
  - Two more glob advisories, GHSA-ph72-6qx5-m2gq and GHSA-w4g8-mp59-hhc3,
    are fixed only in glob 15 (15.0.5 and 15.0.14). Neither matters here: one
    needs `includeChildMatches: false`, which nothing sets, and the other a
    custom ignore object, where test-exclude passes plain patterns. As a
    major, 15.0.14 waits until it is 14 days old, on January 8, 2027.
  - The same overrides lift parse5 to 8.1.1+, the first release patched for
    GHSA-wp8c-jm64-5g84. jest-environment-jsdom's jsdom 26 and `@types/jsdom`
    still ask for parse5 7, which has no patched release. parse5 8 ships only
    ES modules, which jsdom can `require()` on the Node versions `engines`
    allows. Only the tests' own markup goes through it. Drop the override
    once jest-environment-jsdom moves to a jsdom that asks for parse5 8.
  - `@istanbuljs/load-nyc-config>js-yaml` gives babel-plugin-istanbul's
    config loader the js-yaml 4.3.3 that `@eslint/eslintrc` and cosmiconfig
    already use, in place of the ^3.13.1 it asks for, so the lockfile holds
    one js-yaml. It only calls `load()`, which js-yaml 4 keeps. It is not a
    security pin: js-yaml 3.15.3, inside that range, has the same fixes, so
    the override can be dropped at any time (the lockfile then adds js-yaml
    3.15.3, argparse 1, esprima and sprintf-js).
  - TypeScript stays on 6.x, and Dependabot skips its major updates, until a
    typescript-eslint release supports TypeScript 7.
  - deepmerge, which Jest's config loader uses, has a low-severity advisory
    (GHSA-gcqx-w48m-w2h4) with no patched release. It only ever merges this
    repository's own Jest config.

- **Updating dependencies by hand**: Dependabot waits until a release is 7
  days old (14 for a major) before proposing it, and resolves
  `pnpm-lock.yaml` under the same limit: while the lockfile holds anything
  younger, its updates fail with "update_not_possible" until that version
  turns 7 days old. `pnpm-workspace.yaml` holds `pnpm add` and `pnpm update`
  to only a day, so give them Dependabot's limit when you change the lockfile
  yourself:

  ```bash
  pnpm add <package>@<version> --config.minimum-release-age=10080
  ```

## Available Scripts

```bash
pnpm dev           # Start development server
pnpm build         # Build for production and prerender every page
pnpm serve         # Serve the production build
pnpm test          # Run tests
pnpm test:contrast # Audit colour contrast against WCAG AAA (needs a dev server)
pnpm check         # Typecheck, lint and check formatting, as CI does
pnpm fix           # Fix lint and formatting
```

## How pages are built

`pnpm build` renders every page with React at build time
(`src/entry-server.tsx`) and writes the result into that page's HTML, so
search engines and link previews get the content and links without running
JavaScript. In the browser, `src/main.tsx` then adopts that HTML instead of
rendering it again (hydration). That only works if a component's first render
in the browser produces exactly what it produced at build time:

- Read the time with `useNow()`, never `new Date()` while rendering. The page
  clock starts at the build time and catches up to the real time right after
  the page loads.
- Words relative to now ("Happening now") wait for
  `useClockSettled()`: until then the page shows the date instead, since HTML
  built days ago would get them wrong. Something that should not move once
  the page is open (the calendar's opening month) reads `useOpenedAt()`.
- A live region (`aria-live`, `role="status"`) turns on with
  `useLiveRegions()`, so the clock catching up as the page loads is not
  announced.
- Work out "today" or "this year" in Ottawa time (`clubToday(now)` in
  `src/lib/events.ts`). The build machine runs in UTC and visitors can be
  anywhere.
- Spell out month and day names (`MONTHS`, `DAYS`) instead of using
  `Intl`/`toLocaleString`, whose output differs between Node and browsers.
- Read `window`, `localStorage`/`sessionStorage` or media queries in an effect,
  not during render.

If they differ, React throws the prerendered page away and renders it again
from scratch: the page still works, but there's a flash and an error in the
console. `pnpm build` fails if a page's prerendered body is missing or shows
the loading spinner.

Old and id-only event links (`/events/13`) are rewritten by `vercel.json` to
`app-shell.html`, the home page's head with an empty `#root`: the app renders
them from scratch and settles on the event's current address.

## Accessibility

The site targets **WCAG 2.2 Level AAA** for contrast: 7:1 for body text, 4.5:1
for large text (>=24px, or >=18.66px bold). The one exception is the brand-red
text colour (`primary`), which is held to **AA** (4.5:1, 3:1 large): no red that
still looks red can reach 7:1 on the site's near-black background.

The same colours sit on several surfaces (the page, pop-ups, buttons, hover
fills), so reading Tailwind classes is not enough to know the contrast.
`pnpm test:contrast` measures it from rendered pixels instead: with
artwork (SVG, images, video, canvas) hidden, it screenshots each screenful
twice (once as is, once with glyphs made transparent), diffs the two to find
the pixels each glyph covers, and evaluates the specified text colour against
the real backdrop at those pixels.

```bash
pnpm dev &                       # the audit drives a running dev server
pnpm test:contrast --base http://localhost:5173 --width 1280
pnpm test:contrast --base http://localhost:5173 --width 375   # mobile layout
```

It needs Playwright's chromium (`npx playwright install chromium`); set
`PLAYWRIGHT_CHROMIUM_PATH` to reuse a browser you already have. The script exits
non-zero when anything fails, so it can gate CI.

Two reds keep this working, and they are not interchangeable:

- `primary` is the brand red as **ink**: lifted just enough to clear 4.5:1 on
  every surface. Use it for text and dots.
- `brand` is the brand red as a **fill**: solid buttons and events on the
  calendar. It is dark enough that white on top of it clears 7:1. A saturated
  red cannot do both jobs at once on a near-black ground.

Putting text on `bg-primary` is what makes pages unreadable.

## Keeping it simple

The site is deliberately plain, so that a page can be taken in at a glance.
When adding something:

- Say it once. A heading does not need a label above it or a sentence under it
  repeating it.
- Use a list of rows between thin lines (`rowsClass` in
  `src/components/brand/Section.tsx`), not boxes or cards.
- Red is for the one main button on a page and for events on the calendar.
- Two typefaces, in normal sentence case: Space Grotesk for headings, Inter for
  the rest. IBM Plex Mono is for the CAIS Terminal only.
- One sentence per project, and no more than the menu's four links at the top.

## Adding an event

Events live in `src/data/events.json`; the newest go at the end.

- `time`: write `"6:00 PM - 7:00 PM"` (or a start time alone, `"6:00 PM"`). The
  site turns that into exact Ottawa times for "happening now" and
  calendar files. Anything else (`""`, `"TBA"`) is shown as written and treated
  as an all-day event.
- `endDate`: only for events that run over several days (a competition, a
  weekend hackathon): the last day, `YYYY-MM-DD`. The event then shows as a date
  range and spans those days in calendars.
- `season`: only when an event counts toward another academic year than the
  one its date falls in (September to August), such as a summer event that
  belongs with the year it opens: `"2026–27"`, with an en dash. It may only be
  the date's own year or the next one; the tests check.
- `id`: never reuse or change one. Each event's page lives at
  `/events/<id>-<title>` (e.g. `/events/66-intro-to-agentic-ai`), and that link
  ends up in chats and calendars; the id is what keeps it working if the title
  changes.
- `poster`: put the image in `public/assets/events/` (about 1236px wide, JPEG),
  and record its pixel size as `posterWidth` and `posterHeight` so the page
  can hold its space while it loads; the build fails if they are missing or
  wrong. Save a 600px-wide copy beside it as `<name>-600.jpg` for the home
  page (the tests check it is there), for example with
  `convert poster.jpg -resize 600x -quality 82 -strip poster-600.jpg`.
  Images must be on this site: the production CSP blocks any other origin.
- `photos`: pictures from the event itself, shown in a grid under its page.
  Each is `{ "src", "width", "height", "alt" }`: a JPEG in a folder of its own
  under `public/assets/events/`, with a 600px copy beside it as for posters,
  and `alt` saying what the photo shows. The build fails if a size is wrong or
  `alt` is empty.
- `instagram`: the post the event was announced in, linked from its page. The
  Instagram sync fills it in, and skips any post an event already links.
- `rsvpLink`, `materials`, `recording`, `page`: https links. They show up on the
  event's page with labels like "Code on GitHub" or "Register on Luma".

The build writes a page, a link preview (using the poster) and an `.ics` file
for every event, plus `/events.ics`, the calendar people subscribe to.

## Adding an event from GitHub

The same thing without touching a file: open a **New event** issue
(Issues, New issue, the "New event" form). The issue's title, after
"Event:", is the event's title; fill in the date, a description and
whatever else you know, and drag the poster into the Poster box. On
submit, `.github/workflows/event-intake.yml` runs
`scripts/event-from-issue.mjs`, which turns the form into an entry at the
end of `events.json` (the next free id; the poster converted to JPEG,
scaled down if it is wider than 1600px, and its 600px copy made), checks
it the way CI would, and opens a pull request titled "Event: …". A person
merges the pull request: that puts the event on the site and closes the
issue.

- If a field cannot be read (a date like "next month", a link that is not
  https, a tag the site does not use), the issue gets a comment listing
  what to change. Edit the issue (the ··· menu on its first comment) and
  the check runs again; the same happens if you edit it after the pull
  request exists, which redrafts the pull request from scratch. If the
  run fails for another reason, the comment links to its log.
- Pasting the Instagram caption as the description is fine: the time, place
  and RSVP link are read from it when their own fields are blank, and its
  date, time, place and link lines, hashtags and emoji are kept off the
  page. Dates may be written out ("October 9"), but not as "Friday" or
  "next week", which would mean something else on a later edit.
- Only public members of the carletonai organization and collaborators on
  the repository start a draft; anyone else gets a thank-you comment and an
  exec adds the event by hand. If you are in the organization and get the
  thank-you instead of a draft, your membership may be private: make it
  public on the organization's People page (the menu next to your name),
  or ask an admin to add you as a collaborator, then edit the issue.
- Two event issues open at the same time draft the same id. Merge one,
  then edit the other issue so it takes the next free id.
- The workflow needs "Allow GitHub Actions to create and approve pull
  requests" turned on under Settings, Actions, General (the same setting
  the Instagram sync uses). It recognizes the form by its headings, not
  by the `event` label.

The Instagram sync below does the same for posts on its own, when it has a
token; the form needs none.

## Workshop series

`src/data/curriculum.json` groups workshops into the series they ran in. A
past session's page suggests the series' other sessions before anything else. The file only points at events, so a workshop is added to
`events.json` first (above) and then placed in its series.

- `series`: newest first. Each has an `id`, `title`, `season` ("Fall 2026",
  "2021–22") and its `modules` in the order they ran.
- A module is `{ "event": "<id>" }`.

The tests check that every id exists, is a workshop, and appears once.

## Weekly meetings, reading weeks and exams

The exec meeting and the project meetings (RL Pokemon, AI NFL GM, BBUAV, AI
Notetaker) come from `src/data/meetings.json`: the `date` of the first
meeting, its `time` and room (`location`, or "Online"), and `weekly: true` to
repeat it on that weekday. An `until` date stops it, for the end of term or
when a project wraps up; a meeting left with a single date drops `weekly`. A
project meeting can add a `link` to the project's code, which its details on
the calendar link to. They show on the events calendar only, never in the
lists of events.

When the meeting changes room, time or day, keep the past weeks as they were:
give the current entry an `until` on its last meeting, and add a new entry
with its own `id` from the first meeting after the change. That is how its
September 2026 weeks stay at 7:30 PM in Richcraft Hall 3228 while later ones
are at 5:30 PM in MacOdrum Library. Keep the `title` unchanged: the tests
treat entries with the same title as one meeting, and fail if two of its weekly
entries run at once or a one-off falls on a day it already meets.

Reading weeks come from `src/data/breaks.json`, one entry per break: an
`id`, a `name`, and its first and last day as `date` and `endDate`. The
calendar marks each of those days, and weekly meetings skip them. Exam
periods go in the same file with `"exams": true`: the calendar marks them
the same way, but meetings do not skip them, since some keep going into
exams; each meeting that stops for exams gets its own `until`. Carleton sets
the dates each year, so add each term's reading week and exams once they are
published.

## Mailing list

The email field on the Contact page subscribes people
to a [Buttondown](https://buttondown.com) newsletter. It is a plain form
posting to Buttondown, which sends the confirmation email and hosts the
archive and unsubscribe links, so the site keeps no addresses and needs no
key. Setting it up:

1. Create a Buttondown account for the club (the free plan covers the first
   100 subscribers; "Email updates" copy promises a few emails a year).
2. Set `NEWSLETTER_USERNAME` in `src/lib/links.ts` to the account's username.
   The field is not shown while it is `null`.
3. The production CSP already allows the post (`form-action` in
   `vercel.json`). Subscribers arriving from the site carry the tag
   `website`.

## Discord presence

The Discord row on the Contact page adds ", 42 online now", read from Discord's public invite API (`DISCORD_PRESENCE_URL` in `src/lib/links.ts`),
which describes a server to anyone holding an invite link and needs no key.
The invite must stay valid: if it is ever revoked and replaced, update
`DISCORD_INVITE` there. The answer is kept for five minutes in the browser,
and if Discord does not answer the count is simply left out. It is fetched
after the page loads and is never in the prerendered HTML.

## Instagram sync

Event announcements the club posts on Instagram can become draft events on
their own. `.github/workflows/instagram-sync.yml` runs
`scripts/instagram-sync.mjs` every morning: it reads the club's recent posts
and the posts the club is tagged in (which is how collaborations arrive),
works out which captions announce an event still to come, downloads their
posters, appends draft entries to `src/data/events.json` and opens a pull
request titled "Events announced on Instagram". Nothing reaches the site
until someone checks the drafts against the posts and merges that pull
request; the parser reads captions, it does not understand them. Each draft
keeps the post's link in its `instagram` field, and
`src/data/instagram-seen.json` remembers which posts were already decided.

Those decisions only count once they are merged. To turn a draft down (a
post that is not an event, or a second post about one already listed),
delete its entry from `events.json` and its poster on the pull request's
branch, change its record in `instagram-seen.json` to `"decision":
"skipped"` with a `"reason"`, and merge. Closing the pull request instead
records nothing: the next morning the post is drafted again, in a new pull
request.

Setting it up, once:

1. The club's Instagram account must be a professional account (Business or
   Creator; free, in Instagram's settings).
2. At <https://developers.facebook.com>, create an app, add the "Instagram"
   product with **Instagram API with Instagram Login**, add the club account
   as an Instagram tester, and generate a user access token with the
   `instagram_business_basic` permission. The app can stay in development
   mode: it only reads the club's own account, which needs no App Review.
3. Add that token to the repository as the Actions secret `IG_ACCESS_TOKEN`
   (Settings → Secrets and variables → Actions).
4. In Settings → Actions → General, allow GitHub Actions to create pull
   requests ("Allow GitHub Actions to create and approve pull requests").
5. Optional: `ANTHROPIC_API_KEY` lets a small Claude model double-check each
   caption the heuristics flag, which catches dates written in prose and
   posts that only sound like events. A handful of posts a week costs well
   under a dollar a month.
6. Optional: `ACTIONS_SECRET_PAT`, a fine-grained personal access token with
   "Secrets: read and write" on this repository, lets the job refresh the
   Instagram token every run so it never expires. Without it, the token
   lasts 60 days and has to be regenerated by hand (step 2) when it expires;
   the workflow then fails with a 400 from Instagram until it is.

What it costs: the Instagram API and GitHub Actions are free for this
repository; the only running cost is the optional Claude check. A collab post
authored by another account should arrive through the tagged-posts edge; if
one does not, ask the host to tag @carletonaisociety, or add the event by
hand as above.

Trying it without a token:

```sh
node scripts/instagram-sync.mjs --fixture posts.json --dry-run
```

where `posts.json` holds an Instagram API `media` response (or an array of
such items). `--dry-run` prints what would be added and writes nothing.

## Adding a partner

Organizations the club has worked with are listed on the home page from
`src/data/partners.json`: an `id` (a short unique slug, e.g. "ccss"),
`name` (the full name, with its acronym in brackets when it goes by one,
e.g. "Carleton Computer Science Society (CCSS)"), a one-line `blurb` saying
what you did together, the `url` to link to (or `null`), and a square `logo`
under `public/assets/partners/` (WebP, about 192px; or `null` to show the
acronym or initials until there is one). The home page shows the logo alone,
linked; the `blurb` is kept in the file for the record.

## Contributing

1. Fork the repository
2. Create your feature branch following the naming convention
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## Project Structure

```
src/
├── app/          # One folder per page, App.tsx (the routes) and globals.css
├── components/   # Reusable UI components
├── data/         # Everything the site shows: events, teams, projects, metadata
├── lib/          # Event times, calendar files, search and other helpers
├── entry-server.tsx # Renders a page to HTML at build time
└── main.tsx      # Entry point: adopts that HTML in the browser
scripts/          # Build-time prerendering, the contrast audit, the Instagram sync and the event intake
public/           # Static files: posters, brand assets, the constitution, 404.html
```

### Pages Description

- **Home (/)**: What the club is, the next event, the last three events with posters, and partners
- **Events (/events)**: The events calendar first, then upcoming events, then past events by year
- **Event pages (/events/<id>-<title>)**: One page per event, with its poster as the link preview and calendar files
- **Projects (/projects)**: What the club is working on, past projects and hackathon winners
- **Team (/team)**: This year's executive team
- **Contact (/contact)**: Where to find CAIS, and the email sign-up
- **Past teams (/team/past)** and **Governance (/governance)**: Linked from the footer
- **CAIS Terminal (/resources)**: An interactive terminal with the club's links, events, projects and learning resources, linked from its project

### Brand assets

The official CAIS logo files live in `public/brand/` (and are served at `carletonai.com/brand/`): `cais-logo.svg` on black, `cais-logo-transparent.svg` for dark backgrounds, and `cais-logo.jpg`. The site's `logo.svg`, `favicon.svg`, `apple-touch-icon.png` and `og-image.png` are all derived from them.
