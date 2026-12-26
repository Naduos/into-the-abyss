# koop4.py <html> [<html2> ...] : 4er-Koop auf Windows-Edge. Drei Mitspieler (nachgestellt, echtes Lobby- und Aktionsprotokoll) spielen laufend Karten, ich fahre dabei ueber die Hand und spiele selbst.
# ROLLE=host|gast|beide, RUNDEN=2 (abwechselnd je Datei), TRACE=1 (eine Datei, schreibt /tmp/ruckler_sp.json fuer spana.py), BIOM=forest, SEK=14
import sys,json,os,time; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from edge import *
FS=sys.argv[1:]; PORT=int(os.environ.get('PORT','8812')); TR=os.environ.get('TRACE'); RO=os.environ.get('ROLLE','beide'); RU=int(os.environ.get('RUNDEN','2')); SEK=int(os.environ.get('SEK','14'))
JS="""(async()=>{ const W=m=>new Promise(r=>setTimeout(r,m)), out={}, ROLLE='@ROLLE', PARTY=['singer','eldritch','knight','mage'], SPEC={singer:'melody',eldritch:'dreamweaver',knight:'templar',mage:'elemental'}, ICH='knight', H={}, rein=(t,peer,d)=>(H[t]||[]).slice().forEach(f=>{ try{ f({topic:t,peer,data:JSON.parse(JSON.stringify(d)),isMe:false,sameTab:false}); }catch(e){ out.nerr=String(e.stack||e).slice(0,300); } });
 let raus=()=>{}; const lat=f=>setTimeout(f,25); window.claude={use:async()=>({join:async name=>({name, emit:async(t,d)=>{ const s=JSON.stringify(d); lat(()=>raus(t,JSON.parse(s))); }, on:(t,f)=>{ (H[t]=H[t]||[]).push(f); return ()=>{ H[t]=H[t].filter(x=>x!==f); }; }, onPeers:()=>()=>{}, peers:()=>[], connected:()=>true, leave:async()=>{}})})};
 try{ await W(2500); try{ if(!NET.room) NET.room=await window.claude.use('room'); }catch(e){ out.room=String(e); } const MATES=PARTY.filter(p=>p!==ICH); let schick;
 if(ROLLE==='host'){ await hostGame(); await W(300); MATES.forEach((m,i)=>rein('hello','p'+i,{me:'m'+i,name:'Mate'+i,build:netBuild(),label:netLabel()})); await W(300); const sl=MATES.map((m,i)=>NET.guests['p'+i]&&NET.guests['p'+i].slot); out.sl=sl.join(); const roles={[ICH]:'host'}; MATES.forEach((m,i)=>roles[m]=sl[i]); S.mode='host'; hostCommit({t:'start',seed:7,roles,party:PARTY,specs:SPEC,mode:'coop',tokens:lobbyData().tokens,formation:PARTY}); schick=(m,a)=>rein('req','p'+MATES.indexOf(m),{a}); }
 else { let seq=0; const act=a=>rein('act','h',{seq:++seq,a}); const roles={[ICH]:'g1'}; MATES.forEach((m,i)=>roles[m]=['host','g2','g3'][i]); raus=(t,d)=>{ if(t==='req') act(d.a); }; const tok={[NET.me]:'g1',b:'g2',c:'g3'}; const jn=joinGame('ABCD'); await W(300); rein('lobby','h',{assign:{},specs:{},slots:null,tokens:tok,ready:{},names:{host:'Mate0',g1:'Ich',g2:'Mate1',g3:'Mate2'},running:false,players:['host','g1','g2','g3'],build:netBuild(),label:netLabel()}); await W(300); act({t:'start',seed:7,roles,party:PARTY,specs:SPEC,mode:'coop',tokens:tok,formation:PARTY}); schick=(m,a)=>act(a); }
 await W(1500); S.biome='@BIOM'; S.room=2; document.getElementById('biomeIntro')?.classList.remove('show'); startFight('normal'); await W(6000); try{OPT.tips=0}catch(e){} document.querySelectorAll('button').forEach(x=>{ if(/^got it$|no thanks/i.test(x.innerText.trim())&&x.offsetParent) x.click(); }); out.modus=S.mode+'/'+S.phase+'/'+heroList().map(h=>h.id+':'+S.roles[h.id]).join(); out.fenster=innerWidth+'x'+innerHeight;
 S.enemies.forEach(e=>{ e.hp=e.maxHp=9999; }); const ziel=()=>{ const e=S.enemies.find(e=>!e.dead); return e&&e.id; }; let gesp=0, ueber=0, dauer=[], t0;
 const karte=h=>{ h.hp=h.maxHp; h.energy=10; h.cheer=10; const A=h.hand.filter(c=>{ const D=CARDS[c.key]; return D&&!D.unplayable&&c.t!=='curse'; }); return A[(gesp+h.id.length)%Math.max(1,A.length)]; };
 const spiele=id=>{ const h=S.heroes[id]; if(h.dead||h.turnDone||S.phase!=='hero') return; if(h.hand.length<4) drawCards(h,3); const c=karte(h); if(!c) return; const D=CARDS[c.key], a={t:'play',h:id,card:c.id,target:D.type==='attack'?ziel():id}; gesp++; if(id===ICH) dispatch(a); else schick(id,a); };
 let akt=null; const hov=k=>{ const E=[...document.querySelectorAll('#hand .card')].filter(e=>e._card&&!e.classList.contains('playing')); if(akt){ akt.classList.remove('keephov'); akt.dispatchEvent(new MouseEvent('mouseleave')); } const el=E[k%Math.max(1,E.length)]; if(!el) return; const r=el.getBoundingClientRect(), o={bubbles:true,clientX:r.x+r.width/2,clientY:r.y+r.height/2,relatedTarget:akt}; akt=el; ueber++; const q=performance.now(); el.classList.add('keephov'); el.dispatchEvent(new PointerEvent('pointermove',o)); el.dispatchEvent(new MouseEvent('mousemove',o)); el.dispatchEvent(new MouseEvent('mouseover',o)); el.dispatchEvent(new MouseEvent('mouseenter',{...o,bubbles:false})); el.dispatchEvent(new PointerEvent('pointerover',o)); dauer.push(performance.now()-q); };
 const lauf=async(ms,F,wie)=>{ let on=true, L=t0=performance.now(); const f=t=>{ F&&F.push(t-L); L=t; if(on) requestAnimationFrame(f); }; requestAnimationFrame(f); let i=0; while(performance.now()-t0<ms){ i++; if(wie.h) hov(i>>1); if(wie.m&&i%4===0&&qLang()<3) spiele(MATES[(i/4)%3]); if(wie.i&&i%14===7) spiele(ICH); await W(110); } on=false; if(F) F.shift(); };
 const qLang=()=>{ try{ return Q.length; }catch(e){ return 0; } };
 await lauf(4000,null,{h:1,m:1,i:1}); performance.mark('MESS_A'); const R={}, T={hover:{h:1},hoverMates:{h:1,m:1},alles:{h:1,m:1,i:1}}; for(const [n,w] of Object.entries(T)){ const F=[]; gesp=ueber=0; dauer=[]; await lauf(n==='alles'?@SEK*500:@SEK*250,F,w); const G=F.slice().sort((a,b)=>a-b), se=F.reduce((a,b)=>a+b,0)/1000, q=p=>+G[Math.floor(G.length*p)].toFixed(1); R[n]={bilder:Math.round(F.length/se),p95:q(.95),p99:q(.99),max:q(.9999),ue14:+(F.filter(x=>x>14).length/se).toFixed(1),ue20:+(F.filter(x=>x>20).length/se).toFixed(1),ue30:+(F.filter(x=>x>30).length/se).toFixed(1),karten:gesp,hovms:+(dauer.reduce((a,b)=>a+b,0)/Math.max(1,dauer.length)).toFixed(2)}; } performance.mark('MESS_Z'); out.R=R;
 }catch(e){ out.err=String(e.stack||e); } await fetch('/fertig',{method:'POST',body:JSON.stringify(out)}); })();"""
