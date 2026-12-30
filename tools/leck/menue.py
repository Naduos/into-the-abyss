#!/usr/bin/env python3
# Leck-Test Menues: jedes Fenster N-mal oeffnen und schliessen, dazu Runs abbrechen und neu starten. Knoten und Hoerer nach Muellabfuhr, Zuwachs je Wiederholung.
# Aufruf: python3 tools/leck/menue.py <html> [n=12] ; rot = mehr als 25 Knoten oder 0,5 Hoerer je Wiederholung
import asyncio, os, sys
from playwright.async_api import async_playwright
H = os.path.dirname(os.path.abspath(__file__)); HTML = sys.argv[1]; N = int(sys.argv[2]) if len(sys.argv) > 2 else 12
ESC = "for(const o of ['#viewer','#overlay','#gemScreen','#confirm','#lbWin','#achWin','#muTree','#muLvl']){ const e=$(o); if(e) e.classList.remove('show'); } document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true})); window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));"
T = {  # Name: (oeffnen, schliessen)
 'Menue':('openMenu()', 'closeMenu()'), 'Inventar':('showInventory()', ESC), 'Deck':('showDeckViewer(heroList()[0])', ESC), 'Beutel':('showBag()', ESC), 'Glossar':('showGlossary()', ESC),
 'Statistik':('showStats()', ESC), 'Verlauf':('showHistory()', ESC), 'Aufstellung':('showFormation()', ESC), 'Erfolge':('achOpen()', ESC), 'Rangliste':('lbOpen()', ESC), 'Talente':('muOpenTree("templar")', ESC), 'Stufen':('muOpenLevel()', ESC),
 'Laden':("S.phase='post'; const h=heroList()[0]; S.uiHero=h.id; showShop(h, S.post[h.id]||(S.post[h.id]={kind:'shop',shop:makeShop(h),picked:true,gemsDone:true,ready:false}))", "roomScreen.className='';"+ESC),
 'Edelsteine':("const h=heroList()[0]; showGemScreen(h,{kind:'reward',gemsDone:false},'socket')", ESC), 'Karte zeichnen':("renderHand()", ''), 'Einheiten neu':("for(const u of [...heroList(),...(S.enemies||[])]) updateUnit(u)", ''),
 'Nichts (Vergleich)':('0', ''), 'Heldenwechsel':("const L=heroList().filter(h=>!h.dead); S.phase==='hero'&&switchHero(L[(L.findIndex(h=>h.id===S.active)+1)%L.length].id)", ''), 'Karten schweben':("for(const e of [...document.querySelectorAll('#hand .card')].slice(0,4)){ e.dispatchEvent(new MouseEvent('mouseenter')); await new Promise(r=>setTimeout(r,40)); e.dispatchEvent(new MouseEvent('mouseleave')); }", ''), 'Gegner schweben':("for(const e of document.querySelectorAll('.unit .st, .unit [data-tip], .unit .intent')){ e.dispatchEvent(new MouseEvent('mouseover',{bubbles:true})); e.dispatchEvent(new MouseEvent('mouseenter')); await new Promise(r=>setTimeout(r,15)); e.dispatchEvent(new MouseEvent('mouseout',{bubbles:true})); e.dispatchEvent(new MouseEvent('mouseleave')); }", ''),
 'Karte waehlen':("if(S.phase==='hero'){ onCardClick(0); }", 'deselect()'), 'Hand ansehen':("S.peekPin=heroList().find(h=>h.id!==S.active).id; refreshUI(); renderHand()", 'S.peekPin=null; refreshUI(); renderHand()'), 'Animation':("const h=heroList()[0]; if(typeof CANIM!=='undefined') for(const c of h.hand.slice(0,2)) try{ (CANIM.play||CANIM.show||(()=>0))(h,c,S.enemies[0]) }catch(e){}", ''),
 'Neuer Kampf':("await startFight('fight'); await new Promise(r=>setTimeout(r,900))", ''), 'Lager':("const h=heroList()[0]; S.post[h.id]={kind:'camp',gemsDone:true,picked:false}; showCamp(h,S.post[h.id])", "roomScreen.className='';"+ESC), 'Belohnung':("const h=heroList()[0]; S.post[h.id]={kind:'reward',gold:10,cards:h.deck.slice(0,3).map(c=>c.key),foils:[],gem:null,glory:null,bonus:[],picked:false,removed:false,ready:false}; showReward(h,S.post[h.id])", ESC),
 'Titel':("showTitle()", "const e=$('#titleScreen'); e&&e.classList.remove('show')"), 'Heldenwahl':("showSoloSelect()", "const e=$('#heroSelect'); e&&e.classList.remove('show');"+ESC) }
