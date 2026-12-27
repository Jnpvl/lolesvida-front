# lolesvida-front

Next.js App Router UI for **lolesvida** — post-game League of Legends analysis (pool real, tilt/sesiones, retos, impacto de parche). LoLNexus-minimal light/dark UI.

Uses Next.js Route Handlers (`/api/...`) on Vercel with a server-only **`RIOT_API_KEY`**. Everything on screen comes from the Riot API, Data Dragon or Riot's official patch notes. When a source is missing or fails, the page says so in Spanish and offers a retry; it never fills in invented data.

## Quick start

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://127.0.0.1:5182](http://127.0.0.1:5182) (high port — Cursor steals low localhost ports).

The home page is only a search box. Profiles live at `/summoner/<region>/<Nombre-TAG>` (regions: `la1`, `la2`, `na1`, `euw1`, `br1`, `kr`).

| Env | Purpose |
|-----|---------|
| `RIOT_API_KEY` | Server-only Riot key used by every Riot-backed route. Empty or rejected → `503 riot_key_unavailable`. |
| `NEXT_PUBLIC_SITE_URL` | Canonical origin for OG / robots / sitemap |
| `NEXT_PUBLIC_ADS_ENABLED` | Ad placeholders (default `false`) |
| `RIOT_TXT_TOKEN` | Optional token for `GET /riot.txt` |

## Data and limits

| Route | Source |
|-------|--------|
| `/api/dashboard?riotId&region` | Last 20 Solo/Duo, Flex and ARAM matches, rank, mastery, challenges, live game |
| `/api/live?riotId&region` | spectator-v5 |
| `/api/compare?aRiotId&aRegion&bRiotId&bRegion` | Last 20 matches of each player, all queues together |
| `/api/leaderboard?region&queue&tier` | league-v4 Challenger, Grandmaster and Master |
| `/api/builds/[slug]?region`, `/api/meta?region` | Recent Solo/Duo matches of the region's top 10 Challenger players |
| `/api/champions` | Data Dragon champion list |

Errors are JSON (`error`, `message`, `statusCode`): `400 invalid_riot_id` / `invalid_region`, `404 riot_not_found`, `429 riot_rate_limited`, `502 riot_unavailable`, `503 riot_key_unavailable`.

The Riot client stays under a development key (20 requests/s, 100 every 2 min) per server instance and caches finished matches for 7 days. Profiles, `/compare` and the OG image load the latest 20 matches per player (`PROFILE_MATCHES`). A first profile load takes about 30 requests, plus one per player when a match is live. If Riot returns only part of the data, the page shows what loaded without a notice, and that API response is never cached. The error states appear only when nothing loads.

## Compliance

| Path | Behavior |
|------|----------|
| `/riot.txt` | Returns `RIOT_TXT_TOKEN` as `text/plain`, or **404** if unset |
| `/terms` | Terms of Service (post-game only) |
| `/privacy` | Privacy Policy |
| Footer | Official Riot disclaimer + Legal Jibber Jabber link |

## Policy surface

Post-game analysis of Summoner's Rift + ARAM, plus an En vivo roster (champions, spells, ranks and champion win rate) from spectator-v5. No in-match assistance, no alternative MMR/ELO, no Arena augment/item winrates.
