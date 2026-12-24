"""Heldenangriffe im gebauten Spiel (HATK): Schaden und Trefferzeit gegen eine aeltere Fassung, Sonderfaelle, Aufraeumen.
usage: GAME=/tmp/x/g.html [GAME_OLD=/tmp/x/alt.html] python3 tests/hero_atk_t.py [zeit|sonder|bosse|mem|tod|vier|fehl|ruhe|zugabe] [Subklasse ...]
Uhr von Hand (tools/hero_atk_view.py), ein Browser zur Zeit, je Kampf neu gestartet. Neue Klasse: Eintrag in CLS."""
import asyncio, json, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tools'))
import hero_atk_view as V
from playwright.async_api import async_playwright
# Subklasse -> (Held, Karten [Name, erzwungen {kind, hits}])
CLS = {'templar': ('knight', [('smite', {}), ('Shield Bash', {}), ('Thorns of Judgment', {'pre': 'h.block=20;h.status.thorns=6'}), ('smite', {'hits': 2}), ('smite', {'hits': 4}), ('smite', {'kind': 'area'}), ('smite', {'kind': 'pierce'}), ('smite', {'kind': 'splash'}), ('smite', {'kind': 'area', 'hits': 2})]),
       'barbarian': ('knight', [('axecleave', {}), ('bloodstorm', {}), ('axecleave', {'hits': 2}), ('axecleave', {'kind': 'area'}), ('axecleave', {'kind': 'pierce'}), ('axecleave', {'kind': 'splash'})]),
       'gladiator': ('knight', [('c3_lunge', {}), ('Shield Slam', {}), ('gfinishing', {}), ('gendlessduel', {}), ('c3_lunge', {'kind': 'area'}), ('c3_lunge', {'kind': 'pierce'}), ('c3_lunge', {'kind': 'splash'}), ('gbarrage', {}), ('gaegiscata', {})]),
       'thief': ('assassin', [('goldendagger', {}), ('goldsack', {}), ('midas', {}), ('cutpurse', {}), ('goldendagger', {'hits': 2}), ('th2_scatterdice', {}), ('goldendagger', {'kind': 'area'}), ('goldendagger', {'kind': 'pierce'}), ('goldendagger', {'kind': 'splash'})]),
       'assassin': ('assassin', [('ambush', {}), ('serrated', {}), ('assassinate', {}), ('finalexec', {}), ('shadowclone', {}), ('phantomreaper', {}), ('twinassassins', {}), ('thousandcuts', {}), ('deathblossom', {}), ('serrated', {'hits': 1}), ('ambush', {'hits': 3}), ('serrated', {'kind': 'area'}), ('serrated', {'kind': 'pierce'}), ('serrated', {'kind': 'splash'})]),
       'deathbringer': ('assassin', [('taintneedle', {}), ('toxiccut', {}), ('hollowdeath', {}), ('db2_lancetheboil', {}), ('pestilence', {}), ('carrionswarm', {}), ('toxiccut', {'hits': 3}), ('hollowdeath', {'kind': 'area'}), ('toxiccut', {'kind': 'pierce'}), ('toxiccut', {'kind': 'splash'})]),
       'deadeye': ('ranger', [('de_deadlyprec', {}), ('de_headshot', {}), ('de_blastarrow', {}), ('de_deadlyprec', {'hits': 2}), ('de_deadlyprec', {'hits': 4}), ('de_granddet', {}), ('de_deadlyprec', {'kind': 'area'}), ('de_deadlyprec', {'kind': 'pierce'}), ('de_deadlyprec', {'kind': 'splash'})]),
       'stormweaver': ('ranger', [('sw_galeshot', {}), ('sw_forkedlightning', {}), ('sw_rollingthunder', {}), ('sw_skybreaker', {}), ('sw_hurricanevolley', {}), ('sw_galeforce', {}), ('sw_skyfall', {}), ('sw_galeshot', {'hits': 3}), ('sw_galeshot', {'kind': 'pierce'}), ('sw_galeshot', {'kind': 'splash'}), ('sparkarrow', {'kind': 'area'})]),
       'rift': ('ranger', [('ra_rifthook', {}), ('ra_riftlance', {}), ('ra_breach', {}), ('ra_singularity', {}), ('ra_rifthook', {'hits': 3}), ('ra_rifthook', {'kind': 'area'}), ('ra_rifthook', {'kind': 'pierce'}), ('ra_rifthook', {'kind': 'splash'})]),
       'elemental': ('mage', [('embershot', {}), ('frostneedle', {}), ('sparkinit', {}), ('chainflicker', {}), ('cindertoss', {}), ('infernospiral', {}), ('icebreaker', {}), ('zeroabsolute', {}), ('thunderstorm', {}), ('sunfall', {}), ('magmaeruption', {}), ('embershot', {'kind': 'area'}), ('frostneedle', {'kind': 'area'}), ('sparkinit', {'kind': 'area'}), ('embershot', {'kind': 'pierce'}), ('embershot', {'kind': 'splash'}), ('frostneedle', {'kind': 'splash'}), ('sparkinit', {'kind': 'splash'})]),
       'celestial': ('mage', [('holyspark', {}), ('sacredflame', {}), ('lightconviction', {}), ('wrathjudg', {}), ('wrathheaven', {}), ('starfall', {}), ('holyspark', {'hits': 3}), ('holyspark', {'kind': 'area'}), ('holyspark', {'kind': 'pierce'}), ('holyspark', {'kind': 'splash'}), ('holyspark', {'pre': 'h.m2.wrath=1'}), ('wrathjudg', {'pre': 'h.m2.wrath=1'}), ('starfall', {'pre': 'h.m2.wrath=1'}), ('holyspark', {'pre': 'h.m2.wrath=1', 'hits': 3}), ('holyspark', {'pre': 'h.m2.wrath=1', 'kind': 'area'}), ('holyspark', {'pre': 'h.m2.wrath=1', 'kind': 'pierce'}), ('holyspark', {'pre': 'h.m2.wrath=1', 'kind': 'splash'})]),
       'druid': ('mage', [('thornwhip', {'pre': "h.m2.spirit='wolf'"}), ('c3_snapjaws', {'pre': "h.m2.spirit='wolf'"}), ('c3_bloodfangs', {'pre': "h.m2.spirit='wolf'"}), ('thornwhip', {'pre': "h.m2.spirit='bear'"}), ('c3_ursswipe', {'pre': "h.m2.spirit='bear'"}), ('c3_hoofstrike', {'pre': "h.m2.spirit='deer'"}), ('thornwhip', {'pre': "h.m2.spirit='raven'"}), ('c3_talons', {'pre': "h.m2.spirit='raven'"}), ('c3_widowkiss', {'pre': "h.m2.spirit='spider'"}), ('spiderswarm', {'pre': "h.m2.spirit='spider'"}), ('sp_wolf', {'pre': "h.m2.spirit='bear'"}), ('c3_howlrush', {'pre': "h.m2.spirit='wolf'"}), ('c3_howlrush', {'pre': "h.m2.spirit='raven'"}), ('c3_wildleap', {'pre': "h.m2.spirit='wolf'"}), ('c3_spw_frenzy', {'pre': "h.m2.spirit='deer'"}), ('thornwhip', {'pre': "h.m2.spirit='raven'", 'kind': 'pierce'})]),
       'dissrapper': ('singer', [('sgmiccheck', {}), ('sgpunchline', {}), ('sgadlib', {}), ('sgmicdrop', {'pre': 'sgS(h).boo=6'}), ('sgcareerender', {}), ('drrapsheet', {'pre': 'E[0].status.weak=2;E[0].status.vulnerable=3'}), ('drexposed', {'pre': 'E[0].status.weak=2;E[0].status.vulnerable=3'}), ('sgmiccheck', {'hits': 4}), ('sgmiccheck', {'kind': 'area'}), ('sgmiccheck', {'kind': 'pierce'}), ('sgmiccheck', {'kind': 'splash'})]),
       'popidol': ('singer', [('sghighnote', {}), ('sgcatchyhook', {}), ('sgpopbeat', {}), ('sgchorus', {}), ('sgearworm', {}), ('sggrandfinale', {'pre': 'sgS(h).cheer=10'}), ('sgglitter', {}), ('sglightshow', {}), ('sglaser', {'pre': 'sgS(h).cheer=10'}), ('sghighnote', {'hits': 4}), ('sghighnote', {'kind': 'pierce'}), ('sghighnote', {'kind': 'splash'})]),
       'melody': ('singer', [('sghighnote', {}), ('sgpopbeat', {}), ('sghighnote', {'hits': 4}), ('sghighnote', {'kind': 'area'}), ('sghighnote', {'kind': 'pierce'}), ('sghighnote', {'kind': 'splash'})]),
       'dreamweaver': ('eldritch', [('dw2_lucidstrike', {}), ('falseawakening', {}), ('echostrike', {}), ('sleepwalk', {}), ('nightterror', {}), ('nighthag', {}), ('whispers', {}), ('dreamermustdie', {}), ('echoingassault', {}), ('wakingnight', {}), ('dw2_lucidstrike', {'hits': 4}), ('dw2_lucidstrike', {'kind': 'splash'})]),
       'knockout':('brawler',[('bloodstorm',{}),('pumpup',{'punch': 1}),('pumpup',{'punch':{'koOverFury':20}}),('pumpup',{'punch':{'status':{'combo':3}}}),('pumpup',{'punch':{'status':{'koSplash':1}},'target':1}),('bloodstorm',{'hits':2}),('bloodstorm',{'kind':'area'}),('bloodstorm',{'kind':'pierce'}),('bloodstorm',{'kind':'splash'})]),
       'drunkmaster':('brawler',[('drunkenfist',{}),('bottlesmash',{}),('dmoopsie',{}),('firebreath',{}),('jugtoss',{}),('winespray',{}),('dmbottlecap',{}),('dmhangover',{}),('dmx_sober',{}),('dmdual',{}),('drunkenfist',{'hits':2}),('drunkenfist',{'kind':'area'}),('drunkenfist',{'kind':'pierce'}),('drunkenfist',{'kind':'splash'})]),
       'nightfighter':('brawler',[('brassknucks',{}),('boxingstrike',{}),('briefcasebonk',{}),('briefcaseswing',{}),('suckerpunch',{}),('rabbitpunch',{}),('finalnotice',{}),('payday',{}),('wholeblock',{}),('sfg_rain',{}),('brassknucks',{'hits':4}),('brassknucks',{'kind':'area','hits':1}),('brassknucks',{'kind':'pierce'}),('brassknucks',{'kind':'splash'})]),
       'acolyte': ('eldritch',[('corruptstrike',{}),('tentaclelash',{}),('tentaclesmash',{}),('tentaclepull',{}),('lucidterror',{}),('whispersrlyeh',{}),('unbrokenfaith',{}),('harbinger',{}),('tentaclesorder',{}),('eldritchroar',{}),('piercingtentacle',{}),('sealdeep',{}),('abyssaldevastation',{}),('corruptstrike',{'hits':3}),('corruptstrike',{'kind':'area'}),('corruptstrike',{'kind':'splash'})]),
       'tidecaller': ('eldritch',[('undertow',{}),('corruptstrike',{}),('riptide',{}),('tidalsurge',{}),('maelstrom',{}),('pressurewave',{}),('tsunami',{}),('undertow',{'hits':3}),('undertow',{'kind':'pierce'}),('undertow',{'kind':'splash'})]),
       'chainweaver': ('soulbinder',[('cw_tetherlash',{}),('cw_resonantstrike',{}),('cw_boundblow',{}),('cw_wovenretort',{}),('cw_networkpulse',{}),('cw_soulspear',{}),('cw_threadstorm',{}),('cw_reckoningthread',{}),('cw_crossstitch',{}),('sf_gift_cw_off',{}),('cw_tetherlash',{'hits':2}),('cw_tetherlash',{'hits':4}),('cw_tetherlash',{'kind':'area'}),('cw_tetherlash',{'kind':'pierce'}),('cw_tetherlash',{'kind':'splash'}),('cw_tetherlash',{'kind':'area','hits':2})]),
       'runebinder': ('soulbinder',[('rb_etchedstrike',{}),('rb_crackingblow',{}),('rb_glyphburst',{}),('rb_honingstrike',{}),('rb_faultlinestrike',{}),('rb_sunderingedge',{}),('rb_codexstrike',{}),('rb_shatteringverdict',{}),('rb_etchedstrike',{'hits':2}),('rb_etchedstrike',{'hits':4}),('rb_etchedstrike',{'kind':'area'}),('rb_etchedstrike',{'kind':'pierce'}),('rb_etchedstrike',{'kind':'splash'}),('rb_etchedstrike',{'kind':'area','hits':2})]),
       'soulforger': ('soulbinder',[('sf_anvilstrike',{}),('sf_forgesparks',{}),('sf_strikewhilehot',{}),('sf_overforge',{}),('sf_quenchingblow',{}),('sf_gift_sf_off',{}),('sf_anvilstrike',{'hits':2}),('sf_anvilstrike',{'hits':4}),('sf_anvilstrike',{'kind':'area'}),('sf_anvilstrike',{'kind':'pierce'}),('sf_anvilstrike',{'kind':'splash'}),('sf_anvilstrike',{'kind':'area','hits':2})])}
