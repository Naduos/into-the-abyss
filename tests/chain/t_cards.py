"""Alle 44 Chainweaver-Karten in N/U/F/FU im echten Kampf, mit und ohne Resonating; Text, Werte, Fehler. Ausgabe /tmp/chainweaver/cards_play.json"""
import asyncio, json, sys
from cwlib import *
from cwj import HELP
KEYS = [e['key'] for e in json.load(open('/tmp/chainweaver/kern.json')) if e['group'] not in ('passive', 'action', 'basic', 'gift')]
JS = """async (keys) => {
  const out = {}; const sb = S.heroes.soulbinder;
  const VAR = [['N', {}], ['U', {upgraded:true}], ['F', {foil:true}], ['FU', {foil:true, upgraded:true}]];
  for(const k of keys){ out[k] = {}; const d = CARDS[k];
    for(const [l, v] of VAR) for(const rs of [0, 1]){
      const errs = []; const oe = console.error; console.error = (...a) => { errs.push(a.join(' ').slice(0, 200)); };
      try {
        T.clean(); for(const h of heroList()){ h.hp = Math.max(8, Math.floor(h.maxHp / 2)); } for(const e of S.enemies){ e.hp = e.maxHp; e.block = 0; }
        for(const h of heroList()){ h.hand.length = 0; }
        const c = {...newCard(k), ...v}; c.gems = []; sb.hand.push(c);
        const p1 = T.put('knight', 'sb_soullash'), p2 = T.put('mage', 'sb_soullash'), p3 = T.put('ranger', 'sb_spiritveil');
        const e1 = T.edge(c, p1); if(rs){ const e2 = T.edge(p2, c); e2.state = 'primed'; e2.res = [c.id]; }
        T.edge(p3, p2);
        S.active = 'soulbinder';
        const txt = (() => { try { return cardDesc(c); } catch(e){ return 'ERR ' + e; } })();
        const st = stats(c); const hp0 = S.enemies.map(e => e.hp), hh = heroList().map(h => h.hp), bl = heroList().map(h => h.block), es = cwEssence(sb), hand0 = sb.hand.length;
        let pick = null; const mode = d.cwPick;
        if(mode){ const el = cwPickEligible(mode, sb, c); pick = mode === 'union' ? [p1.id, p3.id] : (el[0] ? [el[0].c.id] : null); }
        const tgt = d.allyTarget ? 'knight' : (d.selfOnly ? undefined : (S.enemies[0].id));
        let played = false;
        if(!(mode && !pick)){ await T.play('soulbinder', c, tgt, pick ? {cwp:pick} : {}); played = true; }
        out[k][l + rs] = {txt:txt.replace(/<[^>]+>/g, ''), cost:st.cost, dmg:st.dmg, block:st.block, heal:st.heal, played, ess:cwEssence(sb) - es + 0, loc:T.loc(c), edges:T.edges().join(' '),
          dE:hp0.map((x, i) => x - S.enemies[i].hp).join(','), dH:heroList().map((h, i) => h.hp - hh[i]).join(','), dB:heroList().map((h, i) => h.block - bl[i]).join(','), errs};
      } catch(e){ out[k][l + rs] = {err:String(e), errs}; }
      console.error = oe; }
  }
  return out; }"""
async def main():
    async with async_playwright() as p:
        b, pg, errs = await boot(p); await pg.evaluate(HELP)
        R = await pg.evaluate(JS, KEYS)
        json.dump(R, open('/tmp/chainweaver/cards_play.json', 'w'), indent=1)
        bad = []
        for k in R:
            texts = {}
            for l, r in R[k].items():
                if r.get('err') or r.get('errs'): bad.append((k, l, r.get('err') or r.get('errs')))
                t = r.get('txt', '')
                if re.search(r'undefined|NaN|\{|·| \· ', t) if (re := __import__('re')) else 0: bad.append((k, l, 'Text: ' + t))
                if l.endswith('0'): texts[l[:-1]] = t
            if len(set(texts.values())) < 4: bad.append((k, 'Varianten', 'Texte nicht alle verschieden: ' + str({a: b[:40] for a, b in texts.items()})))
        print('cards', len(R), 'Fehler', len(bad)); [print(x) for x in bad[:40]]; print('pageerrors', errs[:5]); await b.close()
asyncio.run(main())
