# Running Christmas Trio

Use Node 24. Run `npm ci`, `npm test` and `npm run build`.

* Serve `docs` over HTTP for GitHub Pages. The single-player game uses the shared rules engine and session storage. The online button opens the hosted multiplayer game. For a local preview use `python3 -m http.server 8000 -d docs`.
* The build also produces `dist` for the multiplayer worker. Copy `wrangler.example.json` to `wrangler.json`, set the database ID for a new Cloudflare D1 database, apply the migration in `drizzle`, then deploy with Wrangler. Keep credentials and room data out of Git.
* The checked-in Pages files include printable cards, music, art and font licenses. After editing the source, rebuild and commit the updated docs files. The game on the original host is deployed independently.
