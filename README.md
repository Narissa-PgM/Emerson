# Advancement Services Operations Hub — work sample

Independent work sample by **Narissara Khomkhai** for the Director, Advancement Services role at Emerson College (posting JR009308). It is not an Emerson College system, and every person, gift, donor and figure in it is **synthetic**.

Live page: https://narissa-pgm.github.io/Emerson/

## Files

| File | What it is |
|---|---|
| `index.html` | The hub: five views (Executive, This role, Staff, Team, Donor profile), the seven areas in the posting’s order, styles and the main data |
| `em-ops.js` | Roles and access, messages, coverage, the team helper, record checks, staff and team views, audit packet |
| `em-plus.js` | Receipting rules, pledges, automation plan, policy register, records and access, procedures, sample reports, Board reports, the operation flow, 96 scenarios, campus partners, one gift through every view, model-to-action |
| `career-profile.html` | My career profile, kept separate from the work sample |

No build step and no server code: GitHub Pages serves the files as they are.

## Deploying an update

1. Upload the changed files to the `main` branch.
2. When `em-ops.js` or `em-plus.js` changes, also upload `index.html`: its script tags carry a version stamp (`?v=...`) so browsers fetch the new scripts.
3. Wait about a minute for Pages, then hard refresh (Cmd+Shift+R).

## Data

- Everything runs in the browser. Nothing is sent anywhere, and no AI service is called; every “AI” box is a labeled simulation.
- Changes a visitor makes (messages, record changes, practice mode) stay in that browser’s local storage. **Reset demo data** in Team view clears them.
- Email addresses use `example.edu` and `example.org`. A guard blocks card, bank and Social Security numbers and real-looking email addresses in every field.
- Rules cite their sources with the date they were checked (policy register). Emerson policies are linked, not copied. Service targets (such as receipts in 2 business days) are proposals, not published Emerson standards.

## How it was verified

- Three automated browser test suites (roles and messages, the five views, and the newer modules) run before every delivery.
- Each page is checked at desktop and phone widths for overflow and console errors.
- Before delivery, every file is scanned in full (scripts, popup data, iframes, embedded files and links) for any other institution’s names, people or content.
