"""Zentraler Start wie die echte Heldenwahl (hs_*): dispatch/hostCommit({t:'start', seed, roles, party, specs, mode, formation}).
Die Subklasse steht immer in specs (Klasse -> Subklassen-id). Es gibt keinen Bildschirm "choose a Specialization" mehr.
Nutzung (Python): from startrun import start_run, DEFSPEC;  await start_run(pg, seed=7, specs={'knight':'templar','mage':'elemental'})
Nutzung (JS-Text): START_JS(seed, specs, mode) liefert den evaluate-String; in Node/Sim: START(seed, specs, mode) als JS-Funktion mit START_FN."""
import json
DEFSPEC = {'knight':'templar','mage':'elemental','assassin':'thief','ranger':'deadeye','brawler':'knockout','soulbinder':'soulforger','eldritch':'acolyte','singer':'melody'}
START_FN = "(seed, specs, mode, formation) => { const party = Object.keys(specs); const act = {t:'start', seed, roles:Object.fromEntries(party.map(id => [id,'host'])), party, specs, mode: mode || 'solo'}; if(formation && formation.length === party.length) act.formation = formation; dispatch(act); }"
def START_JS(seed, specs, mode='solo', formation=None):
    return f"({START_FN})({int(seed)}, {json.dumps(specs)}, {json.dumps(mode)}, {json.dumps(formation)})"
def full_specs(party, specs=None):
    return {c:(specs or {}).get(c, DEFSPEC[c]) for c in party}
async def start_run(pg, seed=21, specs=None, party=None, mode='solo', formation=None):
    sp = full_specs(party or list((specs or {}).keys()), specs)
    await pg.evaluate(START_JS(seed, sp, mode, formation))
    return sp

# Echter UI-Weg (Heldenwahl wie im Spiel): Team setzen, Heldenwahl oeffnen, "Start" klicken. team = {Klasse: Subklassen-id}
REAL_START_JS = """async (team) => { HSEL.team = team; HSEL.starting = false; showSoloSelect(); await sleep(400);
  document.querySelector('#hsStart').click(); for(let i = 0; i < 300 && !['map','hero'].includes(S.phase); i++){ const a = botStep(0); if(a && !busy()) botApply(a); await sleep(50); } return S.phase; }"""