LOG = """()=>{ window.LG=[]; const f=floatText; floatText=function(u,t){ LG.push([Math.round(CLK.t()-LG.t0), u.hero?'H':'E'+S.enemies.indexOf(u), String(t)]); return f.apply(this,arguments); }; }"""
ERR = []; OK = [0]; FAIL = []
def chk(n, ok, i=''):
    if ok: OK[0] += 1
    else: FAIL.append(n); print('FAIL', n, '|', str(i)[:300])
async def fight(p, o):
    b, pg = await V.open_game(p, {k: v for k, v in {'foes': ['oakshield', 'dewlily', 'reedarcher'], **o}.items() if v is not None}); pg.on('pageerror', lambda e: ERR.append(str(e)[:200])); pg.on('console', lambda m: m.type == 'error' and 'ERR_' not in m.text and ERR.append(m.text[:200])); await pg.evaluate(LOG); return b, pg
async def play(pg, r, ms=2600, ev=()):
    await pg.evaluate("()=>{ LG.length=0; LG.t0=CLK.t(); S.enemies.forEach(e=>{ if(!e.dead){ e.hp=e.maxHp=5000; e.block=0; e.status={}; } }); }"); await pg.evaluate("s=>{ window.SEED=s; S.affix=null; try{ S.rng=s; }catch(e){} }", 4711); await pg.evaluate(V.PLAY, {'target': 0, **r}); ev = sorted(ev, key=lambda e: e[0]); t = 0
    while t < ms:
        while ev and ev[0][0] <= t: await pg.evaluate("s=>{ const h=heroList()[0], E=S.enemies.filter(e=>!e.dead); eval(s); }", ev.pop(0)[1])
        await pg.evaluate('()=>CLK.step(1000/60)'); t += 1000 / 60
    return await pg.evaluate('()=>LG.slice()')
