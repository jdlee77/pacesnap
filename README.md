# PACE Snap

Build a PACE communications plan that tells other people **how to reach you**, in what order to try, and **when you are listening**. It runs in your browser, needs no account, works offline once it has loaded, and keeps your data on your device.

**Try it:** https://jdlee77.github.io/pacesnap/

![Shared plan preview for a State plan](docs/img/plan.png)

## What it is

PACE (Primary, Alternate, Contingency, Emergency) is a method for deciding in advance what you will switch to when a communications path fails. PACE Snap turns that into a quick planning tool for five levels:

| Tier | For |
| --- | --- |
| Personal | One person (a SWIC, COML, duty officer) |
| Unit | A strike team, COMU, or EOC section |
| Agency | An emergency management director or comms manager |
| State | A SWIC or ESF-2 lead |
| Region | A multi-state group, such as a RECCWG |

The shared plan is about **inbound contact**: how counties, partners, responders and leadership get hold of you, and whether anyone is actually monitoring each method when they try.

## Guided setup

First-time visitors get an 11-step guided setup that teaches the method while building their own **Personal PACE plan**: the PACE idea, reasons people need to reach you, your kit, rating your gear on the four checks, your ladder, contacts, when you are listening, backup methods, a readiness check, and sharing. Answers save as you go.

- **Save and exit** resumes where you left off the next time you open **Guided setup**. After **Finish**, it starts again at step 1.
- Opened from another tier, it switches to the Personal plan and says so.

## How it works

1. **Reasons to reach you.** Keep or edit the functions people need you for. Each gets its own ladder.
2. **Your kit.** Check only the gear you really have. It always starts empty. You can add your own items to any module. Taking an item out of the kit also empties its rung on any ladder you customized.
3. **The plan builds itself.** Each function gets a P-A-C-E ladder on four distinct failure paths, with a plain-language reason for every rung. You can override any rung.
4. **Contacts and listening.** Add how others reach you, who answers, and when you monitor each method: always, business hours, on a schedule, or once the rungs above fail or the plan is activated.
5. **Drills and gates.** Outage drills show where the plan breaks. Readiness gates check Feasible, Acceptable, Suitable, Distinguishable and Complete (the CISA criteria), plus Monitored, and survival of every drill. The header shows **Ironclad** only when every drill holds *and* every gate passes. Otherwise it shows the gaps, or "Drills held · N gates open".
6. **Share.** Download a one-page-per-function PDF, a planning report, or a CSV, copy the plan as text, print it, or save your work to a file.

Extra carriers and spare methods go under **Backup methods**, so the ladders stay clean.

## Features

