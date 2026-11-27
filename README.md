# NCR Radar

Dashboard of **Delhi NCR networking events** — design/furniture festivals, CXO summits, trade expos, and AI/startup rooms — so people at **Darveo** (AI agentic solutions) can decide where to show up.

## What you get

- Upcoming / past event list with filters (category, city, Darveo fit, interest)
- Mark events **Interested / Going / Skip** (saved in the browser)
- **Data sources** page explaining where listings come from and how to expand the feed
- `/api/events` curated feed, with optional live merge from delhi2go when `DELHI2GO_API_KEY` is set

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