START = """async(s)=>{ const P=['knight','mage']; dispatch({t:'start',seed:s,roles:{knight:'host',mage:'host'},party:P,specs:{knight:'templar',mage:'druid'},mode:'solo',difficulty:'normal',diffMods:[],dm:1}); OPT.speed=8; for(let k=0;k<200&&S.phase!=='map'&&S.phase!=='hero';k++){ const a=botStep(0); if(a) botApply(a); await new Promise(r=>setTimeout(r,40)); } if(S.phase!=='hero'){ await startFight('fight'); } for(let i=0;i<100;i++){ await new Promise(r=>setTimeout(r,40)); if(!busy()&&!qRunning) break; } }"""
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND'])
    async def eins(teil):
      pg = await b.new_page(viewport={'width':1280, 'height':720}); await pg.goto('file://' + os.path.abspath(HTML)); await pg.wait_for_timeout(2500); await pg.add_script_tag(path=H + '/../sim_bot.js'); c = await pg.context.new_cdp_session(pg); await pg.evaluate(START, 5)
      async def z():
        await pg.wait_for_timeout(6500)
        for _ in range(3): await c.send('HeapProfiler.collectGarbage')
        d = await c.send('Memory.getDOMCounters'); return d['nodes'], d['jsEventListeners']
      for n in teil:
        if n == 'Runs':
          for i in range(2): await pg.evaluate(START, 20 + i)
          a = await z(); m = int(os.environ.get("RUNS", 5))
          for i in range(m): await pg.evaluate(START, 30 + i)
          h = await z()
          for i in range(m): await pg.evaluate(START, 40 + i)
        else:
          o, s = T[n]; js = f"async()=>{{ try {{ {o} }} catch(e){{ return String(e).slice(0,90) }} await new Promise(r=>setTimeout(r,170)); try {{ {s} }} catch(e){{ return 'zu '+String(e).slice(0,80) }} await new Promise(r=>setTimeout(r,90)); }}"
          f = None
          for i in range(3): f = await pg.evaluate(js)
          a = await z(); m = N
          for i in range(m): await pg.evaluate(js)
          h = await z()
          for i in range(m): await pg.evaluate(js)
          if f: print(n, 'FEHLER', f); continue
        e = await z()
        if len(sys.argv) > 4:   # 4. Argument: Heap-Abbild dorthin (auswerten mit heap.js)
          fh = open(sys.argv[4], 'w'); c.on('HeapProfiler.addHeapSnapshotChunk', lambda q: fh.write(q['chunk'])); await c.send('HeapProfiler.takeHeapSnapshot', {'reportProgress':False}); fh.close()
        dk, dh = (e[0] - h[0]) / m, (e[1] - h[1]) / m; print(('ROT ' if dk > 25 or dh > .5 else 'ok  ') + f'{n}: {dk:+.0f} Knoten, {dh:+.1f} Hoerer je Mal ({a} -> {h} -> {e})', flush=True)
      await pg.close()
    K = list(T); W = sys.argv[3].split(',') if len(sys.argv) > 3 else None
    if W: await asyncio.gather(*[eins([w]) for w in W]); await b.close(); return
    await asyncio.gather(eins(K[0:7]), eins(K[7:13]), eins(K[13:] + ['Runs'])); await b.close()
asyncio.run(main())
