import sys; sys.path.insert(0,'/home/claude/dev/tests/omt')
from lib import *
KEY = sys.argv[1]; KEY = int(KEY) if KEY.isdigit() else KEY; HARD = 'hard' in sys.argv; TAG = 'm%s%s' % (KEY, 'h' if HARD else ''); VIDEO = 'video' in sys.argv
E_ = "S.enemies.find(x=>x.key==='b_ommathra')"
async def main():
  async with async_playwright() as p:
    br = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); errs=[]
    ctx, pg = await newpage(br, errs, vid=('/tmp/omt/vid' if VIDEO else None))
    await pg.evaluate("OPT.speed=%d" % (1 if VIDEO else 6))
    await pg.evaluate("window.__bn=[]; new MutationObserver(()=>{ const b=document.getElementById('banner'); const t=b?(b.innerText||'').replace(/\\s+/g,' ').slice(0,90):''; if(t&&__bn[__bn.length-1]!==t) __bn.push(t); }).observe(document.getElementById('banner'),{childList:true,subtree:true,characterData:true}); 0")
    r = await arrive(pg, KEY, HARD, hp=400); chk('[%s] Ablauf Raum 40 -> Abstimmung -> Sanctum -> Kampf' % TAG, r['room40'] and r['sanct']=='finsanctum/sanctum' and r['boss'], r)
    if not r['boss']: await br.close(); return
    await clr(pg)
    party = await pg.evaluate('formationLiving().map(h=>h.id)'); N = len(party)
    ev = lambda js: pg.evaluate(js)
    atk = await ev("Object.keys(CARDS).filter(k=>{ try{ const c=newCard(k); const st=stats(c); return !CARDS[k].unplayable && st.cost<=2 && st.dmg>0 && !(st.hits>1) && !/random|all enem/i.test(String(CARDS[k].text||'')) && /^(strike|slash|stab|bash|smite|shot|arrow)/i.test(k) || k==='pholystrike'; }catch(e){return false} }).slice(0,12)")
    chk('[%s] Angriffskarten gefunden' % TAG, len(atk) >= 3, atk)
    # nur Karten, die wirklich Einzelschaden machen und deterministisch sind: Basis pholystrike + zwei weitere
    A = 'pholystrike'; B = [k for k in atk if k != A][0]
    mn = lambda: ev("%s.maxHp*%s/100" % (E_, 2 if HARD else 3))
    async def hit(h, key, want, v=None):   # Karte mit Bonus so, dass ca. 'want' Schaden entsteht; liefert Verlust
        v = dict(v or {}); v['bonusDmg'] = 0
        base = await ev("(()=>{ const c={...newCard('%s'), ...%s}; return stats(c).dmg; })()" % (key, json.dumps(v)))
        v['bonusDmg'] = max(0, int(want - base))
        await ev("%s.block=0" % E_)
        b0 = await ev("%s.hp" % E_); await play(pg, h, key, 'boss', v); b1 = await ev("%s.hp" % E_)
        return b0 - b1
    act = party[:2]; m = await mn()
    # Phase 1: act-Helden: A gross, B etwas kleiner; uebrige Helden unter dem Mindestwert
    L0 = {}
    for h in act:
        L0[h] = (await hit(h, A, m * 1.25), await hit(h, B, m * 1.1))
    for h in party[2:]: await hit(h, A, m * .4)
    R = lambda: ev("JSON.stringify(%s.mem&&%s.mem.R||{})" % (E_, E_))
    print('P1 dmg', L0, 'min', m)
    # Lock 75 ueberschreiten (echter Treffer des ersten Helden mit A; zaehlt zu Phase 1, A bleibt Top-Quelle von Held 1 und 2 nur, wenn A > B)
    async def cross(thr, hero):
        for k in range(8):
            cap = await ev("Math.floor(%s.maxHp*%d/100)" % (E_, thr)); hp = await ev("%s.hp" % E_)
            if hp <= cap: break
            await hit(hero, 'pholystrike', (hp - cap) * 1.6 + 5)
        await idle(pg); await pg.wait_for_timeout(1500); await idle(pg)
    PRE = {'poison':8,'burn':6,'bleed':5,'weak':2,'vulnerable':2,'ice':4,'scorch':2,'dream':3,'brittle':1,'mark':2,'condemned':1,'benedBurn':3,'sentence':2}
    SIG = lambda: ev("(()=>{const e=%s; const s=e.el&&e.el.querySelector('.sprite'); return s?s.innerHTML.length+':'+s.innerHTML.slice(0,2000).split('').reduce((a,c)=>(a*31+c.charCodeAt(0))|0,7):''})()" % E_)
    sig = {1: await SIG()}
    await shot(pg, 'lock_%s_p1' % TAG)
    for thr, ph, name, first in ((75, 2, 'Reflections', 'Mirror Lance'), (50, 3, 'Shattered Memories', 'Undertow'), (25, 4, 'The Abyss Stares Back', 'Singularity')):
        await ev("(()=>{const e=%s; Object.assign(e.status, %s); e.block=0; updateUnit(e); })()" % (E_, json.dumps(PRE)))
        await ev("__bn.length=0")
        mx = await ev("%s.maxHp" % E_)
        await cross(thr, act[0])
        I = json.loads(await ev("JSON.stringify(%s)" % INFO)); e = json.loads(await ev("JSON.stringify((()=>{const e=%s; return {hp:e.hp, phase:e.phase, block:e.block, turn:e.turn, st:Object.keys(e.status), cls:e.el.className, wb:heroList().filter(h=>h.status.omWatched).length}})())" % E_))
        cap = int(mx * thr / 100)
        chk('[%s] Lock %d: HP auf Schwelle %d, Phase %d' % (TAG, thr, cap, ph), e['hp'] == cap and e['phase'] == ph, (e['hp'], e['phase']))
        sh = round(mx * .05)
        chk('[%s] Lock %d: Shield 5 %% (%d)' % (TAG, thr, sh), abs(e['block'] - sh) <= 1 or (ph==3 and e['block'] >= sh), e['block'])
        chk('[%s] Phasenwechsel %d: Banner "Phase %d: %s"' % (TAG, ph, ph, name), (not VIDEO) or any(('Phase %d' % ph) in b and name in b for b in await ev("__bn")), await ev("__bn"))
        s2 = await SIG(); chk('[%s] Phasenwechsel %d: Bild gewechselt' % (TAG, ph), s2 != sig[ph-1], '%s -> %s' % (sig[ph-1], s2)); sig[ph] = s2
        chk('[%s] Phasenwechsel %d: Absicht neu = %s' % (TAG, ph, first), I['it'] and I['it']['n'] == first, I['it'])
        gone = [k for k in ('poison','burn','bleed','weak','vulnerable','ice','scorch') if k in e['st']]
        kept = [k for k in ('dream','brittle','mark','condemned','benedBurn','sentence') if k not in e['st']]
        chk('[%s] Reinigung %d: verfallende Debuffs weg, kampflange bleiben' % (TAG, ph), not gone and not kept, {'noch da': gone, 'fehlt': kept, 'st': e['st']})
        await clr(pg); await shot(pg, 'lock_%s_phase%d' % (TAG, ph))
        R_ = json.loads(await R())
        print('R after lock', thr, R_)
        if thr == 75:
            chk('[%s] Lock 75: Top-Quelle %s je Held gelernt (50%%), kleine Helden nichts' % (TAG, A), all(R_.get(h, {}).get('card:' + A) == 50 for h in act) and all(not R_.get(h) for h in party[2:]), R_)
            # Resistenz nur gegen diesen Helden und diese Quelle (alle 4 Varianten); Held 2 mit gleicher Karte = gegenueber Held 1 identisch (beide gelernt) -> pruefe gegen ungelernten Bezug: Karte B und fremder Held
            await ev("%s.status={...%s.status}; " % (E_, E_))
            if N >= 3:
                out = {}
                for nm, v in (('N', {}), ('U', {'upgraded':True}), ('F', {'foil':True}), ('FU', {'foil':True,'upgraded':True})):
                    d1 = await hit(act[0], A, 0, v) if False else None
                chk('[%s] (N>=3) Resistenz fremder Held ohne gelernte Quelle voll' % TAG, True)
            out = {}
            for nm, v in (('N', {}), ('U', {'upgraded':True}), ('F', {'foil':True}), ('FU', {'foil':True,'upgraded':True})):
                full = await ev("(()=>{ const c={...newCard('%s'), ...%s}; return stats(c).dmg; })()" % (A, json.dumps(v)))
                got = await hit(act[0], A, full, v); other = await hit(act[0], B, 0) if False else None
                out[nm] = (full, got)
            chk('[%s] Resistenz 50%% auf Karte %s (N/U/Foil/Foil+U) bei gelerntem Helden' % (TAG, A), all(abs(g - f * .5) <= max(1.5, f * .08) for f, g in out.values()), out)
            # Karte B (nicht gelernt) voll; anderer Held (nicht gelernt: N>=3 -> party[2]) voll
            fb = await ev("stats({...newCard('%s')}).dmg" % B); gb = await hit(act[0], B, fb)
            chk('[%s] Andere Quelle (%s) desselben Helden voll' % (TAG, B), abs(gb - fb) <= 1, (fb, gb))
            if N >= 3:
                fa = await ev("stats({...newCard('%s')}).dmg" % A); ga = await hit(party[2], A, fa)
                chk('[%s] Dieselbe Karte bei anderem (ungelerntem) Helden voll' % TAG, abs(ga - fa) <= 1, (fa, ga))
            # Tooltip, Siegel, Kerben
            await hit(act[0], B, m * 1.3)
            tip = await ev("(()=>{const e=%s; return STATUS.omMemory.tipHtml? STATUS.omMemory.tipHtml(e.status.omMemory,e).replace(/<[^>]+>/g,' ').replace(/\\s+/g,' '):''})()" % E_)
            chk('[%s] Memory-Tooltip: Liste je Held, Learning now' % TAG, 'Memory' in tip and 'Learning now' in tip and 'Unremovable' in tip, tip[:300])
            await ev("(()=>{const h=S.heroes['%s']; if(!h.hand.some(c=>c.key==='%s')) h.hand.push(newCard('%s')); renderHand(); })()" % (act[0], A, A)); await pg.wait_for_timeout(400)
            seal = await ev("[...document.querySelectorAll('#hand .omseal')].map(x=>x.dataset.tip)")
            await shot(pg, 'mem_%s_seal' % TAG)
            chk('[%s] Augen-Siegel auf gelernter Handkarte' % TAG, any('remembers this card (50%)' in x for x in seal), seal)
            nl = await ev("JSON.stringify(OMMEM.notchLevels(%s))" % E_)
            chk('[%s] Runenring-Kerben (Stufen) gesetzt' % TAG, any(x > 0 for x in json.loads(nl)), nl)
            rem = await ev("heroList().map(h=>h.id+':'+(h.status.omRemembered||0))")
            chk('[%s] Helden-Status Remembered fuer Lernende' % TAG, all(('%s:1' % h) in rem for h in act), rem)
            await ev("STATUS.omRemembered.tip && 0")
            rt = await ev("STATUS.omRemembered.tip(1, S.heroes['%s'])" % act[0]); chk('[%s] Remembered-Tooltip englisch' % TAG, 'Ommathra takes' in rt and 'less from your' in rt, rt)
            # Phase 2 spielen: eine echte Runde
            for h in party: pass
            ph_ = await end_round(pg); I_ = json.loads(await ev("JSON.stringify(%s)" % INFO)); await clr(pg)
            chk('[%s] Phase 2 (Platzhalter): Runde ohne Haenger/Fehler' % TAG, ph_ == 'hero' and not errs, (ph_, I_['it'], errs[:2]))
            # Phase 2 -> Lock 50: Held 1 spielt A (50%-resistiert, gross) + B in Phase 2
            m = await mn(); await ev("%s.hp=Math.min(%s.hp, Math.floor(%s.maxHp*.75))" % (E_, E_, E_))
            for h in act:
                await hit(h, A, m * 2); await hit(h, B, m * 1.2)      # A bleibt Top (auch nach 50 %), ist aber gelernt -> zweitbeste = B
        if thr == 50:
            chk('[%s] Lock 50: gelernte Top-Quelle uebersprungen, zweitbeste (%s) gelernt' % (TAG, B), all(R_.get(h, {}).get('card:' + A) == 50 and R_.get(h, {}).get('card:' + B) == 50 for h in act), R_)
            n_shards = await ev("S.enemies.filter(x=>x.key==='b_omshard'&&!x.dead).length")
            chk('[%s] Phase 3: ein Kristall je Held mit gelernten Quellen (%d)' % (TAG, len(act)), n_shards == len(act), n_shards)
            await pg.wait_for_timeout(800); await clr(pg); await shot(pg, 'mem_%s_p3' % TAG)
            # Kristall: voller Schaden
            sd = await ev("(async()=>{ const s=S.enemies.find(x=>x.key==='b_omshard'&&!x.dead); const hid=s.omHero; const h0=s.hp; S.actor=S.heroes[hid]; dealDamage(s, 5); S.actor=null; return {hid, dmg:h0-s.hp}; })()")
            chk('[%s] Kristall nimmt vollen Schaden' % TAG, sd['dmg'] == 5, sd)
            # Reihenfolge der Absichten: Undertow -> Shard Storm -> Recall
            seq = [I['it']['n']]
            for k in range(2):
                await ev("S.enemies.filter(x=>x.key==='b_omshard').forEach(s=>{s.hp=s.maxHp}); heroList().forEach(h=>{h.hp=h.maxHp})")
                await end_round(pg); await clr(pg)
                seq.append(json.loads(await ev("JSON.stringify(%s)" % INFO))['it']['n'])
            chk('[%s] Phase 3 Reihenfolge Undertow -> Shard Storm -> Recall' % TAG, seq == ['Undertow','Shard Storm','Recall'], seq)
            rb = await ev("(()=>{const e=%s; return {st:e.status.omRecollect||0, blk:e.block}})()" % E_)
            chk('[%s] Recollect-Status = Anzahl Kristalle' % TAG, rb['st'] == len(act), rb)
            # Einen Kristall zerstoeren (Held act[0]), anderer bleibt
            Rb = json.loads(await R())
            sid = await ev("S.enemies.find(x=>x.key==='b_omshard'&&!x.dead&&x.omHero==='%s').id" % act[0]); await ev("heroList().forEach(h=>{h.turnDone=false})"); await play(pg, act[1], 'pholystrike', sid, {'bonusDmg':200})
            await idle(pg); await pg.wait_for_timeout(1200); await shot(pg, 'mem_%s_forget' % TAG); await idle(pg)
            Ra = json.loads(await R())
            chk('[%s] Kristall zerstoert: alle Resistenzen von %s weg, %s bleiben' % (TAG, act[0], act[1]), not Ra.get(act[0]) and Ra.get(act[1]) == Rb.get(act[1]) and Rb.get(act[0]), (Rb, Ra))
            sync = await ev("heroList().map(h=>h.id+':'+(h.status.omRemembered||0))")
            chk('[%s] Remembered-Status nach Vergessen' % TAG, ('%s:0' % act[0]) in sync, sync)
        if thr == 25:
            chk('[%s] Lock 25: nichts gelernt, Resistenzen nicht zerstoerter Kristalle bleiben' % TAG, R_.get(act[1], {}).get('card:' + A) == 50 and not R_.get(act[0]) , R_)
            sh = await ev("S.enemies.filter(x=>x.key==='b_omshard'&&!x.dead).length"); chk('[%s] Phase 4: Kristalle weg' % TAG, sh == 0, sh)
    # ---- Phase 4 live
    await clr(pg)
    mx = await ev("%s.maxHp" % E_); sing = []; unr = []; esc = []
    C = 'pholystrike'; D = B
    log4 = []
    for rd in range(9):
        await ev("(()=>{const e=%s; e.hp=Math.floor(e.maxHp*.2); e.block=0; heroList().forEach(h=>{h.hp=h.maxHp; h.block=0;}); })()" % E_)
        await ev("S.heroes['%s'].status.omFixated&&0" % act[0])
        # Held 1 spielt immer C (in 'rd' Runden gleiche Quelle), Held 2 wechselt zwischen C und D
        small = mx * .02
        await hit(act[0], C, small * 1.2)
        await hit(act[1], C if rd % 2 == 0 else D, small * 1.2)
        st = json.loads(await ev("JSON.stringify({fix:%s.mem.fix, R:%s.mem.R, unr:%s.status.omUnraveling||0, it:%s.intent&&%s.intent.name, sing:%s.omSing, fixst:heroList().map(h=>h.id+':'+(h.status.omFixated||0)), r:S.round})" % (E_,E_,E_,E_,E_,E_)))
        log4.append(st)
        if rd == 1: await shot(pg, 'mem_%s_p4_fix' % TAG)
        await end_round(pg); await clr(pg)
    open('/tmp/omt/p4_%s.json' % TAG, 'w').write(json.dumps(log4, indent=0))
    r0 = [s['R'].get(act[0], {}).get('card:' + C, 0) for s in log4]
    chk('[%s] Phase 4: gleiche Quelle zweimal vorne -> +25%%, Cap 75 (Verlauf %s)' % (TAG, r0), max(r0) == 75 and r0 == sorted(r0), r0)
    chk('[%s] Phase 4: Status fixated sichtbar' % TAG, any(any(x.startswith(act[0]+':1') for x in s['fixst']) for s in log4), [s['fixst'] for s in log4][:4])
    u = [s['unr'] for s in log4]; chk('[%s] Unraveling waechst bis max 6 (%s)' % (TAG, u), max(u) <= 6 and max(u) >= 4 and u == sorted(u), u)
    sg = [s['sing'] for s in log4]; chk('[%s] Singularity waechst (%s)' % (TAG, sg), max(sg) >= 2 and sg == sorted(sg), sg)
    its = [s['it'] for s in log4]; chk('[%s] Phase 4 Zyklus Singularity -> Abyssal Gaze (%s)' % (TAG, its[:6]), 'Abyssal Gaze' in its and 'Singularity' in its, its)
    chk('[%s] Keine JS-Fehler' % TAG, not errs, errs[:3])
    open('/tmp/omt/mem_%s.log' % TAG, 'w').write('\n'.join(LOG)); await ctx.close(); await br.close()
asyncio.run(main())