CLEAN = "()=>({busy:heroList().some(h=>window.HATK&&HATK.busy(h)), nodes:document.querySelectorAll('.gxl.enatk>*').length, tf:heroList().map(h=>{const s=h.el.querySelector('.sprite>svg.hr-fig'); return s?s.style.transform:'';}), z:(document.getElementById('playerSide')||{style:{}}).style.zIndex, keys:heroList().flatMap(h=>Object.keys(h).filter(k=>/hatk/i.test(k)))})"
async def clean(pg, n, wait=90):
    for _ in range(wait): await pg.evaluate('()=>CLK.step(33)')
    c = await pg.evaluate(CLEAN); chk('aufgeraeumt ' + n, not c['busy'] and not c['nodes'] and not any(c['tf']) and not c['z'] and not c['keys'], c)
def num(L): return [x for x in L if x[1][0] == 'E' and (x[2][1:].isdigit() or x[2] == 'Blocked')]
async def zeit(p, specs):
    for sp in specs:
        hero, cards = CLS[sp]; res = {}
        for old in ([1, 0] if os.environ.get('GAME_OLD') else [0]):
            for spd in (1, 2):
                b, pg = await fight(p, {'party': [hero], 'specs': [sp], 'old': old, 'speed': spd})
                for c, k in cards: res[old, spd, c, json.dumps(k)] = await play(pg, {'card': c, 'pre': 'h.block=20', **k}, 3000 / spd)
                if not old: await clean(pg, f'{sp} x{spd}')
                await b.close()
        for (old, spd, c, k), L in res.items():
            if old: continue
            N = num(L); chk(f'{sp} {c} {k} x{spd} trifft', N, L); O = num(res.get((1, spd, c, k), []))
            if not O: continue
            chk(f'{sp} {c} {k} x{spd} Schaden', sorted(x[1:] for x in O) == sorted(x[1:] for x in N), (O, N)); a, b = sorted(O), sorted(N); d = max((abs(x[0] - y[0]) for x, y in zip(a, b)), default=0); print(f'{sp:10}{c:20}{k:32} x{spd} {len(N)} Treffer, Zeitabweichung max {d} ms'); chk(f'{sp} {c} {k} x{spd} Zeit', d <= 34, (a, b))