def lauf(f,rolle):
    js=JS.replace('@ROLLE',rolle).replace('@BIOM',os.environ.get('BIOM','forest')).replace('@SEK',str(SEK)); R,ev,sv=server(f,js,PORT); arg=''
    if TR: arg="'--trace-startup=devtools.timeline,blink.user_timing,disabled-by-default-devtools.timeline,disabled-by-default-v8.cpu_profiler','--trace-startup-duration=%d','--trace-startup-format=json','--trace-startup-record-mode=record-as-much-as-possible',('--trace-startup-file='+$d+'\\t.json'),"%(24+SEK)
    pid,d=start(PORT,arg)
    try:
        ev.wait(45+SEK)
        if TR:
            w='/mnt/'+d[0].lower()+d[2:].replace('\\','/')+'/t.json'; alt=-1; t=time.time()
            while time.time()-t<70:
                n=os.path.getsize(w) if os.path.exists(w) else -1
                if n>0 and n==alt: break
                alt=n; time.sleep(1.5)
            E=json.loads(open(w,encoding='utf8').read()); json.dump(E['traceEvents'] if isinstance(E,dict) else E,open('/tmp/ruckler_sp.json','w'))
    finally: ende(pid,d); sv.shutdown(); sv.server_close()
    return R
for r in range(1 if TR else RU):
    for rolle in (['host','gast'] if RO=='beide' else [RO]):
        for f in FS:
            R=lauf(f,rolle); print('==',rolle,os.path.basename(f),{k:v for k,v in R.items() if k!='R'} if r==0 or 'err' in R else '',flush=True)
            for k,v in (R.get('R') or {}).items(): print(f'   {k:11s}',json.dumps(v),flush=True)
