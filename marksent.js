// Runs after Telegram: remember only the jobs in messages Telegram accepted, so a failed send is retried next run.
const store = $getWorkflowStaticData('global');
const messages = $('Parse & filter new').all();
let failed = 0;
$input.all().forEach((sent, i) => {
  if (!sent.json.ok) { failed++; return; }
  for (const id of messages[i].json.ids) store.seen[id] = Date.now();
});
return [{ json: { failed } }];
