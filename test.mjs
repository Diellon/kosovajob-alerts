// `node test.mjs` checks the filter and the sending rules offline. `node test.mjs --live` prints what the real sites give now.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const src = f => readFileSync(new URL(f, import.meta.url), 'utf8');
const items = a => ({ all: () => a.map(json => ({ json })) });
export function run(pages, store) {
  const $ = n => items([].concat(pages[n] ?? []).map(data => (data === null ? { error: 'x' } : { data })));
  return new Function('$', '$getWorkflowStaticData', src('./parse.js'))($, () => store).map(m => m.json);
}
export function markSent(msgs, results, store) {
  new Function('$', '$input', '$getWorkflowStaticData', src('./marksent.js'))(() => items(msgs), items(results), () => store);
}
export const kj = (id, title, co = 'acme', city = 'Prishtinë') => `<div class="jobListCnts x" jobID="${id}"><a class="kj-jc__hit" href="https://kosovajob.com/${co}/j${id}" aria-label="${title}"></a><div class="jobListTitle kj" date="2027-01-08 23:55:00">${title}</div><span class="jobListCity k"><svg/><span>${city}</span></span></div>`;
export const pp = (id, title, co = 'Acme', city = 'Prishtinë') => `<article class="portal-mobile-latest-card x" wire:key="latest-mobile-job-${id}"><a href="u"><img\n src="l"\n alt="${co}"></a><h3><a href="https://portalpune.com/jobs/${id}-x">${title}</a></h3><span><img src="i/pin.svg" alt="">${city}</span><span><img src="c.svg"><span>5 ditë</span></span></article>`;
export const ep = (id, title, co = 'Acme SH.P.K.', tag = '') => `<article class="job-card"><a class="job-card-company" href="/Home/PublicJobDetails/${id}" title="x">${co}</a><span>€500 - €500 (Bruto)</span><span>Afati: 08.01.2027</span><span>Vendndodhja: Prishtinë</span><span>Masë aktive: Skema 1.4 &quot;Superpuna&quot;</span>${tag && `<span class="job-tag">${tag}</span>`}<p class="job-card-title">${title}</p></article>`;
const filler = { 'IT jobs': kj(1, 'Senior X'), 'All jobs': kj(1, 'Senior X'), PortalPune: pp(1, 'Kuzhinier'), ePunesimi: ep('a', 'Kuzhinier') };
const ok = { ok: true };