async def sonder(p, specs):
    for sp in specs:
        hero, cards = CLS[sp]; c = cards[0][0]; 
        b, pg = await fight(p, {'party': [hero], 'specs': [sp]}); AT = 330 + await pg.evaluate('s=>HATK.SPEC[s].D', sp) - 60   # kurz vor dem Kontakt: der Held ist schon vorn
        await play(pg, {'card': c}, AT)
        await pg.evaluate("()=>{ const h=heroList()[0]; h.hp=h.maxHp; dealDamage(h,7,S.enemies[0]); }"); f = await pg.evaluate("()=>{ const h=heroList()[0], f=[...h.el.querySelectorAll('.float')].pop(); if(!f) return null; const a=f.getBoundingClientRect(), s=h.el.querySelector('.sprite>svg.hr-fig').getBoundingClientRect(); return [a.left+a.width/2-(s.left+s.width/2), f.style.translate, Math.abs(HATK._rec(h).g[0]) > 6]; }"); chk(sp + ' Zahl beim Helden', f and abs(f[0]) < 60 and (f[1] or not f[2]), f)     # Schützen bleiben am Platz
        await clean(pg, sp + ' getroffen')
        await play(pg, {'card': c, 'hits': 4}, 2200, [[430, "E[0].hp=1"]]); await clean(pg, sp + ' Gegner stirbt'); await b.close()
        b, pg = await fight(p, {'party': [hero], 'specs': [sp]}); await play(pg, {'card': c}, 1500, [[330, "for(let i=0;i<3;i++) h.hand.push({key:'%s',id:'q'+i,gems:[]}); S.busy=false; playCard(h,h.hand.length-1,E[1]||E[0])" % c], [700, "S.busy=false; playCard(h,h.hand.length-1,E[0])"]]); await clean(pg, sp + ' schnelle Karten')
        await play(pg, {'card': c}, AT); await pg.evaluate("()=>{ const h=heroList()[0]; h.hp=0; h.dead=true; updateUnit(h); }"); n0 = 0
        for _ in range(4): await pg.evaluate('()=>CLK.step(16)')
        n0 = await pg.evaluate("()=>[document.querySelectorAll('.gxl.enatk>*').length, heroList()[0].dead, heroList()[0].el.dataset.death]"); chk(sp + ' Tod raeumt Spur weg', n0[0] == 0 and n0[1], n0); await b.close()
