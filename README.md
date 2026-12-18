# RiftLedger frontend

Next.js App Router UI for the RiftLedger MVP. Talks to Nest (`lolesvida-api`) via **`NEXT_PUBLIC_API_URL` only** — no hardcoded API host in application code.

## Connect to `lolesvida-api`

1. Start the API (`backend/`, port **3001**) with CORS allowing this UI:

```bash
# backend/.env
CORS_ORIGINS=http://127.0.0.1:5173,http://localhost:5173
```

2. Point the UI at the API:

```bash
cp .env.example .env.local
# NEXT_PUBLIC_API_URL=http://127.0.0.1:3001
```

3. Run the UI:

```bash
npm install
npx next dev --turbopack -H 127.0.0.1 -p 5173
```

Open [http://127.0.0.1:5173](http://127.0.0.1:5173).

| Env | Purpose |
|-----|---------|
| `NEXT_PUBLIC_API_URL` | Nest base URL (no trailing slash). **Required.** |
| `RIOT_TXT_TOKEN` | Optional token for `GET /riot.txt` |

## Compliance

| Path | Behavior |
|------|----------|
| `/riot.txt` | Returns `RIOT_TXT_TOKEN` as `text/plain`, or **404** if unset |
| `/terms` | Terms of Service (post-game only; no MMR/ELO / Arena augments) |
| `/privacy` | Privacy Policy (PostgreSQL cache; Riot + Data Dragon) |
| Footer | Official Riot disclaimer + Legal Jibber Jabber link |

Do not register a domain/app in the Riot Developer Portal without Juan Pablo's OK.

## Policy surface

Post-game analysis of Summoner's Rift + ARAM only. No live-game tools, no alternative MMR/ELO, no Arena augment/item winrates.
