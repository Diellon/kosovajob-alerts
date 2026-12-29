// n8n Code node ("Run Once for All Items"). Paste of this file lives in workflow.json — run `node build.mjs` after editing.
// Titles are matched with accents stripped (ë → e, ç → c), so write the patterns without them.
const ACRONYM = /\b(I\.?T|ICT|TIK?|SOC|NOC)\b/; // case-sensitive: "it" is also an English word
const BEST = /(help|service)[ -]?desk|\bit[ -](support|admin|tech|teknik|officer|specialist|assist|asist|intern|praktik)|(tech\w*|teknik\w*|application|software|systems?|desktop|user|office 365|microsoft 365) support|mbeshtetj\w* (e |se |te )*(teknik|perdorues)|support (consultant|technician|engineer|analyst)|network|\brrjet|teknologji\w* (se |e |te )?inform|information technolog|informatik|cyber|kibernet|information security|siguri\w* (e |se )?inform|security (analyst|engineer|operations|specialist|intern)|pentest|penetration|system\w* admin|sysadmin|administr(ator|ues)\w* (i |e |te |se )*(sistem|rrjet|server)|data cent|qendr\w* se te dhenave|fib(er|r)\w* optik|fiber optic|tekni\w* (i |e |per |te )*tele[ck]om|kompjuter|computer|hardware|cctv|kamera(ve)?\b|azure|linux/i;
const OTHER = /data.?entry|te dhenave|\be[- ]?commerce|mirembajt\w* (i |e |te )*(ueb|web)|testues\w* (i |e |te )*softuer|back.?office|\bQA\b|software test|\btester/i;
const CALLS = /(call|contact).?cent|call (agent|operator)|qend[er]+\w* (se |e |te )*(thirrje|kontakti|telefonik)|(agjent|operator)\w* (i |e |te |per )*(thirrje|telefon)|(customer|client) (support|service|care|success|experience)|support (agent|specialist|representative)|(kujdes|sherbim|mbeshtetj)\w* (te |i |e |se |ndaj |per |me )*(klient|konsumator)|(live|online) chat|chat (agent|operator|support)/i;
const SUPPORT = /support|(help|service)[ -]?desk|mbeshtetj|tekni|technic|admin|mirembajt|network|\brrjet/i;
const PROGRAMMING = /developer|zhvillues|programer|programmer|programues|full.?stack|front.?end|back.?end|software engineer|inxhinier\w* (i |e |te )*softuer|data (engineer|scientist)|(inxhinier|shkencetar)\w* (i |e )*te dhenave|machine learning|\b(AI|ML)\b|devops|scrum master|product owner/i;
const EXCLUDE = /senior|\blead(er)?\b|supervi[sz]or|mbikeqyr|udheheq|\bshef|head of|manager|menaxher|architect|arkitekt|principal|chief|director\b|drejtor(?!ia|ine|ise|at)|mbrojtj\w* (e |se )*te dhenave|\bcto\b|\bcoo\b|guard|\broje|\bsales\b|network marketing|business develop|development executive|\bcnc\b|mesimdhenes|mesues|teacher|profesor|rrjet\w* (te |e )*(social|elektri|ujes|kanaliz|shperndar|ngroh|termik)/i;
const TRADE = /shites|arkatar|marketues|bookkeep|kontabil/i; // one bad job in a comma list does not sink the others
const LANGUAGE = /german|gjerman|deutsch|m\/w|w\/m|kunden|french|freng|frenc|dutch|holand|spanish|spanj|itali|portug|greek|greq|turkish|turqi|swedish|norwegian|danish/i;
const ABROAD = /libya|\blibi|jashte vendit/i;
const ENTRY = /junior|intern\b|internship|praktik|trainee|entry|graduate|student|support|help ?desk|technician|tekni/i;
const TIERS = ['⭐ <b>Best fit</b>', '💻 <b>Other computer work</b>', '🎧 <b>Customer support</b>'];