async def bosse(p, specs):
    for bi in (os.environ.get('BIOMES') or 'forest,night,mountain,desert,citadel').split(','):
        for sp in specs:
            hero, cards = CLS[sp]; b, pg = await fight(p, {'party': [hero], 'specs': [sp], 'biome': bi, 'boss': 1, 'foes': None}); nm = await pg.evaluate("()=>S.enemies.map(e=>e.name).join(', ')")
            for c, k in [cards[0], (cards[0][0], {'hits': 3}), (cards[0][0], {'kind': 'area'})]:
                L = await play(pg, {'card': c, **k}, 1900); chk(f'{sp} gegen {nm} {k}', num(L), L)
            await clean(pg, f'{sp} {nm}', 60)
            if os.environ.get('SHOT'):
                D = await pg.evaluate('s=>HATK.SPEC[s].D', sp); await play(pg, {'card': cards[0][0]}, 330 + D + 20); await pg.screenshot(path=f"{os.environ['SHOT']}/boss_{bi}_{sp}.png")
            print(bi, nm, sp, flush=True); await b.close()
async def mem(p, specs):
    for sp in specs:
        hero, cards = CLS[sp]; b, pg = await fight(p, {'party': [hero], 'specs': [sp]}); cd = await pg.context.new_cdp_session(pg); M = []
        for i in range(64):
            c, k = cards[i % len(cards)]; await play(pg, {'card': c, 'pre': 'h.block=20', **k}, 1700)
            if i in (3, 23, 43, 63): 
                await clean(pg, f'{sp} mem{i}', 90); await cd.send('HeapProfiler.collectGarbage'); M.append((await cd.send('Runtime.getHeapUsage'))['usedSize'] / 1e6); M.append(await pg.evaluate("()=>document.getElementsByTagName('*').length-[...heroList().map(h=>h.el),document.getElementById('hand')].reduce((n,e)=>n+(e?e.getElementsByTagName('*').length:0),0)"))   # ohne Heldenkacheln und Hand: Stufen-Figur, Diener, Handkarten duerfen wachsen
        print(sp, 'Heap MB, DOM ausserhalb der Helden nach 4, 24, 44, 64 Angriffen:', M); chk(sp + ' Speicher', M[6] - M[4] < 3 and M[7] - M[1] < 400, M); await b.close()
