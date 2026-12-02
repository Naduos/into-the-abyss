// Schickt die von tests/lb_runs.py erzeugten Payloads durch lbValidate des echten Workers. node tests/lb_validate.mjs /tmp/lb_runs.json
import fs from 'node:fs';
const code = fs.readFileSync('/home/claude/dev/cloudflare/leaderboard-worker.js', 'utf8').split('export default')[0];
const lbValidate = new Function(code + '\nreturn lbValidate;')();
const d = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
for(const r of d.runs) for(const b of r.sub){ const v = lbValidate(b);
  console.log(r.name.padEnd(18), 'players', b.players, 'fl', JSON.stringify(b.fl), 'ol', JSON.stringify(b.ol), '->', v.err ? 'REJECT ' + v.err : 'ok'); }
