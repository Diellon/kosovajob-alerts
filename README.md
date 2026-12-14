# KosovaJob alerts

An n8n workflow that checks [kosovajob.com](https://kosovajob.com) every 3 hours for new
IT and cyber security jobs and sends them to me on Telegram, so I don't have to check
the site by hand.

## How it works

1. Downloads the IT category page and the homepage (the homepage has every job, but no
   category on each card, so job titles are matched by keyword).
2. `parse.js` pulls the job cards out of the HTML and keeps titles that match IT/cyber
   keywords in English and Albanian, dropping senior, manager and unrelated roles.
3. Entry-level titles (junior, intern, support, technician…) are sorted to the top and
   marked with a star.
4. Job IDs already sent are remembered for 90 days, so nothing is sent twice.
5. New jobs go to Telegram, split into several messages if over Telegram's 4096-character limit.
6. If the site layout changes and no jobs can be parsed, the workflow fails loudly instead
   of silently sending nothing.

## Run it

n8n runs in Docker on my laptop.

```sh
CHAT_ID=<your telegram chat id> node build.mjs --test   # writes workflow.json and tests parse.js against the live site
docker cp workflow.json n8n:/tmp/
docker exec n8n n8n import:workflow --input=/tmp/workflow.json
docker exec n8n n8n publish:workflow --id=kosovajobAlerts1
docker restart n8n
```

The Telegram bot token is stored as an n8n credential, not in this repo.
`workflow.json` is generated and not committed, because it contains the chat ID.