async def tod(p, specs):   # Held stirbt durch einen echten Gegnerzug, direkt nach dem Zug beendet (Angriff laeuft noch)
    for sp in specs:
        hero, cards = CLS[sp]; b, pg = await fight(p, {'party': [hero], 'specs': [sp]}); await play(pg, {'card': cards[0][0]}, 200)
        await pg.evaluate("()=>{ const h=heroList()[0]; h.hp=1; h.block=0; h.status={}; h.deck.length=0; S.busy=false; window.EN=0; S.enemies.forEach(e=>{ e.intentDone=false; }); endHeroTurn(h); }"); dead = -1
        for i in range(400):
            await pg.evaluate('()=>CLK.step(33)')
            if dead < 0 and await pg.evaluate("()=>heroList()[0].dead||heroList()[0].hp<=0"): dead = i
            if dead >= 0 and i > dead + 60: break
        c = await pg.evaluate("()=>{ const h=heroList()[0], s=h.el.querySelector('.sprite>svg.hr-fig'); return {dead:h.dead, hp:h.hp, busy:HATK.busy(h), tf:s?s.style.transform:'', cls:h.el.className, ph:S.phase}; }"); chk(f'{sp} stirbt im Gegnerzug', dead >= 0 and not c['busy'] and not c['tf'] and 'hatk' not in c['cls'], (dead, c)); print(sp, 'tot nach', dead * 33, 'ms', c); await b.close()
async def fehl(p, specs):   # Miss! (Sandsturm): Wort erst zur Trefferzeit, kein Schaden, Bewegung laeuft, danach sauber
    for sp in specs:
        hero, cards = CLS[sp]; b, pg = await fight(p, {'party': [hero], 'specs': [sp]}); 
        for c, k in [cards[0], (cards[0][0], {'hits': 3}), (cards[0][0], {'kind': 'area'})]:
            O = num(await play(pg, {'card': c, **k}, 2400)); L = await play(pg, {'card': c, **k, 'pre': "S.affix='sandstorm'; rng=()=>0;" + k.get('pre', '')}, 2400); M = [x for x in L if x[2] == 'Miss!']; chk(f'{sp} Fehlschlag {k}', len(O) >= 1 and len(M) == len(O) and all(abs(x[0] - y[0]) <= 34 for x, y in zip(O, M)) and not num(L), (O, L))     # verglichen mit derselben Karte ohne Sandsturm
        await clean(pg, sp + ' Fehlschlag'); await b.close()
