// Builds workflow.json from parse.js. `node build.mjs --test` also runs parse.js against the live site twice.
import { readFileSync, writeFileSync } from 'node:fs';

const code = readFileSync(new URL('./parse.js', import.meta.url), 'utf8');
const UA = { sendHeaders: true, headerParameters: { parameters: [{ name: 'User-Agent', value: 'Mozilla/5.0 (personal job alert)' }] } };
const text = { options: { response: { response: { responseFormat: 'text' } } } };

const wf = {
  id: 'kosovajobAlerts1', // fixed so re-importing overwrites instead of duplicating
  name: 'KosovaJob IT/Cyber → Telegram',
  nodes: [
    { id: '1', name: 'Every 3 hours', type: 'n8n-nodes-base.scheduleTrigger', typeVersion: 1.2, position: [0, 0],
      parameters: { rule: { interval: [{ field: 'hours', hoursInterval: 3 }] } } },
    { id: '6', name: 'Manual test', type: 'n8n-nodes-base.manualTrigger', typeVersion: 1, position: [0, 200], parameters: {} },
    { id: '2', name: 'IT jobs', type: 'n8n-nodes-base.httpRequest', typeVersion: 4.2, position: [220, 0],
      parameters: { url: 'https://kosovajob.com/?jobIndustry=15', ...UA, ...text } },
    { id: '3', name: 'All jobs', type: 'n8n-nodes-base.httpRequest', typeVersion: 4.2, position: [440, 0],
      parameters: { url: 'https://kosovajob.com/', ...UA, ...text } },
    { id: '4', name: 'Parse & filter new', type: 'n8n-nodes-base.code', typeVersion: 2, position: [660, 0],
      parameters: { jsCode: code } },
    { id: '5', name: 'Telegram', type: 'n8n-nodes-base.telegram', typeVersion: 1.2, position: [880, 0],
      retryOnFail: true, maxTries: 3, waitBetweenTries: 5000,
      credentials: { telegramApi: { id: 'kosovajobTgCred1', name: 'Telegram PuneTeReja_bot' } },
      parameters: { chatId: process.env.CHAT_ID || 'PUT_YOUR_CHAT_ID_HERE', text: '={{ $json.text }}',
        additionalFields: { parse_mode: 'HTML', disable_web_page_preview: true, appendAttribution: false } } },
  ],
  connections: {
    'Every 3 hours': { main: [[{ node: 'IT jobs', type: 'main', index: 0 }]] },
    'Manual test': { main: [[{ node: 'IT jobs', type: 'main', index: 0 }]] },
    'IT jobs': { main: [[{ node: 'All jobs', type: 'main', index: 0 }]] },
    'All jobs': { main: [[{ node: 'Parse & filter new', type: 'main', index: 0 }]] },
    'Parse & filter new': { main: [[{ node: 'Telegram', type: 'main', index: 0 }]] },
  },
  settings: { executionOrder: 'v1' },
};
writeFileSync(new URL('./workflow.json', import.meta.url), JSON.stringify(wf, null, 2));
console.log('wrote workflow.json');

if (process.argv.includes('--test')) {
  const get = u => fetch(u, { headers: { 'User-Agent': 'Mozilla/5.0 (personal job alert)' } }).then(r => r.text());
  const data = { 'IT jobs': await get('https://kosovajob.com/?jobIndustry=15'), 'All jobs': await get('https://kosovajob.com/') };
  const store = {};
  const run = () => new Function('$', '$getWorkflowStaticData', code)(n => ({ first: () => ({ json: { data: data[n] } }) }), () => store);
  const first = run(), second = run();
  first.forEach(m => console.log(m.json.text, '\n---'));
  console.assert(first.length > 0, 'first run should find jobs');
  console.assert(first.every(m => m.json.text.length <= 4096), 'message too long');
  console.assert(second.length === 0, 'second run should send nothing (dedupe)');
  console.log(`OK: ${first.length} message(s) first run, ${second.length} second run`);
}
