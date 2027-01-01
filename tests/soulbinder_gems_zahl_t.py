"""Steht jeder durch Edelsteine geaenderte Wert (Schaden, Block, Heilung, Karten) auch als Zahl auf der Soulbinder-Karte? N=4 I=0..3: Zahlenpruefung in Teilen; ohne N: spaet wirkende Foil-/Gilding-Faelle einzeln.
  GAME=/tmp/x/g.html N=4 I=0 python3 tests/soulbinder_gems_zahl_t.py"""
import asyncio,os,sys
sys.path.insert(0,'/home/claude/dev/tests/chain')
from cwlib import *
from cwj import HELP
SRC=open('/home/claude/dev/tests/soulbinder_gems_t.py',encoding='utf-8').read(); JS0=SRC.split('JS0 = r"""')[1].split('"""')[0].replace('ONLY','.')
A=r"""async()=>{const out={n:0,bad:{}};const h=S.heroes.soulbinder;
for(const k of SBQ.keys.filter((q,i)=>i%TEILE===TEIL)){ h.spec=SBQ.spec(k); for(const v of [0,1,2,3]){ const b=SBQ.mk(k,v); h.hand=[b]; const s0=stats(b);
 for(const ty of ['damage','protection','healing','bloodpactgem','openergem','knowledge','energy','gamblegem','bolstergem','malicegem','equilibriumgem','holygem']) for(const t of [3,6]){ const g={type:ty,tier:t,id:7}; let r; try{r=canSocket(b,g);}catch(e){r='x';} if(r) continue; const c=SBQ.mk(k,v); c.gems=[g]; h.hand=[c]; const s=stats(c), x=SBQ.plain(cardDesc(c)); out.n++;
  for(const [q,l] of [['dmg','damage'],['block','Block'],['heal','HP'],['draw','card']]) if(typeof s[q]==='number'&&s[q]>0&&s[q]!==s0[q]){ const N=[...x.matchAll(/(\d+)(?:–(\d+))?/g)].some(m=>+m[1]<=s[q]&&s[q]<=+(m[2]||m[1])&&!/^%/.test(x.slice(m.index+m[0].length))); if(!N){ const key=k+'|'+q+'|'+ty; (out.bad[key]=out.bad[key]||[]).push([v,t,s0[q],s[q],x.slice(0,170)]); } } } } } return out;}"""
B=r"""async()=>{const W=async(f,n=800)=>{for(let i=0;i<n;i++){if(f())return true;await sleep(10);}return false;},out=[];FASTFWD=true;PREVIEW=false;const h=S.heroes.soulbinder;
const prep=async(k,g,sp)=>{h.spec=sp;T.clean();await W(()=>!busy());for(const u of heroList()){u.hand=[];u.discard=[];u.rbPrime=null;}S.rbImp={};for(const q of ['rbLivV','sfUndF','sfRtB','sfUndG'])delete h[q];for(const q of ['rbLiving','sfUndying','sfRoutine'])delete h.status[q];const c=SBQ.mk(k,0);if(g)c.gems=[g];h.hand=[c];h.energy=10;return c;};
const go=async(c,pick)=>{await dispatch({t:'play',h:'soulbinder',card:c.id,...(pick?{pick}:{})});await W(()=>!busy());await sleep(150);};
const F=[null,{type:'foilgem',tier:4,id:7}];
for(const g of F){ const n=g?'Foil':'normal'; let c;
 c=await prep('rb_livingscript',g,'runebinder');await go(c);out.push(['livingscript',n,h.status.rbLiving,h.rbLivV]);
 c=await prep('sf_forgeroutine',g,'soulforger');await go(c);out.push(['forgeroutine',n,h.status.sfRoutine,h.sfRtB]);
 c=await prep('rb_retrace',g,'runebinder');{const o=T.put('knight','sb_soullash');rbGive(o,'edge',{v:3,ch:3,by:h.id,manual:true});S.rbImp[o.id].amp.ch=1;await go(c);out.push(['retrace',n,S.rbImp[o.id].amp.ch]);}
 c=await prep('rb_mirrorglyph',g,'runebinder');{const o=T.put('knight','sb_soullash'),z=T.put('mage','sb_soullash');rbGive(o,'edge',{v:3,ch:3,by:h.id,manual:true});S.rbImp[o.id].amp.ch=1;await go(c,[o.id,z.id]);out.push(['mirrorglyph',n,S.rbImp[z.id]&&S.rbImp[z.id].amp.ch]);}
 c=await prep('rb_gatheredglyphs',g,'runebinder');{const k=S.heroes.knight,o=T.put('knight','sb_soullash'),z=T.put('knight','sb_soullash');k.hand=k.hand.filter(y=>y!==o);k.discard=[o];rbGive(o,'edge',{v:3,ch:3,by:h.id,manual:true});await go(c);out.push(['gatheredglyphs',n,'Ritter-Handkarte',!!(S.rbImp[z.id]&&S.rbImp[z.id].amp)]);}
 c=await prep('cw_perfectunion',g,'chainweaver');{const o=T.put('knight','sb_soullash'),z=T.put('mage','sb_soullash');await dispatch({t:'play',h:'soulbinder',card:c.id,cwp:[o.id,z.id],pick:[o.id,z.id]});await W(()=>!busy());out.push(['perfectunion',n,Object.values(S.sb.edges).slice(-1).map(e=>e.pct)]);}
}
for(const g of [null,F[1],{type:'gildgem',tier:4,id:7},{type:'gildgem',tier:6,id:7}]){ const c=await prep('sf_undyingforge',g,'soulforger');await go(c);const sp=sfPrepare,L=[];sfPrepare=function(t,p){if(p&&p.gift)L.push(JSON.stringify(p));return sp.apply(this,arguments);};try{sfPassivePost(h,S.heroes.knight,{inDanger:false});}catch(e){L.push(String(e));}finally{sfPrepare=sp;}out.push(['undyingforge',g&&g.type+g.tier,L]);}
return out;}"""
async def main():
    async with async_playwright() as p:
        b,pg,errs=await boot(p); await pg.evaluate(JS0); await pg.evaluate(HELP)
        for J in ((A.replace('TEILE',os.environ['N']).replace('TEIL',os.environ['I']),) if os.environ.get('N') else (B,)):
            try: r=await asyncio.wait_for(pg.evaluate(J),90)
            except Exception as e: print('ABBRUCH',repr(e)[:600]); continue
            if os.environ.get('N'):
                print(r['n'],'Faelle,',len(r['bad']),'Gruppen')
                for k,v in list(r['bad'].items())[:40]: print(k,len(v),v[0])
            else:
                for x in r: print(x)
        print(errs[:4]); await b.close()
asyncio.run(main())