async def zugabe(p, specs):   # Pop Idol: Encore wiederholt den Schlag samt Bewegung, Jubel-Geste und Star-Power-Moment reissen keinen Angriff ab
    b, pg = await fight(p, {'party': ['singer'], 'specs': ['popidol']}); K = "LG.push([Math.round(CLK.t()-LG.t0),'K',String(((h.el.querySelector('.sprite>svg')||{})._hrk||{}).k)+(HATK.busy(h)?' schlaegt':'')])"
    for c in ('sgcatchyhook', 'sgchorus', 'sgearworm'):
        L = await play(pg, {'card': c, 'pre': 'sgS(h).cheer=10'}, 3600, [(1500, "dispatch({t:'sgencore', h:h.id})"), (2160, K)]); N = num(L); k = [x[2] for x in L if x[1] == 'K']; chk(f'{c} Encore', len(N) == 2 and k == ['atk schlaegt'] and any('Encore' in x[2] for x in L), L); await clean(pg, c + ' Encore')
    for c, q in (('sghighnote', {}), ('sgpopbeat', {}), ('sgglitter', {})):
        L = await play(pg, {'card': c, **q}, 3000, [(440, 'sgIdolGesture(h); pm4StarFx(h)'), (520, K)]); chk(f'{c} Jubel stoert nicht', [x[2] for x in L if x[1] == 'K'] == ['atk schlaegt'] and num(L), L); await clean(pg, c + ' Jubel')
    await b.close()
async def ruhe(p, specs):   # reduzierte Bewegung: keine Bewegung der Figur, Zahl zur selben Zeit wie sonst
    for sp in specs:
        hero, cards = CLS[sp]; R = {}
        for still in (0, 1):
            b, pg = await fight(p, {'party': [hero], 'specs': [sp]}); await pg.emulate_media(reduced_motion='reduce' if still else 'no-preference')
            for c, k in cards[:3] + [(cards[0][0], {'kind': 'area'}), (cards[0][0], {'hits': 3})]:
                if still: await pg.evaluate("()=>{ window.MV=0; const f=()=>{ const h=heroList()[0], v=h.el.querySelector('.sprite > svg'); if(v && v.style.transform && !/^translate\\(0px, ?0px\\)$/.test(v.style.transform)) MV++; if(!window.MVX) requestAnimationFrame(f); }; f(); }")
                R[still, c, json.dumps(k)] = num(await play(pg, {'card': c, **k}, 2600))
                if still: mv = await pg.evaluate('()=>{ window.MVX=1; const m=MV; setTimeout(()=>window.MVX=0,60); return m; }'); chk(f'{sp} {c} {k} steht still', not mv, mv)
            await clean(pg, f'{sp} ruhe {still}'); await b.close()
        for (st, c, k), L in R.items():
            if st: O = sorted(R[0, c, k]); N = sorted(L); chk(f'{sp} {c} {k} gleiche Zahlen, gleiche Zeit', len(O) == len(N) > 0 and sorted(x[1:] for x in O) == sorted(x[1:] for x in N) and max(abs(x[0] - y[0]) for x, y in zip(O, N)) <= 34, (O, N))
async def vier(p, specs):
    for sp in specs:
        hero, cards = CLS[sp]; oth = [x for x in [('knight', 'gladiator'), ('mage', 'elemental'), ('ranger', 'deadeye'), ('brawler', 'knockout')] if x[0] != hero][:3]
        b, pg = await fight(p, {'party': [oth[0][0], hero, oth[1][0], oth[2][0]], 'specs': [oth[0][1], sp, oth[1][1], oth[2][1]], 'foes': ['oakshield', 'dewlily', 'reedarcher', 'thornhide']})
        for c, k in cards[:9]: L = await play(pg, {'card': c, 'hero': sp, **k, 'pre': 'h.block=Math.max(h.block||0,20);' + k.get('pre', '')}, 2400); chk(f'{sp} 4 Helden {c} {k}', num(L), L)
        await clean(pg, sp + ' 4 Helden'); await b.close()
