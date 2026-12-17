# Advancement Services Operations Hub — work sample

Independent work sample by **Narissara Khomkhai** for the Director, Advancement Services role at Emerson College (posting JR009308). It is not an Emerson College system, and every person, gift, donor and figure in it is **synthetic**.

Live page: https://narissa-pgm.github.io/Emerson/

## Files

| File | What it is |
|---|---|
| `index.html` | The hub: five views (Executive, Director view, Staff, Team, Donor profile), the seven areas in the posting’s order, styles and the main data |
| `em-ops.js` | Roles and access, messages, coverage, the team helper, record checks, staff and team views, audit packet |
| `em-plus.js` | Receipting rules, pledges, automation plan, policy register, records and access, procedures, sample reports, Board reports, the operation flow, 96 scenarios, campus partners, one gift through every view, model-to-action |
| `career-profile.html` | My career profile, kept separate from the work sample |

No build step and no server code: GitHub Pages serves the files as they are.

## Design

The look follows Emerson’s published brand palette (Emerson Purple #5F249F, Midnight Purple #331467, Taupe #F4EDD9, Emerson Gold #FFB81C as an accent) and the open-source alternatives Emerson lists for its typefaces: Bebas Neue for the title and figures, Libre Caslon Text for headings and Inter for labels, with Cambria for reading text. Fonts load from Google Fonts; without them the page falls back to system fonts. Each main view tab has an icon, and both pages have their own browser-tab icon (a gold rising chart for the hub, an NK monogram for the career profile) drawn in Emerson’s colors, not Emerson’s logo. The brand layer is the `em-brand` style block at the end of `index.html`. Secondary text is kept at 9:1 contrast or better and popup text at 16.5px, for readers of every age. The Team helper opens as a wide side panel with large answer text, A− / A+ size buttons and a Wider option, all remembered in the browser.

## Deploying an update

1. Upload the changed files to the `main` branch.
2. When `em-ops.js` or `em-plus.js` changes, also upload `index.html`: its script tags carry a version stamp (`?v=...`) so browsers fetch the new scripts.
3. Wait about a minute for Pages, then hard refresh (Cmd+Shift+R).

## Data

- Everything runs in the browser. Nothing is sent anywhere, and no AI service is called; every “AI” box is a labeled simulation.
- Changes a visitor makes (messages, record changes, practice mode) stay in that browser’s local storage. **Reset demo data** in Team view clears them.
- Email addresses use `example.edu` and `example.org`. A guard blocks card, bank and Social Security numbers and real-looking email addresses in every field.
- **One role context.** The simulated role (Director, a coordinator, a gift officer, Finance or a campus partner) is chosen on screen and shown as “Acting as …” in the suite row. The team helper, search, Full index, donor profile, Team view, Staff view and report access all read that one setting, and it changes only when the reviewer picks another role or presses **Act as Director**.
- **One dataset.** Monthly FY27 figures live in one array in `index.html`. The forecast, the reconciliation, the November close report and the Executive total all read it. Totals are calculated from exact dollars and rounded only on display (FY27 to date is $10,130,225, or $10,131,225 once the traced $1,000 gift posts).
- **Message timestamps and the sample clock.** Every thread entry shows sender, date and time (Eastern). The sample runs on one clock: Mon, Dec 14, 2026, from 5:00 PM ET, moving one minute per demo action, so stamps, deadlines and waiting times agree.
- **Four milestones.** Each request is timed at Received, First human response, Processed (a record changed) and Resolved (answered, confirmed to the requester or closed). Processed and on hold do not count as resolved.
- **Service turnaround & continuous improvement** (inside Messages) has three labeled periods: a historical baseline of synthetic requests received Oct 5 to Dec 11 and measured at the Dec 14, 5:00 PM cutoff (unfinished ones stay open); current requests on the sample clock; and an earlier-versus-recent period comparison. Team level only, never by person. Working days skip weekends and federal holidays, including Thanksgiving.
- **One status rule.** Every queue, count and alert (Messages, Staff view, Team view, workload, notifications, the Executive count and the analytics) treats a request as open until it is resolved: answered, confirmed to the requester or closed. Processed requests stay in the active queue until the requester is told. Requests on hold wait in a Pending list; while they wait on the donor the answer-needed date pauses and a follow-up date replaces email escalation.
- **LYBUNT and SYBUNT** (Reports, 5.3) are computed from the same synthetic donor file as the donor flow, as of Dec 14, with segments, owners, plans and the list rules Advancement Services applies before an appeal.
- **Team helper.** Questions are routed in a fixed order: request-number lookups and coverage, role limits by meaning (any wording about receipts, batches, pledges or reconciliation is scoped to the role), LYBUNT and SYBUNT, the specific questions of the seven areas, procedures before figures, policies, then a role-filtered search, so a single word like “gift” or “donor” always returns results. Answers are action cards: the answer, steps, next action, who, timeframe, done when, source and buttons. Suggested questions follow the role across five audiences and the seven areas. Fifteen advanced procedures (marked proposed) joined the library. Questions are counted by topic, never by person, in Service turnaround.
- **Fundraising opportunities** (Reports, 5.4, with a decisions card in the Executive view): eleven opportunity pools computed from the synthetic donor file as of Dec 14 (calendar year-end, the 2026 deduction for non-itemizers, leadership bunching, upgrades, monthly giving, matching gifts, the 1880 Society, IRA gifts, one-year lapsed, Giving Day, second gifts). Each shows donors, expected dollars from an editable planning assumption, owner, timing, first step, Advancement Services’ part, SMARTER, SWOT, steps and sources. Not additive; tax points are general information.
- **How I lead** (Director view → Overview, and Start here): five principles, Empathy, Connection, Clear communication, Strategy and Relationships, each linked to where it shows up in the hub and to how we would know it is working.
- Rules cite their sources with the date they were checked (policy register). Emerson policies are linked, not copied. Service targets (such as receipts in 2 business days) are proposals, not published Emerson standards.

## How it was verified

- Nine automated browser test suites (roles and messages, the five views, the newer modules, role and figure consistency, timestamps, turnaround analytics and index layout, reporting cutoff, milestones and clock, status rules with LYBUNT and SYBUNT, every Team helper question for every role, and fundraising opportunities) run before every delivery.
- Each page is checked at desktop and phone widths for overflow and console errors.
- Before delivery, every file is scanned in full (scripts, popup data, iframes, embedded files and links) for any other institution’s names, people or content.
