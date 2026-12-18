# lolesvida-front

Next.js App Router UI for **lolesvida** — post-game League of Legends analysis (pool real, tilt/sesiones, retos, impacto de parche). LoLNexus-minimal light/dark UI.

Talks to Nest (`lolesvida-api`) via **`NEXT_PUBLIC_API_URL`**. If unset or the API is unreachable, the app **auto-falls back to realistic mock data** (no broken error wall).

## Quick start

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://127.0.0.1:5182](http://127.0.0.1:5182) (high port — Cursor steals low localhost ports).

Default profile: **lolesvida#0000** · LAN (`la1`).

| Env | Purpose |
|-----|---------|
| `NEXT_PUBLIC_API_URL` | Nest base URL (no trailing slash). Empty → mock-only. |
| `NEXT_PUBLIC_SITE_URL` | Canonical origin for OG / robots / sitemap |
| `NEXT_PUBLIC_ADS_ENABLED` | Ad placeholders (default `false`) |
| `RIOT_TXT_TOKEN` | Optional token for `GET /riot.txt` |

## Connect to `lolesvida-api`

```bash
# backend/.env
CORS_ORIGINS=http://127.0.0.1:5182,http://localhost:5182

# frontend/.env.local
NEXT_PUBLIC_API_URL=http://127.0.0.1:3001
```

## Compliance

| Path | Behavior |
|------|----------|
| `/riot.txt` | Returns `RIOT_TXT_TOKEN` as `text/plain`, or **404** if unset |
| `/terms` | Terms of Service (post-game only) |
| `/privacy` | Privacy Policy |
| Footer | Official Riot disclaimer + Legal Jibber Jabber link |

## Policy surface

Post-game analysis of Summoner's Rift + ARAM, plus an En vivo roster (champions, spells, ranks and champion win rate) ready for spectator-v5. No in-match assistance, no alternative MMR/ELO, no Arena augment/item winrates.
