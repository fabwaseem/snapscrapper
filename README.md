# SnapScrapper

Web UI for downloading public Snapchat story videos by username. Enter a username, preview the profile and its videos, then download one video or all of them as a ZIP. It talks to the [SnapScrapper server](https://github.com/fabwaseem/snapscrapper-server).

## Run

```bash
npm install
echo "NEXT_PUBLIC_API_URL=http://localhost:5000" > .env.local
npm run dev
```

Start the server from `snapscrapper-server` first. There is no hosted demo at the moment.

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_API_URL` | Base URL of the SnapScrapper server (`/scrape`, `/download`, `/download-all`) |

## Tech stack

Next.js 14, React, TypeScript, Tailwind CSS, shadcn/ui.

## Notice

Only public content is read, and it relies on Snapchat's page markup, so it can break at any time. Respect Snapchat's terms and the rights of content owners.

## License

MIT, see [LICENSE](LICENSE).

Built by [Waseem Anjum](https://fabwaseem.com).