- Five tiers, each with its own functions, scenarios, weights and example assets
- Auto-built ladders, with a "why this rung" explanation for each
- Every method rated on Power, Availability, Compatibility and Ease of use
- Monitoring status and start-up conditions for every contact, written to be all-hazards
- Shared plan PDF (single plan or every plan in one file) and a separate planning report. PDFs print accented and extended Latin letters (Ł, ő, ễ), €, № and curly quotes with an embedded Noto Sans font.
- CSV export for compiling plans across organizations, with names, contacts and free text left out unless you tick the box (see [Privacy](#privacy-and-your-data))
- **Print** (the browser's Print) gives a clean black-on-white copy of the shared plan, without the editing sections
- Save progress to a file and load it later, or on another device
- **Undo** for Start over, Clear kit, Load progress, removals and other destructive actions, and a confirmation before a plan is replaced
- Guided setup that builds your Personal plan as you learn the tool, and a **Load sample plan** button to see a finished plan
- Installable, and works offline after the first visit (see [Install and offline use](#install-and-offline-use))
- **Theme** picker: Match device (the default), Light or Dark, remembered on this device
- Works on a phone, by keyboard and with a screen reader, with section links under the header for long plans
- No tracking, no accounts, no server

## Install and offline use

Open https://jdlee77.github.io/pacesnap/ once while online. After that, the whole app, including the PDF engine and fonts, is stored on your device:
- It opens with no network, including reloads.
- PDF, CSV and save-file exports all keep working.

To install it as an app, use your browser's **Install** option, or **Add to Home Screen** on a phone. It then opens in its own window like any other app.

**Updates.** PACE Snap checks for a new version when you open it, when you come back to its tab or window, when your device comes back online, and every hour while it is open.
- A new version downloads in the background and waits. Nothing changes under you while you are working.
- A banner then says "A new version of PACE Snap is ready. Your work is saved." **Reload to update** switches to it now. **Later** hides the banner until next time.
- If you never click it, the new version starts the next time every PACE Snap tab or window has been closed.
- If you update in one tab, other open tabs ask you to reload. They never reload by themselves.

Offline use and installing need the page to be served over the web (or from `localhost`). Opening `index.html` straight from disk still works, but without offline caching or installing.

## Privacy and your data

**Where your data lives.**
- Plans, the partner directory and your settings are stored in this browser's local storage on this device, and nowhere else.
- There is no PACE Snap server, no account and no analytics.
- The page loads everything from its own folder: the code, the PDF engine and the fonts. A strict Content-Security-Policy stops it from loading scripts from, or sending data to, anywhere else.
- GitHub Pages, which hosts the files, sees the requests for them like any web host. What you type is never sent.

**Your data stays until you erase it.**
- **Start over** clears the plan for the current tier. It keeps the partner directory.
- **Erase all data on this device** (in the Share section, next to Start over) removes every PACE Snap plan, partner directory, backup and setting from this browser after a second click. There is no undo for this.
- Clearing this site's data in your browser settings also removes everything.
- On a shared workstation, use Erase all data when you are done.

**Undo.** Start over, Clear sample, Clear kit, Load sample plan, Load progress, Import contact sheets, and removing a function, custom kit item or partner all show an **Undo** button right after the action. Undo takes you one step back. It expires when its message fades (8 seconds), or as soon as you click, type or change anything else.

**Shared origin (known risk).** The app is served from `jdlee77.github.io`, which it shares with the author's other GitHub Pages projects, including [PACE Snap for Business Continuity](https://jdlee77.github.io/pacesnap_corperate/). Browsers keep local storage per site, not per project, so:
- In principle, any page on `jdlee77.github.io` could read what PACE Snap stores, including partner numbers.
- Those projects share the browser's storage allowance of about 5 million characters. Importing partner sheets warns when PACE Snap's own data passes about 3 million, and a red banner appears if the browser ever refuses to save ("Changes are not being saved on this device"), with a **Save progress** button.

There are no plans to move to a separate domain. If this matters for your use, run your own copy on a domain you control (see [Run it locally](#run-it-locally)).

**What each export contains.**

| Export | Contains |
| --- | --- |
| Shared plan PDF, all-plans PDF, Copy as text, Print | Your contacts, owners and monitoring, by design: this is what you hand to the people who need to reach you. |
| Planning report PDF | The same as the shared plan, plus drills, gates and reasoning. |
| Save progress (`.json`) | Everything for all five tiers, **including the partner directory's 24/7 non-public numbers**. Treat these files as sensitive. |
| Partner directory (PDF / CSV) | Every imported partner, marked for public safety use only. |
| CSV, default (contacts off) | The plan's structure only (details below). |
| CSV with **Include names and contact details** ticked | Everything, and the plan name in the file name. |

**The default CSV** (`PACE-Snap-<Tier>-<date>.csv`, with no plan name in the file name):
- **Leaves out:** the plan name and area (shown as "(withheld)"), prepared-by, contacts, owners, reach-out points, modes, schedules, step-down triggers, test dates and backup-method notes and contacts. Renamed or added functions appear as "Custom function N", and your own kit items as "Custom item".
- **Keeps:** the tier, built-in function names and types, priority tiers, rungs and built-in asset names, failure paths, monitoring kind and triggers, test cadence, and readiness.
- **Also keeps the plan's timing**, as typed: the RTO and "ready within" values (short entries such as "1 hour" or "15 minutes"). Keep anything else out of those two fields.

**Partner numbers** are numbers you use to reach companies. They are **never** included in your shared plan, its CSV, the text copy or the printout.

**Backups of unreadable data.** If part of a plan stored in this browser can't be read, PACE Snap keeps the readable parts, stores the original as a backup on this device, and shows a notice with **Download original** and **Dismiss**. Only the newest backup per tier is kept. Erase all data removes it.

## Run it locally

It is a static site with no build step. Serve the folder with any static web server:

```
git clone https://github.com/jdlee77/pacesnap
cd pacesnap
python3 -m http.server 8000
```

Then open http://localhost:8000. You can also open `index.html` directly, without offline support (see above).

## Using the exports

- **Download shared plan** gives the PDF to hand to other people. **Download all plans (PDF)** puts every tier you have built into one file.
- **Planning report** adds the drills, gates and reasoning for your own files.
- **Export CSV** writes one row per rung (schema `pace-snap-csv-1`) so plans can be combined in a spreadsheet.
- **Copy as text** copies the shared plan as plain text.
- **Partner directory** exports the imported private-sector contacts (see below).
- **Save progress** writes a `.json` file with all five tiers. **Load progress** restores it:
  - It replaces only the tiers in the file, and asks first ("Replace your Agency and State plans in this browser?") when those tiers already hold a plan.
  - If parts of the file can't be read, it lists what will be left out before anything is stored.
  - A file from a newer version of PACE Snap is refused, and nothing changes.

While a plan is the **sample**, every export is marked: a SAMPLE watermark and label on PDFs, a "SAMPLE PLAN" line at the top of the text copy, and "SAMPLE: made-up data" on every CSV row.

PDFs print most Latin-script text. Characters outside that set (for example Chinese, Japanese, Greek or Cyrillic) print as "?", and the download message lists them.

Downloads need the page to be served normally. They do not work inside some embedded previews.

## Private-sector partners

Agency, State and Region plans can import the **public safety contact sheets** that companies, sector groups and business EOCs export from [PACE Snap for Business Continuity](https://jdlee77.github.io/pacesnap_corperate/). Each sheet holds a company's 24/7, non-public numbers in P-A-C-E order, who answers and what they can authorize, how they verify that a caller is public safety, what they can help with (site access, hazmat inventory, shutoffs, resources and more), and site notes for responders.

- **Import contact sheets (CSV)** reads one or more `pace-snap-responder-1` files. A combined directory with many companies is split into one partner per company.
- Importing a company again replaces its entry. Companies are matched by exact name, ignoring only letter case and extra spaces. A sheet in a newer format says so.
- Sheets are flagged when:
  - the company marked them as a draft
  - they are past their review-by date, or have no review-by date, or one PACE Snap can't read
  - they list no caller verification
  - they have no contact numbers
  - another partner has a very similar name (for example "A.B.C. Corp" and "ABC Corp"). Such partners are kept separate, never merged.
- **Partner directory (PDF / CSV)** exports every partner, marked for public safety use only. The CSV uses the same schema, so an emergency management office or fusion center can pass a combined directory on.
- Start over and Load sample plan keep the directory.
- Partner numbers are numbers you use to reach companies, so they are **never** included in your shared plan, its CSV or the plain-text copy. They are included in **Save progress** files, so treat those files as sensitive.

## Limits and assumptions

- The asset ratings, failure paths, outage scenarios and default monitoring conditions are the author's working assumptions. They need review by practitioners before anyone relies on them.
- **Drills assume the plan has been activated**, so a rung that starts listening on "Plan or EOC activated" counts as monitored, except in two drills:
  - "02:00, nobody on shift"
  - the "different gear" drill
- An empty rung counts as "callers cannot reach the rungs above".
- PACE Snap checks a plan on paper. It does not replace testing: make a real two-way contact on each rung.
- **Two tabs** with the same plan open stay in step: an edit in one shows up in the other.
  - If you type in a tab that has fallen behind, your edit is applied on top of the newer copy ("Your edit was applied to the latest version"). Edits to function names and backup rows are the exception: the newer copy shows instead.
  - A tab never writes back a plan that was erased in another tab.
  - If another tab saved the plan in a form this tab can't read (usually a newer version of PACE Snap), this tab stops saving and shows a banner with **Reload the page**.
- This is an independent project. It is not an official NCSWIC, CISA or FEMA product.

## For maintainers

**Files.** No build step and no npm dependencies.

| Path | What it is |
| --- | --- |
| `index.html` | The page, with the Content-Security-Policy |
| `app.js`, `styles.css` | The app |
| `sw.js`, `sw-register.js` | The service worker (offline cache) and its registration and update banner |
| `manifest.webmanifest`, `icons/` | The installable-app manifest and icons. `icons/src/` holds icon sources that aren't served. |
| `vendor/` | jsPDF, jsPDF-AutoTable and the PDF font, with licences and hashes in `vendor/README.md` |
| `fonts/` | Self-hosted page fonts, with upstream licences in `fonts/README.md` |
| `scripts/` | Maintainer tools, not served: `sw-version.mjs` keeps the service worker's cache version in step with the files, and `build-pdf-font.js` rebuilds `vendor/pdf-font.js` |
| `tests/` | Tests: `tests/run.js` runs `app.js` in Node with a stubbed page, no browser needed |
| `.github/workflows/ci.yml` | CI |

**Tests.** With Node 22 or later:

```
node tests/run.js            # every test
node tests/run.js partner    # only tests whose name contains "partner"
```

**CI.** Every push and pull request runs `node scripts/sw-version.mjs --check` and `node tests/run.js`.

### Release checklist

1. **Cache list.** If you added, removed or renamed a file the app loads, update `SHELL` in `sw.js`. `--check` fails if a loaded file is missing from it.
2. **Cache version.** After changing any file the app loads (or `sw.js`), run `node scripts/sw-version.mjs --write` and commit `sw.js`. Without a new version, installed copies never update.
3. **Plan format.** If the stored plan format changed, bump `PLAN_V` in `app.js`, add a `MIGRATE` step from the previous version, and add a test with a save file in the old format.
4. **Tests.** Run `node scripts/sw-version.mjs --check` and `node tests/run.js`. Both must pass, and CI runs them too.
5. **Smoke test** in a browser, with the page served locally:
   - Load the sample on a tier.
   - Export the shared plan, the planning report and the CSV.
   - Save progress, then load it again.
   - Check the console shows no Content-Security-Policy errors.
6. **Offline and update.**
   - With the previous version open in a tab, serve the new one and confirm the "new version is ready" banner, then **Reload to update**.
   - Turn the network off (developer tools, Network, Offline), reload, and export a PDF.
7. **Third-party files.** If you upgraded a library or font, update the hashes and versions in `vendor/README.md` or `fonts/README.md`. Keep licence files exactly as published upstream.
8. Merge to `main`. GitHub Pages publishes it.

## Roadmap

- Per-function backup methods
- A cross-border link as a default for region cross-border functions

## Background

PACE is a military-derived method. The framework follows NCSWIC PACE guidance (2023) and the CISA criteria for communications plans.

## License

MIT. See [LICENSE](LICENSE). Bundled third-party files keep their own licences: jsPDF and jsPDF-AutoTable (MIT), and the fonts (SIL Open Font License 1.1). See `vendor/` and `fonts/`.
