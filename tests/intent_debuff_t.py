"""Gegner-Absicht: jeder Debuff zeigt sein eigenes Symbol, nie das allgemeine. 1) jede Debuff-Art und Kombinationen, 2) jede Absicht aller Gegner im Spiel (Bewegungslisten), 3) Bild SHOT=pfad."""
import asyncio, sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'chain'))
from cwlib import *
async def main():
    async with async_playwright() as p:
        b, pg, errs = await boot(p, ('knight', 'mage', 'ranger'), 21); await pg.evaluate("document.querySelectorAll('.overlay.show,#tutAsk').forEach(e=>e.classList.remove('show'))")
        r = await pg.evaluate(r"""() => {
          const out = [], G = in2Svg('debuff', 22), IC = {poison:'poisonIcon', burn:'burnIcon', weak:'weakIcon', brittle:'brittleIcon', vulnerable:'vulnIcon', hex:'hexIcon', rust:'citRustIcon'};
          const e = S.enemies[0], it0 = e.intent, ks = Object.keys(IC).filter(k => SVG[IC[k]]);
          const chk = (it, want) => { e.intent = {name:'Test', ...it}; const h = intentHTML(e).html; const n = (h.match(/class="ip deb/g) || []).length; const gen = h.includes(G) || h.includes(SVG.debuffIcon); const miss = want.filter(k => !h.includes(SVG[IC[k]])); return {gen, miss, n}; };
          for(const k of ks) for(const d of [0, 9]){ const c = chk({[k]:2, ...(d ? {dmg:d, atk:'front'} : {})}, [k]); out.push([!c.gen && !c.miss.length && c.n === 1, k + (d ? ' mit Angriff' : ' allein'), c]); }
          for(let i = 0; i < ks.length; i++) for(let j = i + 1; j < ks.length; j++){ const c = chk({dmg:5, atk:'aoe', [ks[i]]:1, [ks[j]]:1}, [ks[i], ks[j]]); out.push([!c.gen && !c.miss.length && c.n === 2, ks[i] + ' + ' + ks[j], c]); }
          e.intent = it0; return {ks, out}; }""")
        bad = [x for x in r['out'] if not x[0]]; print('Debuffs', r['ks'], len(r['out']), 'Faelle, Fehler:', bad)
        # echte Absichten: jeden Gegner bauen und seine Absicht vielfach wuerfeln
        q = await pg.evaluate(r"""() => { const G = in2Svg('debuff', 22), res = [], got = {}; let n = 0, deb = 0, no = 0; const keep = S.enemies.slice(), tpl = {};
          const add = o => { if(o && typeof o === 'object') for(const k in o) if(o[k] && o[k].hp && o[k].name) tpl[k] = o[k]; };
          for(const f of [() => BT, () => MINIONS, () => ENEMY_TYPES, () => BOSSES, () => ELITES, () => EVENT_FOES]) try { add(f()); } catch(x){}
          for(const b in BIOMES) for(const k in BIOMES[b]) add(BIOMES[b][k]);
          for(const k in tpl){ let e; try { e = makeEnemy(tpl[k], 1); S.enemies = [e, ...keep.slice(1)]; } catch(x){ no++; continue; } n++;
            for(let i = 0; i < 30; i++){ S.round = 1 + i % 6; try { rollIntent(e); const h = intentHTML(e).html; const d = (h.match(/class="ip[^"]*deb/g) || []).length; if(d) deb++; if(h.includes(G)) res.push(k + ' ' + JSON.stringify(e.intent).slice(0, 140));
              for(const s of ['poison', 'burn', 'weak', 'brittle', 'vulnerable', 'hex', 'rust']) if(e.intent && e.intent[s]) got[s] = (got[s] || 0) + 1; } catch(x){} } }
          S.enemies = keep; return {gegner:n, nichtGebaut:no, absichtenMitDebuff:deb, arten:got, res:[...new Set(res)].slice(0, 20)}; }""")
        print('Gegner', q); errs = [x for x in errs if 'Failed to load resource' not in x]
        if os.environ.get('SHOT'):
            await pg.evaluate("""()=>{const I=[{name:'A',dmg:12,atk:'front',burn:2},{name:'B',dmg:5,atk:'aoe',poison:3,weak:1},{name:'C',vulnerable:1,brittle:1,hex:1}];S.enemies.forEach((e,i)=>{e.intent=I[i%3];updateUnit(e)});refreshUI()}""")
            await pg.wait_for_timeout(500)
            for t in ('No thanks', 'Got it', 'Got it', 'Got it', 'Got it', 'Got it'):
                try: await pg.get_by_text(t, exact=True).first.click(timeout=2000); await pg.wait_for_timeout(500)
                except Exception: pass
            await pg.screenshot(path=os.environ['SHOT'])
        print('Seitenfehler', errs); await b.close(); sys.exit(1 if bad or q['res'] or errs else 0)
asyncio.run(main())
