# Kosovo job alerts

An n8n workflow that checks three Kosovo job sites every 3 hours and sends new entry-level
IT support, computer and customer support jobs to me on Telegram, so I don't have to check
the sites by hand.

Sites: [KosovaJob](https://kosovajob.com), [ePunësimi](https://epunesimi.rks-gov.net) (state portal)
and [PortalPune](https://portalpune.com).

## How it works

1. Downloads the job lists. If one site is down, the others still go out.
2. `parse.js` pulls the job cards out of the HTML and sorts titles by keyword, in English and
   Albanian: ⭐ IT support and security, 💻 other computer work, 🎧 customer support. Programming,
   senior, management and sales roles, and jobs that need other languages, are dropped.
3. The same job on two sites is sent once.
4. New jobs go to Telegram, split into several messages if over Telegram's 4096-character limit.
5. `marksent.js` remembers a job only after Telegram accepted it, so a failed send is retried
   on the next run. Jobs are forgotten 90 days after they were last listed.
6. If a site gives no jobs twice in a row (down, or a new layout), a warning is sent.

## Run it

n8n runs in Docker on my laptop.

```sh
node test.mjs          # offline tests
node test.mjs --live   # prints what the real sites give now, sends nothing
CHAT_ID=<your telegram chat id> node build.mjs   # writes workflow.json
docker cp workflow.json n8n:/tmp/
docker exec n8n n8n import:workflow --input=/tmp/workflow.json
docker exec n8n n8n publish:workflow --id=kosovajobAlerts1
docker restart n8n
```

The Telegram bot token is stored as an n8n credential, not in this repo.
`workflow.json` is generated and not committed, because it contains the chat ID.
