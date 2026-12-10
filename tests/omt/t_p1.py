import sys; sys.path.insert(0,'/home/claude/dev/tests/omt')
from lib import *
KEY = sys.argv[1]; KEY = int(KEY) if KEY.isdigit() else KEY; HARD = 'hard' in sys.argv; TAG = '%s%s' % (KEY, 'h' if HARD else '')
EXP = {1:34, 2:48, 3:56, 4:68}
async def main():
  async with async_playwright() as p:
    br = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); errs=[]
    ctx, pg = await newpage(br, errs)
    await pg.evaluate("OPT.speed=6")
    r = await arrive(pg, KEY, HARD, hp=300); chk('[%s] Ablauf Raum 40 -> Abstimmung -> Sanctum -> Kampf' % TAG, r['room40'] and r['deeper']=='deeper' and r['sanct']=='finsanctum/sanctum' and r['boss'], r)
    await clr(pg); party = await pg.evaluate('formationLiving().map(h=>h.id)'); N = len(party)
    I = json.loads(await pg.evaluate("JSON.stringify(%s)" % INFO)); 
    boss = lambda: pg.evaluate("(()=>{const e=S.enemies.find(x=>x.key==='b_ommathra'); return {intent:e.intent, hp:e.hp, blk:e.block, mult:e.mult}})()")
    chk('[%s] Start: Ommathra HP' % TAG, I['hp'].split('/')[0] == I['hp'].split('/')[1], I['hp'])
    chk('[%s] Start: Watched = vorderster Held, Absicht Piercing Stare' % TAG, I['watched'] == party[0] and I['it']['n']=='Piercing Stare', I)
    exp = EXP[N] * (1.05 if HARD else 1)
    chk('[%s] Piercing Stare Wert (erwartet ~%s)' % (TAG, round(exp)), abs(I['it']['dmg'] - exp) <= 3, I['it'])
    await shot(pg, 'p1_%s_start' % TAG)
    # Runde 1: der LETZTE Held macht den meisten Schaden -> wird Watched, Stare trifft ihn
    top = party[-1]
    if N > 1:
        for h in party[:-1]: await play(pg, h, 'pholystrike') if False else None
        await play(pg, top, 'pholystrike'); await play(pg, top, 'pholystrike')
        # ein weiterer Held macht weniger Schaden
        if N > 2: await play(pg, party[1], 'pholystrike')
    else: await play(pg, party[0], 'pholystrike')
    await pg.evaluate("heroList().forEach(h=>{h.block=0})")
    h0 = await hps(pg); await shot(pg, 'p1_%s_r1' % TAG)
    ph = await end_round(pg); h1 = await hps(pg); I1 = json.loads(await pg.evaluate("JSON.stringify(%s)" % INFO)); await clr(pg)
    lost = {k: h0[k]-h1[k] for k in h0}
    chk('[%s] Gaze: Held mit dem meisten Schaden (%s) wird Watched' % (TAG, top), I1['watched'] == top, I1['watched'])
    chk('[%s] Stare trifft nur Watched (Verlust %s)' % (TAG, lost), lost[top] > 0 and all(lost[k] == 0 for k in lost if k != top) , lost)
    if N > 1: chk('[%s] Stare-Schaden = Absicht (+/-2)' % TAG, abs(lost[top] - I['it']['dmg']) <= 2, (lost[top], I['it']['dmg']))
    chk('[%s] Runde 2: Absicht Grasping Dark' % TAG, I1['it']['n'] == 'Grasping Dark', I1['it'])
    # Runde 2: Grasping Dark Area 22 je Held; niemand macht Schaden -> Watched bleibt
    h0 = await hps(pg); await pg.evaluate("heroList().forEach(h=>{h.block=0})")
    ph = await end_round(pg); h1 = await hps(pg); I2 = json.loads(await pg.evaluate("JSON.stringify(%s)" % INFO)); await clr(pg)
    lost = {k: h0[k]-h1[k] for k in h0}
    g = round(7*2.2*1.45*(1.05 if HARD else 1))
    chk('[%s] Grasping Dark trifft alle je ~%d' % (TAG, g), all(abs(v - g) <= 2 for v in lost.values()), lost)
    chk('[%s] Gleichstand/kein Schaden: Watched bleibt' % TAG, I2['watched'] == I1['watched'], (I1['watched'], I2['watched']))
    chk('[%s] Runde 3: Absicht Slow Blink Block 16' % TAG, I2['it']['n'] == 'Slow Blink' and I2['it']['blk'] and abs(I2['it']['blk'] - round(16*2.2*1.45)) <= 3, I2['it'])
    chk('[%s] Slow Blink Intent Vulnerable: %s' % (TAG, 'nein (Solo)' if N==1 else 'ja'), (not I2['it'].get('vul')) if N == 1 else bool(I2['it'].get('vul')), I2['it'])
    # Runde 3: Blink
    await shot(pg, 'p1_%s_blink_intent' % TAG)
    ph = await end_round(pg); I3 = json.loads(await pg.evaluate("JSON.stringify(%s)" % INFO)); await clr(pg)
    vul = await pg.evaluate("JSON.stringify(heroList().map(h=>[h.id,h.status.vulnerable||0,h.status.omWatched||0]))")
    chk('[%s] Slow Blink: Vulnerable %s' % (TAG, 'nicht auf Solo-Held' if N==1 else 'nur auf Watched'), (all(x[1]==0 for x in json.loads(vul))) if N==1 else all((x[1]>0)==(x[2]>0) for x in json.loads(vul)), vul)
    chk('[%s] Runde 4 wieder Piercing Stare (Zyklus 3)' % TAG, I3['it']['n'] == 'Piercing Stare', I3['it'])
    # Taunt: vorderster Held spielt Taunt (provoke), Watched ist ein anderer -> Stare trifft Taunter
    if N > 1:
        front = party[0]; await pg.evaluate("heroList().forEach(h=>{h.block=0}); S.heroes['%s'].hand=[]" % front)
        # Watched auf einen anderen Helden setzen: letzter Held macht Schaden
        await play(pg, top, 'pholystrike'); await play(pg, top, 'pholystrike')
        await play(pg, front, 'provoke', 'self')
        tn = await pg.evaluate("S.heroes['%s'].status.taunt||0" % front)
        h0 = await hps(pg); ph = await end_round(pg); h1 = await hps(pg); lost = {k: h0[k]-h1[k] for k in h0}; I4 = json.loads(await pg.evaluate("JSON.stringify(%s)" % INFO)); await clr(pg)
        chk('[%s] Taunt: Stare lenkt auf den Taunter (taunt=%s)' % (TAG, tn), tn > 0 and lost[front] > 0 and (lost[top] <= 0 or top == front), lost)
    await shot(pg, 'p1_%s_end' % TAG)
    chk('[%s] Keine JS-Fehler' % TAG, not errs, errs[:3])
    open('/tmp/omt/p1_%s.log' % TAG, 'w').write('\n'.join(LOG)); await br.close()
asyncio.run(main())
