# Advancement Services Operations Hub — work sample

Independent work sample by **Narissara Khomkhai** for the Director, Advancement Services role at Emerson College (posting JR009308). It is not an Emerson College system, and every person, gift, donor and figure in it is **synthetic**.

Live page: https://narissa-pgm.github.io/Emerson/

## Files

| File | What it is |
|---|---|
| `index.html` | The hub: five views (Executive, Director view, Staff, Team, Donor profile), the seven areas in the posting’s order, styles and the main data |
| `em-ops.js` | Roles and access, messages, coverage, the team helper, record checks, staff and team views, audit packet |
| `em-plus.js` | Receipting rules, pledges, automation plan, policy register, records and access, procedures, sample reports, Board reports, the operation flow, 96 scenarios, campus partners, one gift through every view, model-to-action |
| `em-cases.js` | Resolving requests: the four actions, resolution steps, contact log and follow-ups, 17 message templates, 12 exception procedures, the turnaround split and the helper answers from the smoke-test review |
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
- **Dates stay current.** The story starts Mon, Dec 14, 2026. “Today” follows the real date in Eastern Time from Dec 14 to Dec 30, 2026; on a weekend or holiday it shows the last working day (Dec 25 to 27 show Thu, Dec 24), and after Dec 30 it holds at Dec 30. Recent messages, gifts in the nightly run, near-term deadlines and report dates move forward by the same number of working days, so every wait, due date and risk flag keeps its shape. Fixed facts do not move: Dec 31 and the year-end rules, holidays, the November close, policy check dates, Giving Day and the FY27 dollar figures. Add `?asof=2026-12-21` (any date) to the address to preview a day.
- **Message timestamps and the sample clock.** Every thread entry shows sender, date and time (Eastern). The sample clock starts at 5:00 PM ET on the sample date and moves one minute per demo action, so stamps, deadlines and waiting times agree.
- **Four milestones.** Each request is timed at Received, First human response, Processed (a record changed) and Resolved (answered, confirmed to the requester or closed). Processed and on hold do not count as resolved.
- **Service turnaround & continuous improvement** (inside Messages) has three labeled periods: a historical baseline of synthetic requests received from Oct 5 to the working day before the sample date and measured at its 5:00 PM cutoff (unfinished ones stay open); current requests on the sample clock; and an earlier-versus-recent period comparison. Team level only, never by person. Working days skip weekends and federal holidays, including Thanksgiving.
- **One status rule.** Every queue, count and alert (Messages, Staff view, Team view, workload, notifications, the Executive count and the analytics) treats a request as open until it is resolved: answered, confirmed to the requester or closed. Processed requests stay in the active queue until the requester is told. Requests on hold wait in a Pending list; while they wait on the donor the answer-needed date pauses and a follow-up date replaces email escalation.
- **LYBUNT and SYBUNT** (Reports, 5.3) are computed from the same synthetic donor file as the donor flow, as of the sample date, with segments, owners, plans and the list rules Advancement Services applies before an appeal.
- **Team helper.** Questions are routed in a fixed order: request-number lookups and coverage, role limits by meaning (any wording about receipts, batches, pledges or reconciliation is scoped to the role), LYBUNT and SYBUNT, the specific questions of the seven areas, procedures before figures, policies, then a role-filtered search, so a single word like “gift” or “donor” always returns results. Answers are action cards: the answer, steps, next action, who, timeframe, done when, source and buttons. Suggested questions follow the role across five audiences and the seven areas. Fifteen advanced procedures (marked proposed) joined the library. Questions are counted by topic, never by person, in Service turnaround.
- **Fundraising opportunities** (Reports, 5.4, with a decisions card in the Executive view): eleven opportunity pools computed from the synthetic donor file as of the sample date (calendar year-end, the 2026 deduction for non-itemizers, leadership bunching, upgrades, monthly giving, matching gifts, the 1880 Society, IRA gifts, one-year lapsed, Giving Day, second gifts). Each shows donors, expected dollars from an editable planning assumption, owner, timing, first step, Advancement Services’ part, SMARTER, SWOT, steps and sources. Not additive; tax points are general information.
- **How I lead** (Director view → Overview, and Start here): five principles, Empathy, Connection, Clear communication, Strategy and Relationships, each linked to where it shows up in the hub and to how we would know it is working.
- Rules cite their sources with the date they were checked (policy register). Emerson policies are linked, not copied. Service targets (such as receipts in 2 business days) are proposals, not published Emerson standards.

