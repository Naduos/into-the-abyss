"""Regressionstest 01.12.: gespielte Karte ist während ihrer Effekte „in der Schwebe“ und kommt erst danach in die Ablage.
Aufruf: python3 tests/discard_t.py [game.html] [screenshot.png]"""
import asyncio, sys, json
from playwright.async_api import async_playwright
GAME = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/src/game.html'
SHOT = sys.argv[2] if len(sys.argv) > 2 else None
STEP = open('/tmp/latejoin.py').read().split('STEP = """')[1].split('"""')[0]
JS = r"""async (mode)=>{ const out=[]; let fails=0; const ok=(c,m)=>{ out.push((c?'OK   ':'FAIL ')+m); if(!c) fails++; };
 const h=S.heroes.knight; const T=()=>S.enemies.find(e=>!e.dead);
 const reset=()=>{ S.enemies.forEach(e=>{ if(!e.dead){ e.maxHp=e.hp=500; e.status={}; e.block=0; } }); for(const u of heroList()){ u.energy=30; u.status={}; u.block=0; u.hp=u.maxHp; } };
 const wait=async()=>{ for(let i=0;i<200&&busy();i++) await sleep(40); };
 const setup=(n)=>{ h.draw=[]; h.hand=[]; h.vanished=[]; h.discard=Array.from({length:n},()=>newCard('heavystrike')); };
 const play=async (c,tgt)=>{ h.deck.push(c); h.hand.push(c); h.energy=30; const s=stats(c); const t=tgt!==undefined?tgt:((s.dmg||needsTarget(s))?T().id:null); dispatch({t:'play',h:h.id,card:c.id,target:t}); await wait(); };
 const where=c=>['hand','draw','discard','vanished'].filter(p=>(h[p]||[]).includes(c)).join('+')||'-';
 // (1)+(2) Draw 1/2/3 und mehr als verfügbar
 for(const [key,up,n] of [['ar_scoutahead',0,4],['forbiddenlore',0,4],['forbiddenlore',1,5],['ar_scoutahead',0,0]]){
   reset(); setup(n); const c=newCard(key); if(up) c.upgraded=true; const dr=stats(c).draw; await play(c);
   const exp=Math.min(dr,n);
   ok(!h.hand.includes(c) && h.hand.length===exp && where(c)==='discard' && h.discard.length===1 && h.draw.length===n-exp && !h.c3lim,
     `${CARDS[key].name}${up?'+':''} (Draw ${dr}), Ablage vorher ${n}: Hand ${h.hand.length} (erw. ${exp}, Karte selbst nicht), Karte liegt in ${where(c)}, Ablage ${h.discard.length}, Zugstapel ${h.draw.length}`);
 }
 // (3) Vanish mit Draw
 for(const key of ['lucidgift','sp_raven']){ reset(); setup(3); const c=newCard(key); await play(c);
   ok(where(c)==='vanished' && !h.hand.includes(c), `${CARDS[key].name} (Vanish, Draw ${stats(c).draw}): liegt in ${where(c)}, Hand ${h.hand.length}`); }
 // (4) Returns! bei Kill
 { reset(); setup(3); S.enemies.filter(e=>!e.dead).forEach(e=>e.hp=500); const t=S.enemies.filter(e=>!e.dead).slice(-1)[0]; t.hp=1; const c=newCard('blinkstrike'); await play(c,t.id);
   ok(where(c)==='discard' && !!(CARDS.blinkstrike.ax||{}).returnCopy, `Blink Strike tötet (seit dem Umbau kommt eine Kopie zurück): Karte ${where(c)} (erw. discard), Ablage ${h.discard.length}`); }
 { reset(); setup(3); const c=newCard('blinkstrike'); await play(c);
   ok(where(c)==='discard', `Blink Strike ohne Kill: ${where(c)}`); }
 // (5) Thousand Cuts (Gem, 3×, Vanish) und Echo-Prägung (2×)
 { reset(); setup(5); const c=newCard('ar_scoutahead'); c.gems=[{id:uid++,type:'cuts',tier:5}]; const s=stats(c); await play(c);
   ok(s.repeats===3 && h.hand.length===Math.min(5, 3*s.draw) && where(c)==='vanished', `Scout + Thousand Cuts (${s.repeats}×): Hand ${h.hand.length} (erw. ${Math.min(5, 3*s.draw)}), Karte ${where(c)}`); }
 { reset(); setup(5); const c=newCard('ar_scoutahead'); c.imprints=[{type:'echo',n:1}]; const s=stats(c); await play(c);
   ok(s.repeats===2 && h.hand.length===Math.min(5, 2*s.draw) && !h.hand.includes(c) && where(c)==='discard', `Scout + Echo (${s.repeats}×): Hand ${h.hand.length} (erw. ${Math.min(5, 2*s.draw)}), Karte ${where(c)}`); }
 // (6) Karte, die Karten in den Stapeln zählt (Rune Burst: +1 je Prägung, eigene Prägung zählt mit) – Vorschau = echt
 { reset(); setup(2); const c=newCard('runeburst'); c.imprints=[{type:'edge',n:1},{type:'ward',n:1}]; h.discard[0].imprints=[{type:'ward',n:1}];
   h.deck.push(c); h.hand.push(c); h.energy=30; const t=T(); const sd=_seed; const pv=await simulatePlay(h.id,c.id,t.id,sd); const hp0=t.hp;
   const sp=stats(c).dmg; h.hand.pop(); h.deck.pop(); await play(c,t.id); const real=hp0-Math.max(0,t.hp);
   ok(pv[t.id] && pv[t.id].hp===real, `Rune Burst (zählt Prägungen, Wert ${sp}): Vorschau ${pv[t.id]&&pv[t.id].hp} = echt ${real}`); }
 // Paradox/Ball Lightning nicht nötig; Refrain-artige Kopie: Rest prüfen
 ok(!heroList().some(u=>u.c3lim && u.c3lim.length), 'keine Karte hängt in der Schwebe');
 if(mode==='shot'){ reset(); setup(4); h.discard.forEach((x,i)=>{ x.key=['heavystrike','heavystrike','cleavingblow','forbiddenlore'][i]; }); const c=newCard('ar_scoutahead'); await play(c); renderHand(); refreshUI(); out.push('Screenshot: Hand '+h.hand.map(x=>CARDS[x.key].name).join(', ')+' | Ablage '+h.discard.length+' ('+h.discard.map(x=>CARDS[x.key].name).join(', ')+')'); }
 out.push('FEHLER: '+fails); return out.join('\n'); }"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await b.new_page(viewport={'width':1280,'height':720}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)[:200]+' @ '+str(getattr(e,'stack',''))[-900:]))
    await pg.route('**/unpkg.com/**', lambda r: r.abort())
    await pg.add_init_script('Error.stackTraceLimit=60'); await pg.goto('file://'+GAME); await pg.wait_for_timeout(1200)
    await pg.evaluate("OPT.speed=3; dispatch({t:'start', seed:5, roles:{knight:'host',mage:'host'}, party:['knight','mage'], specs:{knight:'templar',mage:'elemental'}, formation:['knight','mage'], mode:'solo'})")
    for k in range(200):
      if await pg.evaluate("S.phase==='hero' && !busy()"): break
      await pg.evaluate(STEP); await pg.wait_for_timeout(60)
    print('Gegner:', await pg.evaluate("S.enemies.filter(e=>!e.dead).length"), 'Phase', await pg.evaluate("S.phase"))
    print(await pg.evaluate(JS, 'shot' if SHOT else ''))
    if SHOT:
      await pg.evaluate("S.selected=null; for(const u of heroList()) if(u.id==='knight' && typeof setActive==='function') setActive(u)")
      await pg.wait_for_timeout(700); await pg.screenshot(path=SHOT)
    print('errs', errs[:4]); await b.close()
asyncio.run(main())
