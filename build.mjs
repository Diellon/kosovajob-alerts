// Builds workflow.json from parse.js and marksent.js.
import { readFileSync, writeFileSync } from 'node:fs';

const src = f => readFileSync(new URL(f, import.meta.url), 'utf8');
const get = (id, name, url, x, options = {}) => ({
  id, name, type: 'n8n-nodes-base.httpRequest', typeVersion: 4.2, position: [x, 0],
  executeOnce: true, onError: 'continueRegularOutput', // one broken site must not stop the others
  parameters: { url, sendHeaders: true, headerParameters: { parameters: [{ name: 'User-Agent', value: 'Mozilla/5.0 (personal job alert)' }] },
    options: { timeout: 30000, response: { response: { responseFormat: 'text' } }, ...options } },
});
const code = (id, name, file, x) => ({ id, name, type: 'n8n-nodes-base.code', typeVersion: 2, position: [x, 0], parameters: { jsCode: src(file) } });

const chain = [
  { id: '1', name: 'Every 3 hours', type: 'n8n-nodes-base.scheduleTrigger', typeVersion: 1.2, position: [0, 0],
    parameters: { rule: { interval: [{ field: 'hours', hoursInterval: 3 }] } } },
  get('2', 'IT jobs', 'https://kosovajob.com/?jobIndustry=15', 220),
  get('3', 'All jobs', 'https://kosovajob.com/', 440),
  get('7', 'PortalPune', 'https://portalpune.com/', 660),
  // shortcut: newest 10 pages (about a week of ads), raise maxRequests if the laptop is off for longer
  { ...get('8', 'ePunesimi', 'https://epunesimi.rks-gov.net/Home/PublicJobs', 880, { pagination: { pagination: {
    paginationMode: 'updateAParameterInEachRequest', parameters: { parameters: [{ type: 'qs', name: 'page', value: '={{ $pageCount + 1 }}' }] },
    paginationCompleteWhen: 'other', completeExpression: '={{ !String($response.body).includes("job-card") }}',
    limitPagesFetched: true, maxRequests: 10, requestInterval: 1000 } } }),
    retryOnFail: true, maxTries: 3, waitBetweenTries: 5000 }, // one bad page fails all 10
  code('4', 'Parse & filter new', './parse.js', 1100),
  { id: '5', name: 'Telegram', type: 'n8n-nodes-base.telegram', typeVersion: 1.2, position: [1320, 0], onError: 'continueRegularOutput',
    credentials: { telegramApi: { id: 'kosovajobTgCred1', name: 'Telegram PuneTeReja_bot' } },
    parameters: { chatId: process.env.CHAT_ID || 'PUT_YOUR_CHAT_ID_HERE', text: '={{ $json.text }}',
      additionalFields: { parse_mode: 'HTML', disable_web_page_preview: true, appendAttribution: false } } },
  code('9', 'Mark sent', './marksent.js', 1540),
];
const to = node => ({ main: [[{ node, type: 'main', index: 0 }]] });
const wf = {
  id: 'kosovajobAlerts1', // fixed so re-importing overwrites instead of duplicating
  name: 'Kosovo job alerts → Telegram',
  nodes: [...chain, { id: '6', name: 'Manual test', type: 'n8n-nodes-base.manualTrigger', typeVersion: 1, position: [0, 200], parameters: {} }],
  connections: { 'Manual test': to('IT jobs'), ...Object.fromEntries(chain.slice(0, -1).map((n, i) => [n.name, to(chain[i + 1].name)])) },
  settings: { executionOrder: 'v1' },
};
writeFileSync(new URL('./workflow.json', import.meta.url), JSON.stringify(wf, null, 2));
console.log('wrote workflow.json');
