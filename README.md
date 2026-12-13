# CFB Companion ACC

A college football companion web app for the ACC dynasty league. Built with Next.js, TypeScript, and Tailwind CSS.

## Features

- **Home Dashboard** — Season overview with standings snapshot, featured games, rankings preview, and latest weekly post
- **Conference Standings** — Full ACC standings table with sortable columns, team-color accents, and streak indicators
- **Top 25 Rankings** — National poll with board/list view toggle, trend arrows, and week-by-week navigation
- **Weekly Schedule** — Game cards for each week with rivalry badges, scores, and network info
- **Weekly Post** — Structured recaps with text, stats, and highlight sections plus a week archive

## Tech Stack

- **Next.js 16** (App Router) with TypeScript
- **Tailwind CSS** for styling with ACC-branded dark theme
- **Static JSON data files** — no database needed
- **Framer Motion** for animations
- **Lucide React** for icons

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Updating Data

All league data lives in the `/data` directory as JSON files:

| File | Purpose |
|------|---------|
| `season-meta.json` | Current season, week, and phase |
| `teams.json` | All 15 ACC team metadata (colors, names, stadiums) |
| `coaches.json` | League coaches by season |
| `standings.json` | Conference standings by season |
| `rankings.json` | Top 25 poll by season and week |
| `schedule.json` | Game schedule by season and week |
| `weekly-posts.json` | Weekly recaps by season and week |
| `leagues.json` | League 1 / League 2 split by season (seasons left out were one conference) |

After each simulated week:
1. Update `season-meta.json` to advance the current week
2. Update `standings.json` with new records
3. Update `rankings.json` with the new poll
4. Update `schedule.json` with scores and next week's matchups
5. Write the weekly recap in `weekly-posts.json`
6. Commit and push — Vercel auto-deploys

### Starting a new season

Every data file is keyed by season, so past seasons stay in place and remain
browsable through the season picker on Schedule, Rankings, Standings, and
Weekly Post.

1. In `season-meta.json`, set `currentSeason`, reset `currentWeek` to `0` and
   `seasonPhase` to `preseason`, and add the year to `seasons`
2. Add the new season's key to `coaches.json`, `standings.json` (all teams
   0-0), `schedule.json`, `rankings.json` (preseason poll as week `0`), and
   `weekly-posts.json` (season preview as week `0`)

### League 1 / League 2 seasons

Starting with a split season, add that season to `leagues.json`. Seasons with
no entry (2027, 2028) keep the single ACC table, so history is untouched.

```json
{
  "2029": {
    "promotionSpots": 2,
    "relegationSpots": 2,
    "leagues": [
      { "id": "league-1", "name": "League 1", "shortName": "L1", "tier": 1, "teamIds": ["louisville", "..."] },
      { "id": "league-2", "name": "League 2", "shortName": "L2", "tier": 2, "teamIds": ["miami", "..."] }
    ]
  }
}
```

- In `standings.json`, `conferenceWins`/`conferenceLosses` are each team's
  record inside its own league (its in-game conference).
- The Standings page shows one table per league, plus a **Combined** toggle
  ranking everyone by overall record.
- `promotionSpots` / `relegationSpots` shade the top of League 2 and the
  bottom of League 1. Leave them out to hide the zones.

## Deployment

Deploy to [Vercel](https://vercel.com) with zero configuration:

```bash
npx vercel
```
