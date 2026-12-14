// n8n Code node ("Run Once for All Items"). Paste of this file lives in workflow.json — run `node build.mjs` after editing.
const INCLUDE = /cyber|secur|siguri\s+(informative|kibernetike)|\bsoc\b|pentest|penetration|network|rrjet|help\s?desk|\bIT\b|devops|sysadmin|system admin|developer|software|programer|zhvillues|data analyst|\bqa\b|tester/i;
const EXCLUDE = /senior|\blead\b|head of|manager|menaxher|architect|arkitekt|principal|chief|director|drejtor|\bcto\b|\bcoo\b|guard|roje|sales|business develop|rrjeteve sociale|social media/i;
const ENTRY = /junior|intern|praktikant|trainee|entry|graduate|student|support|help\s?desk|technician|teknik/i;

function parse(html) {
  return html.split('<div class="jobListCnts ').slice(1).map(c => ({
    id: (c.match(/jobID="(\d+)"/) || [])[1],
    url: (c.match(/kj-jc__hit" href="([^"]+)"/) || [])[1],
    title: (c.match(/kj-jc__hit" href="[^"]+" aria-label="([^"]*)"/) || [])[1] || '', // still HTML-escaped, which Telegram HTML wants
    deadline: (c.match(/jobListTitle[^"]*" date="([\d-]+)/) || [])[1] || '?',
    city: (c.match(/jobListCity[^>]*>[\s\S]*?<span>([^<]*)<\/span>/) || [])[1] || '',
  })).filter(j => j.id && j.url);
}

const itJobs = parse($('IT jobs').first().json.data);
const allJobs = parse($('All jobs').first().json.data);
// Fail loudly if the site layout changes instead of silently sending nothing.
if (!itJobs.length || !allJobs.length) throw new Error(`kosovajob parse found ${itJobs.length} IT / ${allJobs.length} total cards — layout changed?`);

const byId = new Map();
for (const j of itJobs) byId.set(j.id, j);
for (const j of allJobs) if (INCLUDE.test(j.title)) byId.set(j.id, j);
const jobs = [...byId.values()].filter(j => !EXCLUDE.test(j.title));

// Remember sent IDs between runs (only persists for the active workflow, not manual test runs).
const store = $getWorkflowStaticData('global');
store.seen ??= {};
const now = Date.now();
for (const [id, t] of Object.entries(store.seen)) if (now - t > 90 * 864e5) delete store.seen[id];
const fresh = jobs.filter(j => !store.seen[j.id]);
fresh.forEach(j => { store.seen[j.id] = now; });

fresh.sort((a, b) => ENTRY.test(b.title) - ENTRY.test(a.title));
const lines = fresh.map(j => `${ENTRY.test(j.title) ? '⭐ ' : ''}<a href="${j.url}">${j.title}</a>\n   📍 ${j.city} · ⏳ ${j.deadline}`);

// Telegram caps a message at 4096 chars; split into chunks.
const msgs = [];
let cur = `💼 <b>${fresh.length} new IT/cyber job(s) on KosovaJob</b>\n`;
for (const l of lines) {
  if (cur.length + l.length > 3800) { msgs.push(cur); cur = ''; }
  cur += '\n' + l;
}
if (fresh.length) msgs.push(cur);
return msgs.map(text => ({ json: { text } }));