const now = Date.now();
const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const clean = s => (s || '').replace(/<[^>]+>/g, ' ')
  .replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (m, d, x, n) => d ? String.fromCodePoint(+d) : x ? String.fromCodePoint(parseInt(x, 16)) : NAMED[n] ?? m)
  .replace(/\s+/g, ' ').trim();
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const cards = (html, start) => html.split(start).slice(1);
const pick = (s, re) => (s.match(re) || [])[1] || '';
const dayMonth = ms => new Date(ms).toLocaleDateString('en-GB', { timeZone: 'Europe/Belgrade', day: '2-digit', month: '2-digit' }).replace('/', '.');

const kosovajob = it => html => cards(html, '<div class="jobListCnts ').map(c => {
  const url = pick(c, /kj-jc__hit" href="([^"]+)"/);
  return {
    site: 'KosovaJob', it, url,
    id: pick(c, /jobID="(\d+)"/),
    title: clean(pick(c, /kj-jc__hit" href="[^"]+" aria-label="([^"]*)"/)),
    company: pick(url, /kosovajob\.com\/([^/]+)\//).replace(/-/g, ' '),
    city: clean(pick(c, /jobListCity[^>]*>[\s\S]*?<span>([^<]*)<\/span>/)),
    deadline: pick(c, /jobListTitle[^"]*" date="\d+-([\d-]{5})/).split('-').reverse().join('.'),
  };
});
const epunesimi = html => cards(html, '<article class="job-card">').map(c => {
  const id = pick(c, /PublicJobDetails\/([\w-]+)/);
  const title = clean(pick(c, /job-card-title">([^<]*)</));
  const tags = [...c.matchAll(/class="job-tag">([^<]*)</g)].map(m => clean(m[1]).replace(/^[\d.]+ - /, ''));
  return {
    site: 'ePunësimi', id: id && 'ep:' + id, url: 'https://epunesimi.rks-gov.net/Home/PublicJobDetails/' + id,
    title: tags.join(' / ') || title, // a tag names the occupation, the title is then usually only its broad group
    alt: title,
    company: clean(pick(c, /job-card-company"[^>]*>([^<]*)</)),
    city: clean(pick(c, /Vendndodhja: ([^<]*)</)),
    deadline: pick(c, /Afati: (\d+\.\d+)/),
    extra: [pick(c, /<span>(€[^<]*?) \(Bruto/).replace(/^(€\S+) - \1$/, '$1'), /Superpuna/.test(c) && 'Superpuna (18–29)'],
  };
});
const portalpune = html => cards(html, '<article class="portal-mobile-latest-card').map(c => {
  const id = pick(c, /latest-mobile-job-(\d+)/), days = pick(c, /<span>(\d+) dit/) || (/Mbyllet sot/.test(c) ? '0' : ''); // "closes today"
  return {
    site: 'PortalPune', id: id && 'pp:' + id,
    url: pick(c, /<h3>\s*<a href="([^"]+)"/), title: clean(pick(c, /<h3>\s*<a [^>]*>([^<]*)</)),
    company: clean(pick(c, /<img\s+src="[^"]*"\s+alt="([^"]*)"/)),
    city: clean(pick(c, /pin\.svg"[^>]*>([^<]*)</)),
    deadline: days && dayMonth(now + days * 864e5),
  };
});

// Node name → parser. A node that failed has no `data`, so it parses to zero jobs.
const SOURCES = { 'IT jobs': kosovajob(true), 'All jobs': kosovajob(false), 'PortalPune': portalpune, 'ePunesimi': epunesimi };
const found = Object.entries(SOURCES).map(([name, parse]) =>
  [name, parse($(name).all().map(i => i.json.data || '').join('\n')).filter(j => j.id && j.url && j.title)]);
if (found.every(([, jobs]) => !jobs.length)) throw new Error('No jobs from any site: offline?');

// Only persists for the active workflow, not manual test runs.
const store = $getWorkflowStaticData('global');
store.seen ??= {};
store.fails ??= {};
for (const [id, t] of Object.entries(store.seen)) if (now - t > 90 * 864e5) delete store.seen[id];

const msgs = [];
for (const [name, jobs] of found) {
  store.fails[name] = jobs.length ? 0 : (store.fails[name] || 0) + 1;
  // Warn from the 6th failure in a row (about 6 hours), at most weekly. The id is remembered like a job's, so an undelivered warning is retried.
  const warned = 'warn:' + name;
  if (jobs.length) delete store.seen[warned];
  if (store.fails[name] >= 6 && !(now - store.seen[warned] < 7 * 864e5)) msgs.push({ text: `⚠️ No jobs read from "${name}" ${store.fails[name]} times in a row. The site may be down or its layout changed.`, ids: [warned] });
}

function tier(j, title = j.title) {
  // "Administrator/e i/e sistemeve" → "Administrator i sistemeve"
  const t = plain(title).replace(/[/-](e|ja)\b/gi, '').split(',').filter(p => !TRADE.test(p)).join(',');
  if (!t) return -1;
  if (EXCLUDE.test(t) || LANGUAGE.test(t) || ABROAD.test(t)) return -1;
  if (PROGRAMMING.test(t) && !SUPPORT.test(t) && !CALLS.test(t)) return -1;
  if (ACRONYM.test(t) || BEST.test(t)) return 0;
  if (CALLS.test(t)) return 2;
  return OTHER.test(t) || j.it ? 1 : -1;
}
// Employers pick the wrong occupation tag, so their own title gets a second look. It is often just the tag's broad group, so never "best fit".
function anyTier(j) {
  const t = tier(j);
  return t >= 0 || !j.alt ? t : [1, 1, 2][tier(j, j.alt.replace(/\(përveç[^)]*\)/i, ''))] ?? -1;
}
const key = j => plain(j.title + '|' + j.company.replace(/[^\p{L}\d]/gu, '').slice(0, 5) + '|' + j.city).toLowerCase().replace(/[^a-z\d|]/g, '');

const byId = new Map();
for (const [, jobs] of found) for (const j of jobs) if (!byId.has(j.id)) byId.set(j.id, { ...j, tier: anyTier(j), ids: [j.id] });
const wanted = [...byId.values()].filter(j => j.tier >= 0);

// The same job on two sites is sent once; the copy's ID travels with the first so both get remembered.
const fresh = [], old = wanted.filter(j => store.seen[j.id]);
for (const j of wanted) {
  if (store.seen[j.id]) { store.seen[j.id] = now; continue; } // still listed: keep remembering it
  const same = o => o.site !== j.site && key(o) === key(j);
  if (old.some(same)) { store.seen[j.id] = now; continue; }
  const twin = fresh.find(same);
  if (twin) twin.ids.push(j.id); else fresh.push(j);
}
fresh.sort((a, b) => a.tier - b.tier || ENTRY.test(plain(b.title)) - ENTRY.test(plain(a.title)));

// Telegram caps a message at 4096 chars; split into chunks. "Mark sent" stores each chunk's ids once it is delivered.
let cur = { text: `💼 <b>${fresh.length} new job(s)</b>`, ids: [] }, section = -1;
for (const j of fresh) {
  const info = [j.city && '📍 ' + j.city, j.deadline && '⏳ ' + j.deadline, ...(j.extra || []), j.site].filter(Boolean).map(esc).join(' · ');
  const line = `\n<a href="${esc(j.url)}">${esc(j.title)}</a>${j.company ? ' – ' + esc(j.company) : ''}\n   ${info}`;
  if (cur.text.length + line.length > 3800) { msgs.push(cur); cur = { text: '', ids: [] }; section = -1; }
  if (section !== j.tier) { cur.text += `\n\n${TIERS[j.tier]}`; section = j.tier; }
  cur.text += line;
  cur.ids.push(...j.ids);
}
if (fresh.length) msgs.push(cur);
return msgs.map(json => ({ json }));