async def diener(p, specs):   # Diener des Tidecallers (SVFX.PLAY): Schaden und Trefferzeit gegen GAME_OLD, danach sauber
    JS = "void (async()=>{ const h=heroList()[0]; h.servants=[{key:'%s',atk:7,id:'s0'}]; updateUnit(h); await sleep(1); const sv=h.servants[0]; for(let q=0;q<%d;q++){ const E=S.enemies.filter(e=>!e.dead), T=%s; sv._svFlung=%s; T.forEach(e=>svHit(h,sv,e,7)); sv._svFlung=false; if(q+1<%d) await sleep(200); } })()"; R = {}
    for old in ([1, 0] if os.environ.get('GAME_OLD') else [0]):
        for spd in (1, 2):
            b, pg = await fight(p, {'party': ['eldritch'], 'specs': ['tidecaller'], 'old': old, 'speed': spd})
            for k, h, T, f in [('spawn', 1, 'E.slice(0,1)', 'false'), ('assassin', 1, 'E.slice(-1)', 'false'), ('spawn', 1, 'E.slice(0,1)', 'true'), ('leviathan', 1, 'E', 'false'), ('sleeper', 2, 'E', 'false'), ('exploder', 1, 'E', 'false')]:
                await pg.evaluate("()=>{ LG.length=0; LG.t0=CLK.t(); }"); await pg.evaluate(JS % (k, h, T, f, h))
                for _ in range(80): await pg.evaluate('()=>CLK.step(1000/60)')
                R[old, spd, k, f] = num(await pg.evaluate('()=>LG.slice()'))
            if not old: await clean(pg, f'Diener x{spd}')
            await b.close()
    for (old, spd, k, f), L in R.items():
        if old: continue
        O = R.get((1, spd, k, f)); chk(f'Diener {k} {f} x{spd} trifft', L, L)
        if O: chk(f'Diener {k} {f} x{spd} wie vorher', [x[1:] for x in L] == [x[1:] for x in O] and max(abs(a[0] - b[0]) for a, b in zip(L, O)) <= 34, (O, L))
WANDEL = {'acolyte': ('h.sanity=50;h.corruption=0;', 'h.corruption=60;'), 'celestial': ('h.m2.wrath=0;', 'h.m2.wrath=1;'), 'druid': ("m2SetSpirit(h,'wolf');", "m2SetSpirit(h,'raven');")}
async def wandel(p, specs):   # Formwechsel vor und mitten im Angriff: die schlagende Figur bleibt sichtbar, steht beim Treffer vorn, danach sauber
    V1 = "()=>{ const h=heroList()[0], s=h.el.querySelector('.sprite>svg.hr-fig'); return [+getComputedStyle(s).opacity, Math.round(HATK._rec(h).g[0]), h.el.querySelectorAll('.hr-old').length, s.dataset.hr]; }"
    for sp in [x for x in specs if x in WANDEL]:
        hero, cards = CLS[sp]; a, z = WANDEL[sp]
        for n, at in (('davor', 0), ('mitten', 560)):
            b, pg = await fight(p, {'party': [hero], 'specs': [sp]}); await play(pg, {'card': cards[0][0], 'pre': a + 'updateUnit(h);'}, 200); await clean(pg, sp, 120)
            k0 = (await pg.evaluate(V1))[3]; O = []; await play(pg, {'card': cards[0][0], 'pre': a + ('' if at else z) + 'updateUnit(h);'}, 520, []); O.append(await pg.evaluate(V1))
            if at: await pg.evaluate("s=>{ const h=heroList()[0]; eval(s); updateUnit(h); }", z)
            for _ in range(10): await pg.evaluate('()=>CLK.step(17)'); O.append(await pg.evaluate(V1))
            chk(f'{sp} Wandel {n}', O[-1][3] != k0 and all(o[0] > .95 for o in O[:1] + O[3:]) and all(o[2] == 0 for o in O[3:]) and (abs(O[-1][1]) > 6 or abs(O[0][1]) < 6), (k0, O)); await clean(pg, f'{sp} Wandel {n}', 120); await b.close()
async def main():
    a = sys.argv[1:]; parts = [x for x in a if x in ('zeit', 'sonder', 'bosse', 'mem', 'tod', 'vier', 'fehl', 'ruhe', 'zugabe', 'diener', 'wandel')] or ['zeit', 'sonder', 'bosse', 'mem', 'tod', 'vier', 'fehl', 'ruhe', 'zugabe', 'diener', 'wandel']; specs = [x for x in a if x in CLS] or list(CLS)
    async with async_playwright() as p:
        for x in parts: await globals()[x](p, specs)
    chk('keine Konsolenfehler', not ERR, ERR[:5]); print('OK', OK[0], 'FAIL', len(FAIL)); sys.exit(bool(FAIL))
if __name__ == '__main__': asyncio.run(main())
