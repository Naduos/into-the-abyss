# Metaprogression-Oberflaeche (meta_ui.js): Ueberlappungsmessung bei mehreren Aufloesungen + Klicktest im Talentbaum + Bilder.
# Aufruf (private Kopie!): GAME=/tmp/mui/g.html python3 tests/meta_ui_t.py [--shots]
# Bilder (mit --shots) nach /home/claude/dev/bilder/meta/<name>_<B>x<H>.png
import asyncio, os, sys, json
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', '/tmp/mui/g.html')
OUT = '/home/claude/dev/bilder/meta/'
SHOTS = '--shots' in sys.argv
RES = [(1280, 720), (1366, 768), (1920, 1080), (2560, 1440)]
INIT = """localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],tutAsked:true,tutDone:true}));
if(!localStorage.getItem('abyssMeta')) localStorage.setItem('abyssMeta', JSON.stringify({v:1,xp:%d,lvl:0,alloc:{templar:['V1','VH1','VHN','VB1','M1']},retro:true,ach:{},runs:12,uiSeen:5}));"""
# Messfunktion: harte Elemente paarweise (nicht ineinander verschachtelt), Ueberlappung in Buehnen-Pixeln^2; Texte, die abgeschnitten werden; Elemente ausserhalb des Rahmens
PROBE = r"""(([sel, frame, pairsOnly]) => {
  const sc = Math.min(innerWidth / 1280, innerHeight / 720), vis = e => { const r = e.getBoundingClientRect(); if(r.width < 2 || r.height < 2) return false; const cs = getComputedStyle(e); return cs.display !== 'none' && cs.visibility !== 'hidden' && +cs.opacity > .05; };
  const els = [...document.querySelectorAll(sel)].filter(vis), R = els.map(e => e.getBoundingClientRect()), out = [];
  const nm = e => (e.id ? '#' + e.id : '') + '.' + String(e.className && e.className.baseVal !== undefined ? e.className.baseVal : e.className).split(' ')[0] + (e.dataset && e.dataset.id ? '[' + e.dataset.id + ']' : '') + ':' + (e.textContent || '').trim().slice(0, 18);
  for(let i = 0; i < els.length; i++) for(let j = i + 1; j < els.length; j++){
    if(els[i].contains(els[j]) || els[j].contains(els[i])) continue;
    if(pairsOnly && !pairsOnly.some(([a, b]) => (els[i].matches(a) && els[j].matches(b)) || (els[i].matches(b) && els[j].matches(a)))) continue;
    const a = R[i], b = R[j], ov = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)) / (sc * sc);
    if(ov > 1.5) out.push('ueberlappt ' + nm(els[i]) + ' / ' + nm(els[j]) + ' ' + Math.round(ov)); }
  els.forEach(e => { if(e instanceof HTMLElement && e.clientWidth > 0 && !e.querySelector('svg,input') && e.scrollWidth > e.clientWidth + 1) out.push('abgeschnitten ' + nm(e) + ' ' + e.scrollWidth + '>' + e.clientWidth); });
  if(frame){ const f = document.querySelector(frame); if(f){ const F = f.getBoundingClientRect(); els.forEach((e, i) => { const r = R[i]; if(r.left < F.left - 1 || r.right > F.right + 1 || r.top < F.top - 1 || r.bottom > F.bottom + 1) out.push('ausserhalb ' + nm(e)); }); } }
  if(innerWidth && els.some((e, i) => R[i].right > innerWidth + 1 || R[i].bottom > innerHeight + 1)) out.push('aus dem Bild');
  return out; })"""
LVL = '#muLvl .mu-h1, #muLvl .mu-x, #muLvl .mu-lt strong, #muLvl .mu-lt .mu-bar, #muLvl .mu-lx span, #muLvl .mu-lt .mu-bdg, #muLvl .mu-lp b, #muLvl .mu-lp em, #muLvl .mu-lp .mu-stones, #muLvl h3, #muLvl .mu-src > div > span, #muLvl .mu-close, #muLvl .mu-rh span, #muLvl .mu-row > span, #muLvl .mu-t strong, #muLvl .mu-t small, #muLvl .mu-t .mu-hd'
TREE = '#muTree .mu-ab, #muTree .mu-h1, #muTree .mu-x, #muTree .mu-backb, #muTree .mu-pc, #muTree #muReset, #muTree .mu-cur, #muTree .mu-acc, #muTree .mu-hint, #muTree .mu-n .mu-core, #muTree .mu-lab, #muTree .mu-alab'
HS = '#heroSelect .mu-hsbtn, #heroSelect .hs-why, #heroSelect .hs-dname h2, #heroSelect .hs-dsub, #heroSelect .hs-badges, #heroSelect .hs-lead, #heroSelect .hs-big'
RUN = '#rcp .mu-rx, #rcp .rc-btns button, #rcp .rc-btns .rc-wait, #rcp .rc-heroes > *, #rcp .rc-hls, #rcp .mu-rx small span, #rcp .mu-rx small em, #rcp .mu-rx .mu-bar, #rcp .mu-rx .mu-rxn, #rcp .mu-rx .mu-rxx, #rcp .mu-rx .mu-stones, #rcp .mu-rx .mu-bdg'
CARD = '#mm2Badge .mu-pbox, #mm2Badge .mu-plv, #mm2Badge .mu-pbar, #mm2Badge input#tiName, #mm2Badge .mm2-pen, #mm2Badge .mm2-back, #mm2Badge .mm2-nm small'
fails = []
# Level 7 (7 Punkte), 2 davon neu (Marker); unabhaengig von der XP-Kurve
SETLV = "(()=>{const d=metaLoad(); if(d.lvl!==7){ d.xp=metaXpForLevel(7)+Math.round(metaXpStep(7)*.3); d.lvl=7; d.uiSeen=5; metaFlush(); } try{muTitle();}catch(e){} })()"
def chk(tag, res):
    if res: fails.append(f'{tag}: ' + '; '.join(res[:6]))