if (process.argv.includes('--live')) {
  const get = u => fetch(u, { headers: { 'User-Agent': 'Mozilla/5.0 (personal job alert)' } }).then(r => r.text());
  const ePunesimi = [];
  for (let p = 1; p <= 10; p++) { ePunesimi.push(await get('https://epunesimi.rks-gov.net/Home/PublicJobs?page=' + p)); await new Promise(r => setTimeout(r, 1000)); }
  const pages = { 'IT jobs': await get('https://kosovajob.com/?jobIndustry=15'), 'All jobs': await get('https://kosovajob.com/'), PortalPune: await get('https://portalpune.com/'), ePunesimi };
  const store = {}, msgs = run(pages, store);
  for (const m of msgs) { console.log(m.text, '\n---'); assert(m.text.length <= 4096); }
  markSent(msgs, msgs.map(() => ok), store);
  assert.equal(run(pages, store).length, 0, 'second run sends nothing');
} else {
  const tierOf = title => { const t = run({ ...filler, 'All jobs': kj(2, title) }, {})[0]?.text; return !t ? '-' : t.includes('Best fit') ? '⭐' : t.includes('Other computer') ? '💻' : '🎧'; };
  const want = {
    '⭐': ['Junior IT-SUPPORT', 'IT Administratë', 'Teknik i Kamerave dhe Rrjeteve LAN', 'Support Consultant L1 – L2', 'Zyrtar për Teknologji Informative', 'IT Support / Developer', 'SOC Analyst', 'Teknik i rrjeteve të TIK', 'Junior Cyber Security Analyst', 'Zyrtar i lartë TI-së për administrim të platformave', 'Operator i qendrës së të dhënave', 'Administrator/e i/e Sistemeve', 'Information Technology Officer', 'Service Desk Agent', 'it support', 'IT Project Assistant', 'Zyrtar për TIK në Drejtorinë e Administratës', 'Agjent i Mbështetjes Teknike', 'Teknik i Fibrës Optike'],
    '💻': ['Data Entry Clerk', 'Specialist për E-Commerce', 'QA Tester', 'Asistente Administrative, Shitës/e, Arkatare, Asistent/e për E-commerce', 'Mirëmbajtës/e i/e uebfaqes', 'Testues i Softuerit'],
    '🎧': ['Call Center Agent (English)', 'Agjent ne Qendren e Thirrjeve- Prishtine', 'Customer Service Representative for UK E-Commerce Companies (Remote)', 'Operator/e i/e Call Center-it', 'Agjent i thirrjeve', 'Operator/e Telefonik/e', 'Contact Center Agent', 'Agjent i Mbështetjes së Klientëve', 'Client Support Specialist'],
    '-': ['Fullstack Developer', 'Zhvillues softueri', 'Machine Learning Engineer', 'Senior IT Administrator', 'Customer Support (m/w/d) Technischer Service', 'Bilingual (Spanish &amp; English) Customer Service Specialist', 'Roje Sigurie', 'Marketues në rrjet', 'Agjent Zhvillues i Tregut', 'Kuzhinier', 'Make it happen', 'Udhëheqës i Sektorit të Teknologjisë Informative', 'IT Team Leader', 'Agjent Call Center (Italisht)', 'Customer Support (w/m/d)', 'Shitës i pajisjeve kompjuterike', 'Agjente për Shitje Telefonike', 'Fullstack Developer (React, Azure)', 'Zyrtar për Mbrojtjen e të Dhënave Personale'],
  };
  for (const [t, titles] of Object.entries(want)) for (const x of titles) assert.equal(tierOf(x), t, x);

  // State portal: a wrong occupation tag does not hide the employer's own title, and "except ICT" is not ICT.
  const tagged = (title, tag) => run({ ...filler, ePunesimi: ep('t', title, 'Acme', tag) }, {})[0]?.text ?? '';
  assert.match(tagged('IT Support', 'Koordinator i inventarit'), /Other computer/);
  assert.equal(tagged('Profesionistët e shitjes teknike (përveç TIK)', 'Përfaqësues i Shitjeve'), '');
  assert.equal(tagged('Zhvilluesit e softuerit', 'Zhvillues softueri'), '');

  // Same job on two sites is sent once and both IDs are remembered; different companies are not merged.
  let store = {}, pages = { ...filler, 'All jobs': kj(2, 'IT Support', 'pri-tech'), PortalPune: pp(3, 'IT Support', 'PRI Tech') + pp(4, 'IT Support', 'Other Co'), ePunesimi: ep('b', 'IT Support', 'PRI Tech shpk') };
  let msgs = run(pages, store);
  assert.deepEqual(msgs[0].ids.sort(), ['2', 'ep:b', 'pp:3', 'pp:4']);
  assert.match(msgs[0].text, /2 new job/);
  // Not remembered until Telegram accepts it.
  markSent(msgs, [{ error: 'down' }], store);
  assert.equal(run(pages, store).length, 1);
  markSent(msgs, [ok], store);
  assert.equal(run(pages, store).length, 0);
  // IDs sent by the old version (KosovaJob only) also silence the copies on new sites.
  assert.deepEqual(run(pages, { seen: { 2: Date.now() } })[0].ids, ['pp:4']);
  // One broken site: others still send, warning from the 6th failure until delivered.
  store = { fails: { PortalPune: 4 } }; pages = { ...filler, PortalPune: null, 'All jobs': kj(2, 'IT Support') };
  msgs = run(pages, store); // 5th failure
  assert(msgs.length === 1 && !msgs[0].text.includes('⚠️'));
  assert.match(run(pages, store)[0].text, /⚠️.*PortalPune/);
  msgs = run(pages, store); // warning not delivered yet, so it is still there
  assert.match(msgs[0].text, /⚠️.*PortalPune/);
  markSent(msgs, [ok, ok], store);
  assert.equal(run(pages, store).length, 0);
  // The same title and company in another city is another job.
  msgs = run({ ...filler, 'All jobs': kj(2, 'Call Center', 'kujtesa'), PortalPune: pp(3, 'Call Center', 'Kujtesa') + pp(4, 'Call Center', 'Kujtesa', 'Pejë') }, {});
  assert.match(msgs[0].text, /2 new job/);
  // A sent ad that stays listed for more than 90 days is not sent again.
  assert.equal(run({ ...filler, 'All jobs': kj(2, 'IT Support') }, store = { seen: { 2: Date.now() - 89 * 864e5 } }).length, 0);
  assert(Date.now() - store.seen[2] < 1000);
  assert.throws(() => run({}, {}), /offline/);
  // Long lists are split, nothing lost, HTML escaped.
  msgs = run({ ...filler, 'All jobs': Array.from({ length: 80 }, (_, i) => kj(100 + i, `IT Support &lt;${i}&gt; &amp; more`)).join('') }, {});
  assert(msgs.length > 1 && msgs.every(m => m.text.length <= 4096));
  assert.equal(msgs.flatMap(m => m.ids).length, 80);
  assert(msgs[0].text.includes('&lt;') && !/<\d/.test(msgs[0].text));
  console.log('all tests passed');
}