- **Resolving a request end to end** (r20). Every open request shows four actions: **Draft email**, **Log external contact**, **Schedule follow-up** and **Open procedure**, plus **Mark blocked**. Drafting is always available; the deadline risk only decides when an *escalation* email is suggested. Coordinators and the Director also see ten resolution steps (identify, cause, evidence, contact, wait, confirmation, correct, check, tell the requester, close with a root cause). Calls, Teams messages and outside emails are logged with the time, so waiting on Finance, the donor or IT is counted apart from our own working time.
- **Message templates.** Seventeen templates (donor, Finance, IT, campus, internal) live in Staff view → Procedures library and inside each request. Opened from a request they fill in the request number, batch, amount, reply-by and follow-up dates (working days only), then check for unfilled fields, donor names in internal email and sensitive numbers. Donor drafts are copied into Raiser’s Edge: the hub never emails donors.
- **Twelve exception procedures** (P1 and P2), each answering the same eight questions: what to check, what you can resolve yourself, who to contact, what to ask, what evidence to keep, when to follow up, when to escalate and how to confirm it is resolved.
- **Where the time goes** (Service turnaround): first response, active processing, Finance and donor waiting, blocked time, median and 90th-percentile turnaround, first-contact resolution and reopened rate. The baseline split is a synthetic planning model until contacts are logged; team level only.
- **Excel.** Admin changes → From a file accepts Excel as well as CSV, read in the browser (nothing is uploaded), and offers an Excel template. The reader loads from cdnjs only when needed. Hosted Raiser’s Edge NXT has no direct SQL access: data comes out through Query and Export or the SKY API.

- **Working with each Advancement team** (r21, Director view → 4 · Partners → Advancement teams). Advancement Services serves seven teams in Institutional Advancement: gift officers and leadership giving, Prospect Management & Research, Donor Relations, Annual Giving, Alumni Relations, Advancement Communications and Events, and leadership. It does not research or steward donors. Each team has a popup with what they need, what they give, how often you meet, a proposed service level, where things usually go wrong and the fix. There is also a table of who owns which data in Raiser’s Edge, a shared weekly-to-yearly calendar, a 90-day plan, SMARTER and SWOT popups, and one request procedure. Role titles only; proposed, to confirm with each team lead.

- **Messages inside the Team helper** (r22). The helper has three tabs: **Ask**, **Messages** (with an unread count) and **Meetings**. Messages open over the helper and closing them returns there, so nobody has to leave the helper to read or answer. Helper answers that point to Messages switch tabs instead of leaving. “Rhythm” is replaced by plain words: Messages and meetings, Team meetings, Management calendar, How often.

## How it was verified

- Fourteen automated browser test suites (Messages inside the helper, working with each Advancement team, the smoke-test review's 13 helper questions and the resolution workflow, Excel file updates, the rolling date checked on Dec 14, 17, 18, 21, 24, 25, 26 and 30 and outside the range, roles and messages, the five views, the newer modules, role and figure consistency, timestamps, turnaround analytics and index layout, reporting cutoff, milestones and clock, status rules with LYBUNT and SYBUNT, every Team helper question for every role, and fundraising opportunities) run before every delivery.
- Each page is checked at desktop and phone widths for overflow and console errors.
- Before delivery, every file is scanned in full (scripts, popup data, iframes, embedded files and links) for any other institution’s names, people or content.
