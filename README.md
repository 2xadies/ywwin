# YWWIN Quest + points server

## What this is
- `public/index.html` is the game. By default it keeps YWWIN in the player's browser (demo).
- `server.js` is a points server with no dependencies. It keeps balances, limits daily earning, records spending and prizes, and serves the leaderboard. It also serves the game, so one deployment runs everything.

## Run it on your computer
1. Install Node.js 16 or newer.
2. In this folder run: `ADMIN_KEY=choose-a-secret node server.js` (on Windows PowerShell: `$env:ADMIN_KEY="choose-a-secret"; node server.js`)
3. Open http://localhost:8787/?api=http://localhost:8787

## Put it online
Any host that runs Node works (Render, Railway, Fly.io, a VPS). Set `ADMIN_KEY` and keep the `ywwin-db.json` file on a persistent disk.
Players then open `https://your-host/?api=https://your-host`.
To make that the default, set `apiBase` and `mode:"api"` in `PTS_CFG` near the top of the game's script.

## API (what the game calls)
| Call | Purpose |
|---|---|
| POST /api/login `{name, token?}` | Create or log in a player. Returns a token. |
| GET /api/me | Balance, lifetime points, points earned today |
| POST /api/earn `{amount, reason:"play"|"bonus"}` | Add points. Limits: 120 "play" and 150 "bonus" per day, 70 per request |
| POST /api/spend `{amount, reason}` | Spend points. Fails if the balance is too low |
| POST /api/redeem `{item, cost}` | Spend points on a prize and get a code. The order is stored |
| GET /api/leaderboard | Top 20 by lifetime points |
| GET /admin/orders?key=ADMIN_KEY | List of prize orders for your team to fulfil |

## Connecting your company's existing points system
Keep the game as is and make the existing system answer the same endpoints, or ask your developers to add a thin proxy that does. The game only uses `PTS` in `index.html`, so a different backend means changing that one block.

## Known limits (read before going live)
- Login is by player name plus a token saved in the browser. It is not real account security. For real accounts, use your company's sign-in and send its token in the Authorization header.
- The game still calculates rewards in the browser. The server caps them, but a determined cheater could claim the daily maximum without playing. Fully secure rewards need the server to run the fights.
- Prizes (vouchers, tickets) are only records. Your team has to fulfil them and decide the legal rules for any real-world reward.
