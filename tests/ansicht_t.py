"""Bildschirm-Pruefer: sucht auf vielen Bildschirmen nach Abgeschnittenem, Ueberlappungen, Herausragendem und kaputten Texten. Findet Kandidaten, das Urteil faellt am Bild.
  GAME=/tmp/x/g.html OUT=/tmp/x/shots python3 tests/ansicht_t.py [gruppe ...]     Gruppen: menue, kampf, raum, event, uebersicht   (W=1280 H=720)"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', '/tmp/bt/g.html'); OUT = os.environ.get('OUT', '/tmp/bt/shots'); W, H = int(os.environ.get('W', 1280)), int(os.environ.get('H', 720)); os.makedirs(OUT, exist_ok=True)
PRUEF = r"""()=>{ const V=(e)=>e.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}), nm=e=>{ const p=[]; for(let q=e;q&&q!==document.body&&p.length<3;q=q.parentElement) p.unshift((q.id?'#'+q.id:q.tagName.toLowerCase())+(typeof q.className==='string'&&q.className?'.'+q.className.trim().split(/\s+/).slice(0,2).join('.'):'')); return p.join('>'); };
 const o=new Set(), T=[], vw=innerWidth, vh=innerHeight; const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 while(w.nextNode()){ const n=w.currentNode, t=n.textContent.trim(), e=n.parentElement; if(!t||!e||e.closest('script,style,svg,defs,.cback,.banner')||!V(e)) continue; const R=document.createRange(); R.selectNodeContents(n); const r=R.getBoundingClientRect(); if(r.width<2||r.height<2) continue;
  let x=1; for(let q=e;q;q=q.parentElement) x*=+getComputedStyle(q).opacity; if(x<.35) continue;
  if(/undefined|NaN|\[object|\bnull\b|\$\{| · /.test(t)) o.add('TEXT '+nm(e)+' «'+t.slice(0,60)+'»');
  // sichtbarer Ausschnitt durch alle Vorfahren mit overflow
  let L=r.left,Q=r.right,O=r.top,U=r.bottom,sc=false; for(let q=e;q&&q!==document.documentElement;q=q.parentElement){ const c=getComputedStyle(q); if(c.overflowX!=='visible'||c.overflowY!=='visible'){ const b=q.getBoundingClientRect(); if(/auto|scroll/.test(c.overflowY)&&q.scrollHeight>q.clientHeight+2){ sc=true; if(c.overflowX!=='visible'){L=Math.max(L,b.left);Q=Math.min(Q,b.right);} O=Math.max(O,b.top);U=Math.min(U,b.bottom); } else { L=Math.max(L,b.left);Q=Math.min(Q,b.right);O=Math.max(O,b.top);U=Math.min(U,b.bottom); } } if(c.position==='fixed') break; }
  if(U<=O||Q<=L) continue; const s=(r.height/(parseInt(getComputedStyle(e).lineHeight)||20));
  if(r.left-L<-2||r.right-Q>2) o.add('ABGESCHNITTEN breit '+nm(e)+' «'+t.slice(0,50)+'» '+Math.round(Math.max(L-r.left,r.right-Q))+'px'); if(!sc&&(O-r.top>3||r.bottom-U>3)) o.add('ABGESCHNITTEN hoch '+nm(e)+' «'+t.slice(0,50)+'» '+Math.round(Math.max(O-r.top,r.bottom-U))+'px');
  if(r.left<-1||r.right>vw+1||(!sc&&!e.closest('#hand')&&(r.top<-1||r.bottom>vh+1))) o.add('AUS DEM BILD '+nm(e)+' «'+t.slice(0,50)+'»');
  // verdeckt: Mitte der Zeichen
  const px=(L+Q)/2, py=(O+U)/2, h=document.elementsFromPoint(px,py).find(z=>z.tagName!=='HTML'); T.push([e,{l:L,r:Q,t:O,b:U},t,n]); }
 // Text auf Text (Stuecke desselben umgebrochenen Satzes zaehlen nicht)
 const blk=e=>{ while(e&&/^(inline|contents)$/.test(getComputedStyle(e).display)) e=e.parentElement; return e; };
 const Z=(a,b)=>{ const x=Math.min(a.r,b.r)-Math.max(a.l,b.l), y=Math.min(a.b,b.b)-Math.max(a.t,b.t); return x>3&&y>Math.min(a.b-a.t,b.b-b.t)*.3+2; };
 for(let i=0;i<T.length;i++) for(let j=i+1;j<T.length;j++){ const [a,ra,ta]=T[i],[b,rb,tb]=T[j]; if(a===b||a.contains(b)||b.contains(a)||!Z(ra,rb)||blk(a)===blk(b)) continue; if(a.closest('#hand')&&b.closest('#hand')&&a.closest('.card')!==b.closest('.card')) continue;
  const x=(Math.max(ra.l,rb.l)+Math.min(ra.r,rb.r))/2,y=(Math.max(ra.t,rb.t)+Math.min(ra.b,rb.b))/2; const S=document.elementsFromPoint(x,y), ia=S.findIndex(q=>q===a||a.contains(q)), ib=S.findIndex(q=>q===b||b.contains(q)); if(ia>=0&&ib>=0){ const lo=Math.min(ia,ib), hi=Math.max(ia,ib); const deckt=S.slice(0,hi).some((q,k)=>{ if(q.contains(ia>ib?a:b)) return false; const c=getComputedStyle(q); const m=c.backgroundColor.match(/[\d.]+/g)||[]; return (m.length===3||+m[3]>.85)||c.backgroundImage!=='none'; }); if(deckt) continue; }
  o.add('TEXT AUF TEXT '+nm(a)+' «'+ta.slice(0,30)+'» / '+nm(b)+' «'+tb.slice(0,30)+'»'); }
 // Knoepfe: verdeckt oder aus dem Bild
 for(const e of document.querySelectorAll('button,.btn')){ if(!V(e)) continue; const r=e.getBoundingClientRect(); if(r.width<4) continue; let k=e.parentElement, sc=false; for(;k;k=k.parentElement) if(/auto|scroll/.test(getComputedStyle(k).overflowY)&&k.scrollHeight>k.clientHeight+2) sc=true; if(!sc&&(r.left<-2||r.right>vw+2||r.top<-2||r.bottom>vh+2)) o.add('KNOPF AUS DEM BILD '+nm(e)+' «'+e.innerText.trim().slice(0,30)+'»'); }
 const R=[...document.querySelectorAll('body > .gxl, body > .gxfx, body > .gxpoof, body > .card, .evofx')].filter(V).length; if(R) o.add('REST '+R);
 return [...o].slice(0,40); }"""
SPECS4 = [['knight','mage','ranger','brawler'], {'knight':'templar','mage':'elemental','ranger':'deadeye','brawler':'knockout'}]
async def neu(b, party=None, specs=None):
    pg = await b.new_page(viewport={'width': W, 'height': H}); pg.err = []; pg.set_default_timeout(60000); pg.on('pageerror', lambda e: pg.err.append(str(e)[:200])); pg.on('console', lambda m: pg.err.append('K:' + m.text[:200]) if m.type == 'error' and 'ERR_' not in m.text else None)
    await pg.add_init_script("try{ if(!localStorage.getItem('dc-tips')) localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],off:true,tutAsked:true,tutDone:true})); }catch(e){}")
    await pg.goto('file://' + GAME); await pg.wait_for_timeout(2500)
    if party:
        await pg.evaluate("([p,s])=>dispatch({t:'start', seed:7, roles:Object.fromEntries(p.map(i=>[i,'host'])), party:p, mode:'solo', specs:s})", [party, specs]); await pg.wait_for_timeout(2000)
    return pg
FUND = {}
async def mess(pg, name, warte=900):
    await pg.wait_for_timeout(warte); r = await pg.evaluate(PRUEF); await pg.screenshot(path=f'{OUT}/{name}.png'); r += ['JS ' + e for e in pg.err]; pg.err.clear(); FUND[name] = r
    print(f'## {name}: {len(r)}'); [print('   ' + x) for x in r]; sys.stdout.flush()
async def js(pg, name, code, arg=None, warte=900):
    try: await pg.evaluate(code, arg) if arg is not None else await pg.evaluate(code)
    except Exception as e: print(f'## {name}: AUFRUF {str(e)[:160]}'); return
    await mess(pg, name, warte)
RAUM = "([bi,r])=>{ S.enemies.forEach(e=>e.el&&e.el.remove()); S.enemies=[]; S.busy=false; hideAllScreens(); S.phase='map'; S.mapOpts=[r]; S.biome=bi; heroList().forEach(h=>{h.gold=999; h.dead=false;}); dispatch({t:'room', type:r, h:S.party.find(mine)}); }"
EV = "([t,bi])=>{ S.biome=bi; S.biomeIdx=2; S.room=12; S.biomeFor=null; S.sinceElite=0; S.forcedFights=0; S.forcedElite=false; (S.enemies||[]).forEach(e=>e.dead=true); hideAllScreens(); heroList().forEach(h=>{ h.dead=false; h.hp=Math.round(h.maxHp*.8); h.gold=400; }); S.eventsSeen=[...EVENT_TYPES,...Object.values(BIOME_EVENTS).flat()].filter(x=>x!==t); S.event=null; S.post={}; S.phase='map'; S.mapOpts=['event']; dispatch({t:'room', type:'event'}); }"
async def menue(b):
    pg = await neu(b); await mess(pg, 'titel')
    for i, t in enumerate(await pg.evaluate("[...document.querySelectorAll('#titleScreen button')].filter(b=>b.offsetParent).map(b=>b.id||b.innerText.trim())")):
        if t in ('tiPlay', 'Play', 'Exit', 'tiExit'): continue
        await js(pg, f'titel_{i}_{"".join(c for c in t if c.isalnum())[:16]}', "t=>{ const b=[...document.querySelectorAll('#titleScreen button')].find(b=>(b.id||b.innerText.trim())===t); b.click(); }", t, 1200); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
        await pg.reload(); await pg.wait_for_timeout(2200)
    await js(pg, 'spielen', "()=>document.querySelector('#tiPlay').click()"); await js(pg, 'heldenwahl', "()=>document.querySelector('#tiSolo').click()", None, 1800)
async def uebersicht(b):
    pg = await neu(b, *SPECS4)
    await pg.evaluate("()=>{ heroList().forEach((h,i)=>{ const ks=Object.keys(CARDS).filter(k=>CARDS[k].spec===h.spec&&!CARDS[k].noPool&&!CARDS[k].token).slice(0,22); ks.forEach((k,j)=>h.deck.push({key:k,id:'x'+i+'_'+j,gems:[],upgraded:j%3===0,foil:j%4===0})); for(let g=0;g<9;g++) h.gems.push(evGem(g%4)); h.gold=1234; }); }")
    for t in ['cards','gems','status','buffs','debuffs','enemies','keywords','relics']: await js(pg, 'glossar_' + t, "t=>showGlossary(t)", t)
    await js(pg, 'glossar_tabs', "()=>{ window.__tabs=[...document.querySelectorAll('#roomScreen button, .overlay button, [data-tab]')].map(b=>b.innerText.trim()).slice(0,20); }")
    print('   Knoepfe', await pg.evaluate('window.__tabs'))
    for n, c in [('statistik',"()=>showStats('fight')"),('statistik_run',"()=>showStats('run')"),('inventar',"()=>showInventory()"),('beutel',"()=>showBag()"),('verlauf',"()=>showHistory()"),('formation',"()=>showFormation()"),('menue',"()=>openMenu()"),('deck',"()=>showDeckViewer(heroList()[0])"),('karte_gross',"()=>showCardDetail(heroList()[0].deck[12])"),('aufwertvorschau',"()=>showUpgradePreview(heroList()[0].deck[11],()=>{})"),('tutorial',"()=>showTutorial()")]:
        await js(pg, n, "()=>{ try{ closeOverlay&&closeOverlay(); }catch(e){} document.querySelectorAll('.overlay').forEach(e=>e.classList.contains('show')&&e.id!=='roomScreen'&&e.classList.remove('show')); }"); await js(pg, n, c)
async def raum(b):
    pg = await neu(b, *SPECS4)
    for bi in ['forest','night','mountain','desert','citadel']:
        for r in ['shop','camp']: await js(pg, f'{r}_{bi}', RAUM, [bi, r], 3000)
        await js(pg, f'karte_{bi}', "bi=>{ hideAllScreens(); S.phase='map'; S.biome=bi; S.mapOpts=['normal','elite','event']; showMap(); }", bi, 1500)
async def event(b):
    pg = await neu(b, *SPECS4); L = await pg.evaluate("[...EVENT_TYPES.map(t=>[t,'forest']), ...Object.entries(BIOME_EVENTS).flatMap(([b,l])=>l.map(t=>[t,b]))]")
    print('Events', L)
    for t, bi in L:
        await js(pg, f'ev_{bi}_{t}', EV, [t, bi], 2500); n = await pg.evaluate("()=>{ const q=[...document.querySelectorAll('#roomScreen button,.evStart,.ev2-start')].filter(b=>b.offsetParent); return q.map(b=>b.innerText.trim().slice(0,30)); }"); print('   Knoepfe', n)
async def kampf(b):
    for i, (p, s) in enumerate([SPECS4, [['singer','eldritch','druid','binder'], {}], [['knight'], {'knight':'gladiator'}]]):
        try: pg = await neu(b, p, s or await sp(b, p))
        except Exception as e: print('START', p, str(e)[:200]); continue
        for bi in ['forest','night','mountain','desert','citadel']:
            for art in ('normal', 'elite', 'boss'):
                await js(pg, f'k{i}_{bi}_{art}', "([bi,a])=>{ hideAllScreens(); (S.enemies||[]).forEach(e=>e.el&&e.el.remove()); S.enemies=[]; S.busy=false; S.biome=bi; S.biomeIdx=1; S.room=a==='boss'?8:3; heroList().forEach(h=>{h.dead=false;h.hp=h.maxHp;}); (async()=>{ await startFight(a); })(); }", [bi, art], 6500 if art == 'boss' else 4500)
async def sp(b, p):
    pg = await b.new_page(); await pg.goto('file://' + GAME); await pg.wait_for_timeout(1500); r = await pg.evaluate("p=>Object.fromEntries(p.map(k=>[k,Object.keys(SPECS[k]||{})[1]||Object.keys(SPECS[k]||{})[0]]))", p); await pg.close(); return r
async def main():
    G = {'menue': menue, 'uebersicht': uebersicht, 'raum': raum, 'event': event, 'kampf': kampf}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND'])
        for g in sys.argv[1:] or list(G): await G[g](b)
        await b.close()
    json.dump(FUND, open(f'{OUT}/funde_{"_".join(sys.argv[1:]) or "alle"}_{W}.json', 'w'), indent=1, ensure_ascii=False)
asyncio.run(main())
