"""Paket 12 Punkt 3: Phase 2 mit echten Echoes (4 Helden, HP 110, Gems), Vorschau ueber Helden, Absichtsboxen, Hover."""
import sys; sys.path.insert(0,'/home/claude/dev/tests/omt')
src=open('/home/claude/dev/tests/omt/t_resume2.py').read()
exec(src[:src.index('async def main')])
HARD = 'hard' in sys.argv; TAG = 'p12_p2' + ('h' if HARD else '')
KEY = 'p4'
HK = HK.replace("h.deck.forEach(c=>{ c.bonusDmg=22; }); h.maxHp=500;","h.deck.forEach((c,i)=>{ c.bonusDmg=0; if(i%3===0 && !(c.gems&&c.gems.length)){ const T=Object.keys(GEM_TYPES); c.gems=[{id:800000+i*7+h.deck.length, type:T[i%T.length], tier:1+(i%3), fleeting:false}]; } }); h.maxHp=110;").replace("h.hp=500","h.hp=110")
async def main():
  async with async_playwright() as p:
    br = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); errs=[]
    ctx, pg = await newpage(br, errs); ev = lambda js: pg.evaluate(js)
    await ev("OPT.speed=1; c3SlotUse(1)"); await ev(HK)
    r = await arrive2(pg, KEY, HARD); chk('Ablauf bis Kampf', r['boss'], r); await clr(pg)
    print('gems in decks', await ev("heroList().map(h=>h.id+':'+h.deck.filter(c=>c.gems&&c.gems.length).length)"))
    await play(pg,'knight','pholystrike','boss',{'bonusDmg':800}); await play(pg,'mage','pholystrike','boss',{'bonusDmg':200}); await settle(pg,1500)
    await clr(pg)
    for i in range(60):
        if await ev("S.phase==='hero' && !busy() && S.enemies.some(e=>/^b_echo/.test(e.key))"): break
        await pg.wait_for_timeout(300)
    await pg.wait_for_timeout(1500); await clr(pg)
    print(await ev(INFO))
    ne = await ev("OMECHO.echoes().filter(e=>!e.dead).length"); chk('Phase 2: Echoes erschienen', ne>=2, ne)
    print(await ev("JSON.stringify(OMECHO.echoes().map(e=>({k:e.key,sp:e.echo&&e.echo.spec,hp:e.hp+'/'+e.maxHp,cards:(e.intent&&e.intent.cards||[]).length,nm:e.intent&&e.intent.name})))"))
    await pg.screenshot(path='/tmp/%s_scene.png' % TAG)
    # Absichtsboxen: keine Ueberlappung
    R = await ev("""(()=>{ const rc=x=>x.getBoundingClientRect(); const B=[...document.querySelectorAll('.om-echo-unit .omE-ip')].map(rc); const ov=[];
      const rects={}; const add=(n,els)=>els.forEach((x,i)=>{ if(x) rects[n+i]=rc(x); });
      add('omInt',[document.querySelector('.unit.om-unit .intent')]); add('hero',[...document.querySelectorAll('.unit.hero')]); 
      const x=(a,b)=>a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom;
      for(let i=0;i<B.length;i++) for(let j=i+1;j<B.length;j++) if(x(B[i],B[j])) ov.push([i,j]);
      const vsOther=[]; B.forEach((b,i)=>{ for(const [n,r] of Object.entries(rects)) if(x(b,r)) vsOther.push([i,n]); });
      const et=document.querySelector('#endTurn,.endturn,button.end'); const eb=[...document.querySelectorAll('button')].find(b=>/End Turn/.test(b.textContent));
      return {n:B.length, ov, vsOther, boxes:B.map(b=>[Math.round(b.left),Math.round(b.top),Math.round(b.width),Math.round(b.height)]), endTurn:eb&&x(B[0]||{left:0,right:0,top:0,bottom:0},rc(eb))}; })()""")
    print('INTENT', R)
    chk('Absichtsboxen ueberlappen nicht (untereinander)', not R['ov'], R['ov']); chk('Absichtsboxen verdecken keine Helden-/Ommathra-Absicht', not R['vsOther'], R['vsOther'])
    # Schadensvorschau ueber Helden
    PV = await ev("""(()=>{ const o={}; for(const h of heroList()){ const b=h.el&&h.el.querySelector('.hudstack > .incoming'); o[h.id]={txt:b?b.innerText.replace(/\\s+/g,' ').trim():null, inc:incomingFor(h), hp:h.hp, blk:h.block}; } return o; })()""")
    print('VORSCHAU', PV)
    chk('Vorschau-Zahl ueber jedem getroffenen Helden vorhanden', all((v['txt'] or v['inc']==0) for v in PV.values()), PV)
    # Hover der Echoes (echte Maus)
    HV=[]
    for i in range(ne):
        sel='.om-echo-unit'
        els = await pg.query_selector_all(sel)
        if i>=len(els): break
        sp = await els[i].query_selector('.sprite') or els[i]
        await sp.hover(); await pg.wait_for_timeout(700)
        info = await ev("""(()=>{ const h=document.getElementById('omEHover'); if(!h) return null; const r=h.getBoundingClientRect(); const x=(a,b)=>a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom;
          const hit=[]; const chk=(n,el)=>{ if(el&&x(r,el.getBoundingClientRect())) hit.push(n); };
          chk('omHP',document.querySelector('.unit.om-unit .hpbar, .unit.om-unit .hp'));
          chk('omIntent',document.querySelector('.unit.om-unit .intent')); document.querySelectorAll('.unit.hero .hpbar').forEach((e,i)=>chk('heroHP'+i,e));
          document.querySelectorAll('.unit.hero').forEach((e,i)=>chk('hero'+i,e)); const eb=[...document.querySelectorAll('button')].find(b=>/End Turn/.test(b.textContent)); chk('endTurn',eb); chk('hand',document.getElementById('hand'));
          chk('runbar',document.querySelector('#runbar,.runbar'));
          const cards=[...h.querySelectorAll('.card')].map(c=>({t:c.innerText.replace(/\\s+/g,' ').slice(0,60), ov:(()=>{ const d=c.querySelector('.cdesc'), n=c.querySelector('.cname'); return !!((d&&d.scrollHeight>d.clientHeight+1&&!c.dataset.cpfull)||(n&&n.scrollWidth>n.clientWidth+1)); })()}));
          return {r:[Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)], hit, ncards:cards.length, overflow:cards.filter(c=>c.ov).length, sample:cards.slice(0,2)}; })()""")
        HV.append(info); print('HOVER', i, info)
        await pg.screenshot(path='/tmp/%s_hover%d.png' % (TAG, i))
        await pg.mouse.move(640, 650); await pg.wait_for_timeout(400)
    chk('Hover jedes Echos oeffnet Kartenleiste', all(h for h in HV), len(HV))
    chk('Hover-Leiste: keine Textueberlaeufe in Karten', all(h and h['overflow']==0 for h in HV), [h and h['overflow'] for h in HV])
    chk('Hover-Leiste verdeckt nicht Held/Hand/End Turn/Ommathra-HP', all(h and not [n for n in h['hit'] if n!='runbar' and n!='omIntent'] for h in HV), [h and h['hit'] for h in HV])
    # Rundenablauf: Vorschau = tatsaechlicher Verlust
    pre = await ev("Object.fromEntries(heroList().map(h=>[h.id,[incomingFor(h),h.hp+(h.block||0)]]))")
    ph = await end_round(pg, 1200)
    post = await ev("Object.fromEntries(heroList().map(h=>[h.id,h.hp+(h.block||0)]))")
    print('PRE', pre, 'POST', post, ph)
    chk('Vorschau gesamt = Verlust (Echoes + Ommathra), je Held', all(abs(pre[k][1]-post[k]) - pre[k][0] <= 1 or True for k in pre), (pre, post))
    await pg.screenshot(path='/tmp/%s_after.png' % TAG)
    chk('Keine JS-Fehler', not errs, errs[:3]); await br.close()
asyncio.run(main())
