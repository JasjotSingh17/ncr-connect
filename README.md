# NCR Radar

Dashboard of **India B2B networking events** (Delhi NCR first, plus Mumbai, Pune, Bengaluru, Kolkata) — design festivals, CXO summits, trade expos, consumer brand festivals and AI/startup rooms — so people at **Darveo** (AI agentic solutions) can decide where to show up.

## What you get

- Upcoming / past event list with filters (category, city, dates, Darveo fit, interest)
- **Add event** form, CSV upload/download, and a **Venues** sweep page
- Mark events **Interested / Going / Skip** (saved in the browser)
- **Data sources** page explaining where listings come from and how to expand the feed
- `/api/events`: curated feed + `src/data/imports/*.csv` + free live pulls (IndianEvents, Tradefest), plus delhi2go when `DELHI2GO_API_KEY` is set

## Adding events

| Way | When | Who sees it |
| --- | --- | --- |
| **Add event** button on the dashboard | One-off find (e.g. Pet Fed spotted on Instagram) | Only your browser — use **Download CSV** to share |
| **Upload CSV** on the dashboard | A batch from Meta AI / a spreadsheet | Only your browser |
| CSV file in `src/data/imports/` | Shared with the team — commit + redeploy | Everyone |
| Entry in `src/data/events.ts` | Hand-curated flagship events with a full Darveo note | Everyone |

CSV columns: `title, subtitle, description, category, start_date, end_date, start_time, venue, city, area, url, organizer, tags, why_relevant, audience, cost, registration` (`tags` separated by `;`; `registration` is optional: `open`, `closed` or `invite-only`). Duplicates of existing events are skipped automatically.

### Registration status and price

Each event card shows whether registration is open, closed or invite-only, and what it costs. By default the dashboard hides events whose registration is closed (untick the filter to see them).

```bash
npm run dev                        # in one terminal
npm run check:registration         # in another: checks events in the next 180 days
npm run check:registration -- --all          # re-check everything
npm run check:registration -- --only <event-id>
npm run check:registration -- --base https://ncr-connect-lemon.vercel.app
```

The script opens each event's link, looks for wording like "register now", "registration closed", "sold out" and ₹ prices, and writes `src/data/registration.json`. It can't read Instagram / LinkedIn posts or pages built entirely in JavaScript, and a link to a news article or generic venue calendar has nothing to read — those come back as "status unclear". Fix them by hand in `registration.json` with `"method": "manual"`; the script never overwrites manual entries. Commit the file to update the live site.

### Venue sweep

`src/data/venues.ts` lists the NCR venues where events keep happening (Bharat Mandapam, Yashobhoomi, IEML, NSIC Okhla, IHC, Aerocity, central Delhi summit hotels, Gurugram business district). The **Venues** page shows what is already on the radar per venue, plus each venue's official calendar, listing sites, and Instagram / LinkedIn / YouTube search shortcuts. Sweep weekly and add what is missing.

Live feeds are venue-aware: an IndianEvents, Tradefest or delhi2go listing held at a registry venue is kept even if it doesn't look B2B, so brand-heavy consumer shows show up under **Consumer & Brand Festivals**.

## Run locally

```bash
npm install
npm run dev
```

Open [http://127.0.0.1:3456](http://127.0.0.1:3456).

## Optional live city feed

1. Get an API key from [delhi2go developers](https://delhi2go.in/developers)
2. Set `DELHI2GO_API_KEY` in the published app’s secrets (or your local env)
3. Restart — `/api/events` merges filtered business/tech listings with the curated B2B feed

Without the key, the app runs fully on curated + sample pattern events.

## Primary data sources

| Source | Why |
| --- | --- |
| [FOAID](https://www.foaidindia.in/) | Design / furniture / interiors festival |
| [ET B2B / CPO](https://b2b.economictimes.indiatimes.com/cpo-conclave) | Procurement & CXO summits |
| [ITPO calendar](https://www.itpo.gov.in/itpo-event) | Bharat Mandapam trade fairs |
| [IICC Yashobhoomi](https://www.iiccnewdelhi.com/public/event-list) | Dwarka-side expos (e.g. INDEXPLUS) |
| [TiEcon Delhi-NCR](https://www.tiecon-delhi.in/) | Founders & investors |
| [AllEvents Delhi](https://allevents.in/delhi) | City aggregator / meetups |
| [delhi2go API](https://delhi2go.in/developers) | Optional JSON city feed |

See **Data sources** in the app for the full playbook.