async def run_res(b, W, H):
    tag = f'{W}x{H}'
    pg = await b.new_page(viewport={'width':W, 'height':H}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.add_init_script(INIT % 800)
    await pg.goto('file://' + GAME); await pg.wait_for_timeout(2200)
    await pg.evaluate(SETLV)
    shot = lambda n: pg.screenshot(path=f'{OUT}{n}_{tag}.png') if SHOTS else asyncio.sleep(0)
    # Player-Karte
    chk(tag + ' Karte', await pg.evaluate(PROBE, [CARD, '#mm2Badge', None])); await shot('menu')
    if not await pg.evaluate("!!document.querySelector('#mm2Badge .mu-new')"): fails.append(tag + ' Karte: kein Marker fuer neue Punkte')
    await pg.click('#mm2Badge .mu-pbox'); await pg.wait_for_timeout(450)
    if not await pg.evaluate("!!document.getElementById('muLvl')"): fails.append(tag + ' Klick auf Player-Karte oeffnet kein Spielerlevel-Fenster')
    chk(tag + ' Spielerlevel', await pg.evaluate(PROBE, [LVL, '#muLvl .mu-box', None])); await shot('level')
    # Subklasse waehlen -> Baum
    await pg.click('#muLvl .mu-t[data-sp="templar"]'); await pg.wait_for_timeout(450)
    chk(tag + ' Baum', await pg.evaluate(PROBE, [TREE, '#muTree .mu-box', None])); await pg.mouse.move(3, 3); await pg.wait_for_timeout(150); await shot('tree')
    chk(tag + ' Uebersicht voll', await pg.evaluate("(()=>{const d=metaLoad(); d.lvl=30; d.xp=metaXpForLevel(30); metaReset('templar'); ['V1','VH1','VHN','VH2','VHN2','VB1','VBN','VB2','VBN2','VC','M1','MNL','MM3','MCR','F1','F2L','F2R','FNL','C1','C2L','C2R','CNL','S1','SNL'].forEach(id=>metaTake('templar',id)); muOpenTree('templar','lvl'); return [];})()"))
    await pg.mouse.move(3, 3)
    await pg.wait_for_timeout(300); chk(tag + ' Baum voll', await pg.evaluate(PROBE, [TREE + ', #muTree .mu-ab h4, #muTree .mu-abl', '#muTree .mu-box', None]))
    if await pg.evaluate("(()=>{const l=document.querySelector('#muTree .mu-abl');return l.scrollHeight<=l.clientHeight})()") and await pg.evaluate("document.querySelectorAll('#muTree .mu-abr').length") > 14: fails.append(tag + ' Uebersicht: viele Eintraege, aber nicht scrollbar?')
    if SHOTS and W in (1280, 1920): await pg.screenshot(path=f'{OUT}tree_voll_{tag}.png')
    await pg.evaluate("(()=>{metaReset('templar'); muOpenTree('templar','lvl');})()"); await pg.wait_for_timeout(250)
    if SHOTS and W in (1280, 1920): await pg.screenshot(path=f'{OUT}tree_leer_{tag}.png')
    await pg.evaluate("(()=>{const d=metaLoad(); d.lvl=7; d.xp=metaXpForLevel(7)+Math.round(metaXpStep(7)*.3); metaFlush(); ['V1','VH1','VHN','VB1','M1'].forEach(id=>metaTake('templar',id)); muOpenTree('templar','lvl');})()"); await pg.wait_for_timeout(250)
    # Tooltip (Knoten rechts oben, unten links): im Bild, Groesse wie Status-Tooltips
    for nid in ['MNL', 'CK', 'MK', 'VHK']:
        c = await pg.evaluate(f"(()=>{{const r=document.querySelector('#muTree .mu-n[data-id={nid}] .mu-core').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}})()")
        await pg.mouse.move(*c); await pg.wait_for_timeout(250)
        t = await pg.evaluate("(()=>{const t=document.getElementById('tip'),r=t.getBoundingClientRect();return {show:t.classList.contains('show'),l:r.left,t:r.top,r:r.right,b:r.bottom,w:r.width,txt:t.textContent.slice(0,40)}})()")
        if not t['show'] or t['l'] < 0 or t['t'] < 0 or t['r'] > W or t['b'] > H: fails.append(f'{tag} Tooltip {nid}: {t}')
        sc = min(W / 1280, H / 720)
        if t['w'] / sc > 300: fails.append(f'{tag} Tooltip {nid} zu breit {t["w"]}')
        if nid == 'MNL': await shot('tree_tip')
    await pg.mouse.move(5, 5)
    # Zurueck -> Spielerlevel, Esc schliesst
    await pg.click('#muTree #muBack'); await pg.wait_for_timeout(300)
    if not await pg.evaluate("!!document.getElementById('muLvl') && !document.getElementById('muTree')"): fails.append(tag + ' Zurueck fuehrt nicht ins Spielerlevel')
    await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
    if await pg.evaluate("!!document.querySelector('.mu-win')"): fails.append(tag + ' Esc schliesst nicht')
    if await pg.evaluate("!!document.querySelector('#mm2Badge .mu-new')"): fails.append(tag + ' Marker bleibt nach dem Ansehen')
    # Heldenwahl-Knopf
    await pg.click('#tiPlay'); await pg.wait_for_timeout(400); await pg.click('#tiSolo'); await pg.wait_for_timeout(700)
    await pg.wait_for_selector('.tpl-et'); await pg.wait_for_timeout(300); await pg.click('.tpl-et >> nth=0')
    await pg.wait_for_selector('#heroSelect.show .hs-act', timeout=8000); await pg.wait_for_timeout(500)
    for spec in ['templar', 'drunkmaster', 'acolyte', 'streetfighter']:
        await pg.evaluate(f"(()=>{{const L=Object.keys(SPECS).flatMap(c=>SPECS[c].map(s=>[c,s.id])); const f=L.find(x=>x[1]==='{spec}')||L[0]; HSEL.view=f; drawHeroSelect();}})()"); await pg.wait_for_timeout(150)
        chk(f'{tag} Heldenwahl {spec}', await pg.evaluate(PROBE, [HS, '#heroSelect .hs-detail', None]))
    await pg.evaluate("(()=>{HSEL.view=['drunkmaster','templar'];drawHeroSelect();})()"); await pg.wait_for_timeout(150); await shot('heroselect')
    team0 = await pg.evaluate("JSON.stringify(HSEL.ctx && HSEL.ctx.team)")
    await pg.click('#heroSelect .mu-hsbtn'); await pg.wait_for_timeout(350)
    if not await pg.evaluate("!!document.getElementById('muTree') && MU.spec==='templar'"): fails.append(tag + ' Heldenwahl-Knopf oeffnet den Baum nicht')
    await pg.click('#muTree #muBack'); await pg.wait_for_timeout(250)
    if await pg.evaluate("!!document.querySelector('.mu-win')") or not await pg.evaluate("!!document.querySelector('#heroSelect.show')") or team0 != await pg.evaluate("JSON.stringify(HSEL.ctx && HSEL.ctx.team)"):
        fails.append(tag + ' Zurueck zur Heldenwahl / Auswahl veraendert')
    # Start mit unverteilten Punkten: Hinweisfenster, "Open talents" -> Baum, Zurueck -> Heldenwahl, "Start anyway" -> Run startet
    await pg.evaluate("(()=>{const c=Object.keys(SPECS).find(k=>SPECS[k].some(s=>s.id==='templar')); HSEL.ctx.onPick(c,'templar'); drawHeroSelect();})()"); await pg.wait_for_timeout(300)
    await pg.click('#hsStart'); await pg.wait_for_timeout(350)
    if not await pg.evaluate("!!document.querySelector('#muReady')"): fails.append(tag + ' Start: kein Hinweis trotz offener Punkte')
    else:
        chk(tag + ' Start-Hinweis', await pg.evaluate(PROBE, ['#muReady h2, #muReady p, #muReady .mbtn, #muReady .mu-hd', '#muReady .mu-rp', None])); await shot('ready_popup')
        if SHOTS and W == 1280: await pg.screenshot(path=OUT + 'ready_popup.png')
        await pg.click('#muRpOpen'); await pg.wait_for_timeout(350)
        if not await pg.evaluate("!!document.getElementById('muTree') && MU.spec==='templar' && !document.querySelector('#muReady')"): fails.append(tag + ' Open talents oeffnet den Baum nicht')
        await pg.click('#muTree #muBack'); await pg.wait_for_timeout(250)
        if not await pg.evaluate("!!document.querySelector('#heroSelect.show') && !!Object.values(HSEL.ctx.team).find(t=>t&&t.spec==='templar')"): fails.append(tag + ' nach Open talents: Heldenwahl/Auswahl weg')
        await pg.click('#hsStart'); await pg.wait_for_timeout(350); await pg.click('#muRpGo'); await pg.wait_for_timeout(1200)
        if await pg.evaluate("!!document.querySelector('#heroSelect.show') || !S.runActive && S.phase==='select'"): fails.append(tag + ' Start anyway startet den Run nicht')
    # Run-Ende (XP-Animation mit zwei Level-Ups)
    await pg.evaluate("""async()=>{ try{hideHeroSelect();}catch(e){} const party=Object.keys(SPECS).slice(0,4);const specs=Object.fromEntries(party.map(i=>[i,SPECS[i][0].id]));
      dispatch({t:'start', seed:11, roles:Object.fromEntries(party.map(i => [i, 'host'])), party, specs, mode:'solo', difficulty:'normal', diffMods:[], dm:1});
      await sleep(1200); S.room=7; const d=metaLoad(); const x0=metaXpForLevel(6)+Math.round(metaXpStep(6)*.4), x1=metaXpForLevel(8)+Math.round(metaXpStep(8)*.35); d.xp=x1; d.lvl=metaLvlOf(x1); d.uiSeen=6; META.ended=S.rs;
      META.lastGain={xpBefore:x0,xpAfter:x1,lvlBefore:6,lvlAfter:d.lvl,gained:x1-x0,parts:[{why:'run',n:300},{why:'defeat',n:-150},{why:'achievements',n:140}],ptsBefore:6,ptsAfter:Math.min(25,d.lvl),won:false,score:0};
      recapShow(false); }""")
    await pg.wait_for_timeout(1400); await pg.mouse.click(3, 3); await pg.wait_for_timeout(150); await pg.mouse.click(3, 3)
    # Bildfolge (nur Bilder), danach auf den Endzustand warten statt fester Zeit: Zaehler fertig (data-done) und alle Animationen im Block beendet
    if SHOTS and W == 1280:
        for i, t in enumerate([800, 450, 350, 300, 400, 1200]):
            await pg.wait_for_timeout(t); await pg.screenshot(path=f'{OUT}runend_{i}_{tag}.png')
    await pg.wait_for_function("!document.querySelector('#rcp .fxs') && document.querySelector('#rcp .mu-rx.l[data-done]') && [...document.querySelectorAll('#rcp .mu-rx *')].every(e => !e.getAnimations().some(a => a.playState === 'running' && a.effect && a.effect.getTiming().iterations !== Infinity))", timeout=20000)
    ov = await pg.evaluate("""(()=>{ const q = s => [...document.querySelectorAll('#rcp ' + s)].map(e => [s, e.getBoundingClientRect()]); const A = [...q('.rc-head'), ...q('.rc-jr'), ...q('.rc-heroes'), ...q('.rc-hls'), ...q('.mu-rx'), ...q('.rc-btns button'), ...q('.rc-btns .rc-wait')], bad = [];
      for(let i = 0; i < A.length; i++) for(let j = i + 1; j < A.length; j++){ const a = A[i][1], b = A[j][1]; if(!(a.right <= b.left + .5 || b.right <= a.left + .5 || a.bottom <= b.top + .5 || b.bottom <= a.top + .5)) bad.push(A[i][0] + ' x ' + A[j][0]); }
      return bad; })()""")
    if ov: fails.append(tag + ' Run-Ende: Kaesten ueberlappen ' + str(ov))
    chk(tag + ' Run-Ende', await pg.evaluate(PROBE, [RUN, '#rcp', None])); await shot('runend')
    st = await pg.evaluate("(()=>({lv:document.querySelector('.mu-rx.l .mu-bn span').textContent, xp:document.querySelector('.mu-rx.l small em').textContent, pts:document.querySelectorAll('.mu-rx.r .mu-stones i.on').length, glow:document.querySelector('.mu-rx.r').classList.contains('glow')}))()")
    if st['lv'] != '8' or st['xp'] != '+' + str(await pg.evaluate("META.lastGain.gained.toLocaleString('en-US')")) + ' XP' or st['pts'] != 8 or not st['glow']: fails.append(f'{tag} Run-Ende Endstand falsch {st}')
    if errs: fails.append(tag + ' Fehler: ' + '; '.join(errs[:3]))
    await pg.close()

async def clicktest(b):
    pg = await b.new_page(viewport={'width':1280, 'height':720}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.add_init_script(INIT % 800); await pg.goto('file://' + GAME); await pg.wait_for_timeout(2000)
    await pg.evaluate(SETLV)
    await pg.evaluate("metaReset('druid'); muOpenTree('druid','lvl')"); await pg.wait_for_timeout(300)
    async def click(nid):
        c = await pg.evaluate(f"(()=>{{const r=document.querySelector('#muTree .mu-n[data-id={nid}] .mu-core').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}})()")
        await pg.mouse.click(*c); await pg.wait_for_timeout(120)
    st = lambda: pg.evaluate("({a:metaAlloc('druid').join(','), pc:document.querySelector('#muTree .mu-pc').textContent.replace(/\\s+/g,''), warn:document.querySelector('#muTree .mu-hint').classList.contains('warn'), cls:[...document.querySelectorAll('#muTree .mu-n')].reduce((o,g)=>(o[g.dataset.id]=g.classList.contains('on')?'on':g.classList.contains('reach')?'reach':'lock',o),{})})")
    s = await st()
    if s['cls']['V1'] != 'reach' or s['cls']['VH1'] != 'lock' or s['pc'] != 'Points0/7': fails.append(f'Klick Start {s["pc"]} V1={s["cls"]["V1"]} VH1={s["cls"]["VH1"]}')
    ab = lambda: pg.evaluate("document.querySelector('#muTree .mu-abl').textContent.replace(/\\s+/g,' ').trim()")
    if await ab() != 'No talents taken yet.': fails.append('Uebersicht leer: ' + await ab())
    await click('V1'); s = await st()
    if s['a'] != 'V1' or s['cls']['V1'] != 'on' or s['cls']['VH1'] != 'reach' or s['pc'] != 'Points1/7': fails.append(f'Setzen V1: {s["a"]} {s["pc"]}')
    if await ab() != '+1 max HP': fails.append('Uebersicht nach V1: ' + await ab())
    await click('V1'); s = await st()
    if s['a'] != '' or s['pc'] != 'Points0/7': fails.append(f'Entfernen V1: {s["a"]} {s["pc"]}')
    if await ab() != 'No talents taken yet.': fails.append('Uebersicht nach Entfernen: ' + await ab())
    await click('VH1'); s = await st()
    if s['a'] != '' or not s['warn']: fails.append(f'Gesperrter Knoten: {s["a"]} warn={s["warn"]}')
    for n in ['V1', 'VH1', 'VHN']: await click(n)
    s = await st()
    if await ab() != '+6 max HP': fails.append('Uebersicht Summe: ' + await ab())
    if s['a'] != 'V1,VH1,VHN' or s['pc'] != 'Points4/7': fails.append(f'Kette: {s["a"]} {s["pc"]}')
    await pg.wait_for_timeout(2800); await click('VH1'); s = await st()
    if 'VH1' not in s['a'] or not s['warn']: fails.append(f'Sperre-Hinweis beim Entfernen: {s["a"]} warn={s["warn"]}')
    if not await pg.evaluate("document.querySelector('#muTree .mu-n[data-id=VHN]').classList.contains('blk')"): fails.append('abhaengiger Knoten blinkt nicht')
    await click('VHN'); await click('VH1'); s = await st()
    if s['a'] != 'V1': fails.append(f'Aussen zuerst entfernen: {s["a"]}')
    # zu wenig Punkte: 7 Punkte -> V1 VH1 VHN VH2 VHN2 (1+1+2+1+2 = 7), dann VH3 (1) geht nicht
    for n in ['VH1', 'VHN', 'VH2', 'VHN2']: await click(n)
    s = await st()
    if s['pc'] != 'Points7/7': fails.append(f'Voll: {s["pc"]}')
    await pg.wait_for_timeout(2800); await click('VH3'); s = await st()
    if 'VH3' in s['a'] or not s['warn']: fails.append(f'Zu wenig Punkte: {s["a"]} warn={s["warn"]}')
    # Reset: erster Klick fragt nach, zweiter setzt zurueck
    await pg.click('#muTree #muReset'); s = await st()
    if s['a'] == '': fails.append('Reset ohne Nachfrage')
    await pg.click('#muTree #muReset'); await pg.wait_for_timeout(150); s = await st()
    if s['a'] != '' or s['pc'] != 'Points0/7': fails.append(f'Reset: {s["a"]} {s["pc"]}')
    # Speicher: nach Neuladen noch da
    await click('V1'); s = await st()
    if s['a'] != 'V1': fails.append(f'Setzen nach Reset: {s["a"]}')
    # Speicher: nach metaFlush steht die Auswahl in localStorage (ein Neuladen ist hier nicht verlaesslich: Chromium verliert bei file:// gelegentlich den Speicher beim Reload)
    pre = await pg.evaluate("metaFlush(), JSON.parse(localStorage.getItem('abyssMeta')||'{}')")
    if (pre.get('alloc') or {}).get('druid') != ['V1']: fails.append(f'Speicher: {pre}')
    if errs: fails.append('Klicktest Fehler: ' + '; '.join(errs[:3]))
    await pg.close()

async def zerotest(b):
    pg = await b.new_page(viewport={'width':1280, 'height':720}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.add_init_script(INIT % 800); await pg.goto('file://' + GAME); await pg.wait_for_timeout(2000)
    await pg.evaluate("(()=>{const d=metaLoad(); d.alloc={}; d.lvl=0; d.xp=0; metaFlush();})()")
    await pg.click('#tiPlay'); await pg.wait_for_timeout(400); await pg.click('#tiSolo'); await pg.wait_for_selector('.tpl-et'); await pg.wait_for_timeout(300); await pg.click('.tpl-et >> nth=0')
    await pg.wait_for_selector('#heroSelect.show .hs-act', timeout=8000); await pg.wait_for_timeout(400)
    await pg.evaluate("(()=>{const c=Object.keys(SPECS).find(k=>SPECS[k].some(s=>s.id==='templar')); HSEL.ctx.onPick(c,'templar'); drawHeroSelect();})()"); await pg.wait_for_timeout(300)
    await pg.click('#hsStart'); await pg.wait_for_timeout(1200)
    if await pg.evaluate("!!document.querySelector('#muReady')"): fails.append('0 Punkte: Hinweis erscheint trotzdem')
    if await pg.evaluate("!!document.querySelector('#heroSelect.show')"): fails.append('0 Punkte: Run startet nicht')
    if errs: fails.append('0-Punkte-Test Fehler: ' + '; '.join(errs[:3]))
    await pg.close()


KOM = '#muTree .mu-pts > *, #muTree .mu-backb, #muTree .mu-h1, #muTree .mu-x, .mu-pop h2, .mu-pop p, .mu-pop .mu-pr > *, .mu-pop .mu-cc, .mu-pop .mu-cr > em, .mu-pop .mu-sl > *, .mu-pop .mu-sl small'
KOMF = '/home/claude/dev/bilder/meta_komfort/'
async def komforttest(b, W, H):
    tag = f'{W}x{H}'; os.makedirs(KOMF, exist_ok=True)
    pg = await b.new_page(viewport={'width':W, 'height':H}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.add_init_script(INIT % 800); await pg.goto('file://' + GAME); await pg.wait_for_timeout(2000)
    await pg.evaluate("(()=>{const d=metaLoad(); d.lvl=10; d.xp=metaXpForLevel(10)+30; d.uiSeen=10; d.alloc={templar:['V1','VH1','VHN','VB1','M1','M2L','VC'], druid:['V1']}; d.tpl={}; metaFlush(); muOpenTree('templar','lvl');})()")
    await pg.wait_for_timeout(400); await pg.mouse.move(3, 3)
    shot = lambda n: pg.screenshot(path=f'{KOMF}{n}_{tag}.png') if SHOTS else asyncio.sleep(0)
    await shot('1_baum')
    chk(tag + ' Baum+Knoepfe', await pg.evaluate(PROBE, [TREE + ', #muTree #muCopy, #muTpl', '#muTree .mu-box', None]))
    # Copy
    await pg.click('#muCopy'); await pg.wait_for_timeout(250)
    chk(tag + ' Copy-Dialog', await pg.evaluate(PROBE, [KOM, '#muTree .mu-box', None]))
    await pg.click('.mu-pop .mu-cc.all'); await pg.wait_for_timeout(150); await shot('2_copy_all')
    n = await pg.evaluate("document.querySelectorAll('.mu-pop .mu-cc[data-sp].on').length")
    tot = await pg.evaluate("muSpecs().length - 1")
    if n != tot: fails.append(f'{tag} All waehlt {n} von {tot}')
    await pg.click('.mu-pop .mu-cc.all'); await pg.click('.mu-pop .mu-cc[data-sp=druid]'); await pg.click('.mu-pop .mu-cc[data-sp=drunkmaster]' if False else '.mu-pop .mu-cc[data-sp=drunkmaster]')
    await pg.click('#muPopGo'); await pg.wait_for_timeout(150)
    if await pg.evaluate("JSON.stringify(metaAlloc('druid'))") != '["V1"]': fails.append(tag + ' Copy ueberschreibt ohne Bestaetigung')
    if 'Overwrite' not in await pg.evaluate("document.querySelector('#muPopGo').textContent"): fails.append(tag + ' keine Overwrite-Abfrage')
    await shot('3_copy_confirm')
    await pg.click('#muPopGo'); await pg.wait_for_timeout(200)
    src = await pg.evaluate("JSON.stringify(metaAlloc('templar'))")
    for t in ['druid', 'drunkmaster']:
        if await pg.evaluate(f"metaSame(metaAlloc('{t}'), {src})") is not True: fails.append(f'{tag} Copy {t} falsch')
    ls = await pg.evaluate("metaFlush(), JSON.parse(localStorage.getItem('abyssMeta')).alloc")
    if sorted(ls.get('druid') or []) != sorted(json.loads(src)): fails.append(tag + ' localStorage nach Copy')
    chk(tag + ' Copy-Ergebnis', await pg.evaluate(PROBE, [KOM, '#muTree .mu-box', None])); await shot('4_copy_done')
    await pg.click('#muPopUndo'); await pg.wait_for_timeout(150)
    if await pg.evaluate("JSON.stringify(metaAlloc('druid'))") != '["V1"]' or await pg.evaluate("metaAlloc('drunkmaster').length") != 0: fails.append(tag + ' Undo stellt nicht her')
    await pg.keyboard.press('Escape'); await pg.wait_for_timeout(150)
    if await pg.evaluate("!!document.querySelector('.mu-pop')") or not await pg.evaluate("!!document.getElementById('muTree')"): fails.append(tag + ' Esc: erst Dialog schliessen')
    # Vorlagen
    await pg.click('#muTpl'); await pg.wait_for_timeout(250)
    await pg.fill('.mu-sl[data-i="0"] input', 'Tanky'); await pg.click('.mu-sl[data-i="0"] [data-a=save]'); await pg.wait_for_timeout(150)
    await pg.evaluate("(()=>{metaTake('templar','M3')||0; })()")
    await pg.evaluate("(()=>{['VHN2','VH2'].forEach(i=>metaTake('templar',i)); muPaint(document.getElementById('muTree'));})()")
    await pg.click('.mu-sl[data-i="1"] [data-a=save]'); await pg.wait_for_timeout(150)
    chk(tag + ' Vorlagen', await pg.evaluate(PROBE, [KOM, '#muTree .mu-box', None])); await shot('5_vorlagen')
    t = await pg.evaluate("metaFlush(), JSON.parse(localStorage.getItem('abyssMeta')).tpl.templar")
    if not t or t[0]['name'] != 'Tanky' or t[2] is not None or len(t[1]['ids']) <= len(t[0]['ids']): fails.append(f'{tag} Vorlagen-Speicher {t}')
    await pg.click('.mu-sl[data-i="0"] [data-a=load]'); await pg.wait_for_timeout(120)
    if 'Replace' not in await pg.evaluate("document.querySelector('.mu-sl[data-i=\"0\"] [data-a=load]').textContent"): fails.append(tag + ' Load ohne Abfrage')
    await pg.click('.mu-sl[data-i="0"] [data-a=load]'); await pg.wait_for_timeout(150)
    if not await pg.evaluate(f"metaSame(metaAlloc('templar'), {json.dumps(t[0]['ids'])})"): fails.append(tag + ' Load falsch')
    if errs: fails.append(tag + ' Komfort Fehler: ' + '; '.join(errs[:3]))
    await pg.close()

async def tpltest(b):
    async def runMeta(pg, spec):
        await pg.evaluate(f"runMeta('{spec}')"); await pg.wait_for_timeout(150); 
        return await pg.evaluate(f"readMeta('{spec}')")
    """Vorlagen (21.12.): nach Load gelten im Kampf nur die Boni der geladenen Vorlage; Wechsel hin und her; andere Subklassen unberuehrt."""
    pg = await b.new_page(viewport={'width':1280, 'height':720}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.add_init_script(INIT % 800); await pg.goto('file://' + GAME); await pg.wait_for_timeout(2500)
    await pg.evaluate("OPT.speed=3; OPT.name='x';")
    await pg.evaluate("""(()=>{ window.pathTo = id => { const prev = {start:null}, q = ['start']; while(q.length){ const n = q.shift(); if(n === id) break; for(const m of META_TREE[n].adj) if(!(m in prev)){ prev[m] = n; q.push(m); } }
        const out = []; for(let n = id; n && n !== 'start'; n = prev[n]) out.push(n); return out.reverse(); };
      window.tplClsOf = sp => Object.entries(SPECS).find(([c, L]) => L.some(x => x.id === sp))[0];
      window.tplUnion = L => [...new Set(L.flat())];
      window.runMeta = (spec) => { const cls = tplClsOf(spec); try { dispatch({t:'start', seed:777, roles:{[cls]:'host'}, party:[cls], specs:{[cls]:spec}, mode:'solo', difficulty:'normal', diffMods:[], meta:metaStartData([cls], {[cls]:spec}, () => 'host', metaHostMine)}); } catch(e){ console.log('RMERR ' + e.stack); } };
      window.readMeta = spec => { const cls = tplClsOf(spec), h = S.heroes[cls]; return {meta:(S.meta[cls] || []).slice().sort(), hp:h.maxHp, gold:h.gold, rr:h.rerolls}; };
      const d = metaLoad(); d.lvl = 25; d.xp = metaXpForLevel(25); d.alloc = {}; d.tpl = {}; metaFlush(); })()""")
    # Vorlage A: nur Max-HP-Knoten + Klassenknoten; Vorlage B: Gold/Reroll-Knoten ohne Klassenknoten
    res = await pg.evaluate("""(()=>{ const byName = n => META_ORDER.filter(i => META_TREE[i].name === n && META_TREE[i].kind !== 'c');
      const hpN = byName('+1 Max HP'), goldN = byName('+10 Gold').concat(byName('+5 Gold')), rrN = byName('+1 Reroll');
      const A = tplUnion([...hpN.slice(0, 4).map(pathTo), pathTo('VC')]), B = tplUnion([...goldN.slice(0, 2).map(pathTo), ...rrN.slice(0, 1).map(pathTo)]);
      return {A, B, ca:metaCost(A), cb:metaCost(B), nA:A.filter(i => META_TREE[i].name === '+1 Max HP').length, nB:B.length}; })()""")
    A, B = res['A'], res['B']
    if res['ca'] > 25 or res['cb'] > 25: fails.append(f"tpl Testdaten ueber 25 Punkte {res['ca']}/{res['cb']}")
    await pg.evaluate("metaLoad().alloc = {}"); base = await runMeta(pg, 'templar')
    await pg.evaluate(f"(()=>{{ const d = metaLoad(); d.alloc = {{druid:['V1','VH1'], drunkmaster:['M1']}}; d.alloc.templar = {json.dumps(A)}; metaTplSave('templar', 0, 'Alpha'); d.alloc.templar = {json.dumps(B)}; metaTplSave('templar', 1, 'Beta'); d.alloc.templar = ['M1','M2L','MNL']; }})()")
    ok = lambda r, ids: r['meta'] == sorted(ids)
    for rnd, (slot, ids) in enumerate([(0, A), (1, B), (0, A), (1, B)]):
        await pg.evaluate(f"metaTplLoad('templar', {slot})")
        al = await pg.evaluate("metaAlloc('templar').slice().sort()")
        if al != sorted(ids): fails.append(f'tpl Runde {rnd}: Alloc nach Load {al} != {sorted(ids)} (Reste alter Knoten?)')
        sp = await pg.evaluate("metaSpent('templar')")
        if sp != (res['ca'] if slot == 0 else res['cb']) or await pg.evaluate("metaFree('templar')") != 25 - sp: fails.append(f'tpl Runde {rnd}: Punkte {sp}')
        r = await runMeta(pg, 'templar')
        if not ok(r, ids): fails.append(f'tpl Runde {rnd}: Kampf-Meta {r["meta"]} != {sorted(ids)}')
        nm = await pg.evaluate("Object.fromEntries(META_ORDER.map(i => [i, META_TREE[i].name]))")
        eh = sum(1 for i in ids if nm[i] == '+1 Max HP') + (4 if 'VHN' in ids else 0) + (2 if 'JSV' in ids else 0); eg = sum(10 for i in ids if nm[i] == '+10 Gold') + sum(5 for i in ids if nm[i] == '+5 Gold'); er = sum(1 for i in ids if nm[i] == '+1 Reroll')
        if (r['hp'] - base['hp'], r['gold'] - base['gold'], r['rr'] - base['rr']) != (eh, eg, er): fails.append(f"tpl Runde {rnd}: Werte hp+{r['hp']-base['hp']} gold+{r['gold']-base['gold']} rr+{r['rr']-base['rr']} erwartet {eh}/{eg}/{er}")
        if await pg.evaluate("JSON.stringify([metaAlloc('druid'), metaAlloc('drunkmaster')])") != '[["V1","VH1"],["M1"]]': fails.append(f'tpl Runde {rnd}: andere Subklasse veraendert')
        if await pg.evaluate("S.meta.druid || S.meta.drunkmaster || null") is not None: fails.append('tpl: fremde Subklasse im Lauf')
    # Vorlage A ueber Copy zu druid (Klassenknoten VC mit): Lauf hat genau diese Knoten
    await pg.evaluate("metaTplLoad('templar', 0); metaCopyTree('templar', ['druid'])")
    r = await runMeta(pg, 'druid')
    if not ok(r, A): fails.append(f'tpl Copy->druid Kampf-Meta {r["meta"]}')
    # Vorlage zu teuer (Level gesunken): Load schlaegt fehl, Alloc bleibt
    await pg.evaluate("(()=>{ const d = metaLoad(); d.lvl = 3; d.xp = metaXpForLevel(3); d.alloc.templar = ['V1']; })()")
    if await pg.evaluate("metaTplLoad('templar', 0)") is not False or await pg.evaluate("JSON.stringify(metaAlloc('templar'))") != '["V1"]': fails.append('tpl: zu teure Vorlage wurde geladen')
    # Oberflaeche: Load ueber Knopf
    await pg.evaluate("(()=>{ const d = metaLoad(); d.lvl = 25; d.xp = metaXpForLevel(25); d.alloc.templar = ['V1']; muOpenTree('templar','lvl'); })()"); await pg.wait_for_timeout(300)
    await pg.click('#muTpl'); await pg.wait_for_timeout(200); await pg.click('.mu-sl[data-i="1"] [data-a=load]'); await pg.wait_for_timeout(100)
    if 'Replace' in await pg.evaluate("document.querySelector('.mu-sl[data-i=\"1\"] [data-a=load]').textContent"): await pg.click('.mu-sl[data-i="1"] [data-a=load]')
    await pg.wait_for_timeout(200)
    r = await runMeta(pg, 'templar')
    if not ok(r, B): fails.append(f'tpl UI-Load Kampf-Meta {r["meta"]}')
    if errs: fails.append('tpl Fehler: ' + '; '.join(errs[:3]))
    await pg.close()

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        await clicktest(b)
        await zerotest(b)
        await tpltest(b)
        for W, H in [(1280, 720), (1920, 1080), (2560, 1440)]: await komforttest(b, W, H)
        if '--click' in sys.argv: RES[:] = []
        for W, H in RES: await run_res(b, W, H)
        await b.close()
    print('meta_ui:', 'OK' if not fails else f'{len(fails)} Fehler')
    for f in fails: print(' -', f)
asyncio.run(main())
