import asyncio, json
from playwright.async_api import async_playwright
JS = r"""(()=>{
const ATK={normal:'Angriff',front:'Front Attack',back:'Back Attack',aoe:'Area Attack',splash:'Splash Attack',pierce:'Piercing Attack',exec:'Royal Execution'};
const fmt = m => { const p=[];
  if(m.dmg) p.push(`${ATK[m.atk||'normal']||'Angriff'} ${m.dmg}${m.hits>1?'×'+m.hits:''}`);
  const k={block:'Block',taunt:'Taunt',bulwark:'Bulwark %',healLow:'heilt schwächsten Verbündeten',healAllies:'heilt alle Verbündeten',healSelf:'heilt sich',cleanse:'Cleanse (neuester Debuff, ganz)',cleanseHalf:'Cleanse (Hälfte aller Debuffs)',cleanseOwn:'',
   summon:'beschwört',rallyStr:'Stärke für alle Verbündeten',strength:'Stärke',poison:'Poison',rust:'Rust',burn:'Burn',brittle:'Brittle',weak:'Weak',vulnerable:'Vulnerable',drain:'Drain (−Energie)',hex:'Hex-Karten',
   leech:'Lebensraub',protect:'Block für schwächsten Verbündeten',blockAllies:'Block für alle Verbündeten',armorUp:'Rüstung +',thornsUp:'Thorns +',burrow:'gräbt sich ein (Intangible)',vanish:'verschwindet (Intangible)',aegis:'Aegis',needsAegis:'nur solange Aegis hält'};
  if(m.exec) p.push('trifft jeden Condemned-Helden einmal pro Stapel (danach Condemned 0; sonst: Block + Stärke 1)');
  if(m.cata) p.push('+3 Schaden pro Condemned-Stapel im Team');
  if(m.layers) p.push(`Aegis-Schichten ${m.layers} (je ${m.aegis} Punkte, ein Treffer bricht höchstens eine Schicht)`);
  if(m.charge) p.push('lädt (stellt 1 gebrochene Schicht her), Strahl feuert im nächsten Zug');
  if(m.perLayer) p.push(`+${m.perLayer} Schaden pro stehender Schicht`);
  if(m.rad) p.push(m.rad==='rollers'?'Radiance +1 pro Sun-Roller':`Radiance +${m.rad}`);
  if(m.sun) p.push('Burn nur auf Helden, die HP verlieren (Shade)');
  if(m.night) p.push('Night: Radiance 0, Sunless (+30 % Schaden)');
  if(m.corona) p.push(`Corona ${m.corona} (Devour the Sun in ${m.corona} Zügen)`);
  if(m.st!==undefined) p.push('Sonnenuhr: '+['Dawn','Zenith','Dusk','Night','Eclipse'][m.st]);
  for(const [x,l] of Object.entries(k)) if(m[x]!==undefined && m[x]!==false && m[x]!==0){
    const v=m[x]; if(x==='summon') p.push(`${l} ${(MINIONS[v]||{name:v}).name}`);
    else if(x==='cleanse') p.push(v>1?`Cleanse (${v} neueste Debuffs, ganz)`:l);
    else if(x==='cleanseOwn') p.push('sich selbst');
    else if(['taunt','cleanseHalf','leech','burrow','vanish','needsAegis','exec','cata','layers','charge','perLayer','rad','sun','night','corona','st','dawn','vaBase'].includes(x)) p.push(l);
    else if(x==='bulwark') p.push(`Bulwark ${v}%`);
    else p.push(`${l} ${v}`.replace('+ ','+'));
  }
  if(!m.dmg && m.atk==='aoe' && p.length) p.push('auf ALLE Helden'); const extra=[]; if((m.healLow||m.healAllies) && (m.up||[])[1] && m.up[1].cleanse) extra.push('ab Biom 3 zusätzlich Cleanse'); if(m.if==='hurt') extra.push('wenn jemand verletzt ist'); if(m.if==='noTaunt') extra.push('nur vorne'); if(m.if==='debuffed') extra.push('wenn ein Verbündeter Debuffs hat'); if(m.if==='canSummon') extra.push('wenn Platz'); if(m.cd) extra.push(`Abklingzeit ${m.cd}`); if(m.minTier) extra.push(`ab Biom ${m.minTier+1}`);
  return `**${m.name}** – ${p.join(', ')||'–'}${extra.length?` *(${extra.join(', ')})*`:''}`; };
const roleName = c => (ENEMY_CLASSES[c]||{name:c}).name;
const pas = P => P ? Object.entries(P).map(([k,v])=>({thorns:`Thorns ${v}`,armor:`Rüstung ${v}`,regrow:'wächst nach',phase:'Phase (jede 2. Runde Intangible)',lifesteal:'Lebensraub',summoner:'Diener fliehen bei Tod',bond:'Wut, wenn der Partner fällt',interrupt:'unterbricht euren Zug, führt dann seinen Intent aus und verwandelt sich danach',split:'teilt sich',growthRing:`Growth Rings ${v}`,stonePlates:`Stone Plates ${v}`,boneWard:'Bone Ward',entwined:'Entwined',undying:'Undying',shieldWall:'Shield Wall',bristling:'Bristling',shimmer:'Shimmer (Intangible, solange Mirages stehen)'}[k]||k)).join(', ') : '';
const collect = (ai, base) => { const seen=new Map(); const forms=['wolf','bear','serpent','hawk'];
  const saveE=S.enemies; const fake=()=>({dead:false,hp:10,maxHp:100,minion:true,key:'imp',status:{},passive:{}});
  for(const scen of [[],[fake(),fake()]]){ S.enemies=scen;
  for(const phase of [1,2,3]) for(const form of forms) for(let turn=1; turn<=12; turn++){
    const e={...base, turn, phase, form, hp:50, maxHp:100, status:{}, passive:{}, mult:1, minion:false, key:base.key||'x'};
    try{ const m=ai(e); if(m && !seen.has(m.name)) seen.set(m.name,{m,phase,form}); }catch(err){}
  }}
  S.enemies=saveE; return [...seen.values()]; };
/* Citadel-Gimmicks (Text aus dem Code; Elites/Boss ohne EL_NOTES-Eintrag) */
const CITN={
 marionettist:'Strings: Debuff aus Faeden. Beim Curtain Call schlaegt der Marionettist einen Helden mit Strings gegen einen Verbuendeten (6 Schaden je String), ohne eigenen Schaden. Puppet Master: bei 2/3 und 1/3 HP verliert jeder Held 1 String. Tangle mit Taunt: jeder Tangle-Treffer trifft den Provokateur.',
 greatclock:'Hours: die Stunden laufen jede Runde um 1 ab; bei 0 trifft Midnight Toll alle Helden. Genug Einzelziel-Treffer in einer Runde drehen 1 Stunde zurueck (einmal pro Runde).',
 gearworktwins:'In Sync: Tick und Tock handeln nur gemeinsam; faellt einer aus (Frozen, Stun), setzt auch der andere aus, beide nehmen 15 % mehr Schaden.',
 gearheart:'Shield Dome: nimmt weniger Schaden, solange die Arme leben (90 % mal Armanteil). Ohne Arme: Phase 1 Steam Jet (7.2), solange ein Arm fehlt; Phase 2 Dome Pulse (AoE 5.4) jede 3. Runde, sonst Steam Jet, wenn weniger als 2 Arme leben; Phase 3 Spark Spray (AoE 5.4) und Flail (12.6) im Wechsel. Meltdown (AoE 21.6) als Ausnahme-Aktion.',
 conductor:'Timetable 3, 2, 1, 0: bei 0 Low Bridge in der Heldenrunde; jede gespielte Angriffskarte trifft den eigenen Helden (Basis 5, skaliert mit der Heldenzahl), ignoriert Block.'
};
const out=[]; const biomeName={forest:'Der Wütende Wald',night:'Die Ewige Nacht',mountain:'Die Zersplitterten Gipfel',desert:'Die Sengende Wüste',citadel:'Die Uhrwerk-Zitadelle'};
for(const [bk,B] of Object.entries(BIOMES)){
  out.push(`\n## ${biomeName[bk]} (${B.name})\n\n### Normale Gegner\n`);
  const order = B.normals.slice().sort((a,b)=>(ENEMY_CLASSES[BIOME_ENEMIES[a].cls].pos-ENEMY_CLASSES[BIOME_ENEMIES[b].cls].pos));
  for(const k of order){ const d=BIOME_ENEMIES[k];
    const acts = d.moves ? d.moves.map(fmt) : collect(d.ai,{}).map(x=>fmt(x.m));
    out.push(`- **${d.name}** · ${roleName(d.cls)} · ${d.hp[0]}–${d.hp[1]} HP${d.passive?` · ${pas(d.passive)}`:''}${d.ai?' · *wechselt der Reihe nach*':''}\n` + acts.map(a=>`  - ${a}`).join('\n'));
  }
  out.push(`\n### Diener (Minion)\n`);
  const mins = new Set([B.minion]); for(const k of B.normals){ (BIOME_ENEMIES[k].moves||[]).forEach(m=>m.summon&&mins.add(m.summon)); }
  for(const ek of B.elites){ const el=BIOME_ELITES[ek]; (el.parts||[el]).forEach(p=>collect(p.ai,{}).forEach(x=>x.m.summon&&mins.add(x.m.summon))); }
  for(const k of mins){ const d=BIOME_ENEMIES[k]; if(!d) continue; out.push(`- **${d.name}** · ${roleName(d.cls)} · ${d.hp[0]}–${d.hp[1]} HP\n`+d.moves.map(fmt).map(a=>`  - ${a}`).join('\n')); }
  out.push(`\n### Elites (eigenes Moveset, wechseln meist der Reihe nach)\n`);
  for(const ek of B.elites){ const el=BIOME_ELITES[ek];
    for(const p of (el.parts||[el])){ const acts=collect(p.ai,{}).map(x=>fmt(x.m));
      out.push(`- **${p.name}**${el.parts?` (${el.name})`:''} · ${p.hp} HP${p.passive?` · ${pas(p.passive)}`:''}\n`+acts.map(a=>`  - ${a}`).join('\n')); }
    if(window.EL_NOTES && EL_NOTES[ek]) out.push(`  - *Gimmick:* ${EL_NOTES[ek]}`);
    else if(CITN[ek]) out.push(`  - *Gimmick:* ${CITN[ek]}`); }
  const bk2=B.boss, bd=BIOME_BOSSES[bk2];
  out.push(`\n### Boss\n`);
  const bacts=collect(bd.ai,{});
  const lab = x => bk2==='morrgan' ? `Form ${({wolf:'Wolf',bear:'Bär',serpent:'Schlange',hawk:'Falke'})[x.form]}: ` : bd.phased ? `Phase ${x.phase}: ` : '';
  out.push(`- **${bd.name}** · ${bd.hp} HP${bd.passive?` · ${pas(bd.passive)}`:''}\n`+bacts.map(x=>`  - ${lab(x)}${fmt(x.m)}`).join('\n'));
if(CITN[bk2]) out.push(`  - *Gimmick:* ${CITN[bk2]}`);
}
out.push(`\n## Weitere Diener (Bosse/Elites)\n`);
for(const k of ['imp','bones','dwshield']){ const d=MINIONS[k]; out.push(`- **${d.name}** · ${roleName(d.ecls)} · ${d.hp[0]}–${d.hp[1]} HP\n`+d.moves.map(fmt).map(a=>`  - ${a}`).join('\n')); }
out.push(`\n## Sonder-Elite\n`);
out.push(`- **${SMITH.name}** · ${SMITH.hp} HP · ${pas(SMITH.passive)}\n`+collect(SMITH.ai,{}).map(x=>`  - ${fmt(x.m)}`).join('\n'));
out.push(`\n## Event-Gegner (Biom-Events)\n`);
const evEn = d => { const hp = Array.isArray(d.hp) ? `${d.hp[0]}–${d.hp[1]}` : d.hp; const acts = d.moves ? d.moves.map(fmt) : collect(d.ai,{}).map(x=>fmt(x.m)); return `- **${d.name}**${d.cls ? ' · '+roleName(d.cls) : ''} · ${hp} HP${d.passive && Object.keys(d.passive).length ? ' · '+pas(d.passive) : ''}\n`+acts.map(a=>`  - ${a}`).join('\n'); };
out.push('*The Snared Stag (Wilderer):*'); for(const k of ['poachbrute','poacharcher','poachknife','poachhex']) out.push(evEn(BIOME_ENEMIES[k]));
out.push('\n*The Spirit Hunt:*'); out.push(evEn(EV_SPIRIT_BEAR));
out.push('\n*The Dark Bargain (Elite):*'); out.push(evEn(EV_DEMON));
out.push('\n*The Crystal Golem – Smash it (Elite):*'); out.push(evEn(EV_CRYSTAL_GIANT));
out.push('\n*The Steam Tram (Elite, Citadel):*'); out.push(evEn(BE.conductor)); out.push(`  - *Gimmick:* ${CITN.conductor}`);
out.push('\n*Gimmicks der Event-Gegner (Rework 04.12.):*'); if(window.EF_NOTES) for(const [k,v] of Object.entries(EF_NOTES)) out.push(`- **${k}:** ${v}`);
//SKIP
if(0) out.push(`- **${SMITH.name}** · ${SMITH.hp} HP · ${pas(SMITH.passive)}\n`+collect(SMITH.ai,{}).map(x=>`  - ${fmt(x.m)}`).join('\n'));
return out.join('\n');
})()"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.route('**/unpkg.com/**', lambda r: r.abort())
        await pg.goto('file:///home/claude/src/game.html'); await pg.wait_for_timeout(1200)
        md = await pg.evaluate(JS)
        open('/home/claude/work/gegnerliste.md','w').write("# Into the Abyss – Alle Gegner und ihre Aktionen\n\nWerte im 1. Biom bei 1 Held, ohne Raum-Skalierung. Normale Gegner wählen gewichtet zufällig aus ihren Aktionen, Elites, Bosse und Dune Burrower wechseln der Reihe nach bzw. nach Phase/Form. Höchstens 5 Gegner pro Kampf: Ist voll, schlägt jedes Beschwören fehl („No room!“). Normale Gegner haben höchstens 3 Aktionen. Splash Attack: Hauptziel voller Schaden, Nachbarn 50 % (mind. 1), Debuffs voll. Schaden in normalen Kämpfen je nach Gegnerzahl ×1,3 (1) / ×1,15 (2) / ×1 (3) / ×0,82 (4) / ×0,7 (5). Aktionsstärke (Schaden, Block, Heilung, Aegis; nicht HP): normale Gegner und Diener ×0,85, Elites und Bosse ×1,45 gegenüber den Werten hier. Splash- und Area-Angriffe normaler Gegner zusätzlich −10 %. Erster Gegnerzug im Kampf: normale Gegner (keine Elites/Bosse) wählen mit 60 % eine klassentypische Aktion aus ihrem eigenen Pool (Tank: Block/Taunt/Schutz, Beschwörer: Beschwören, sonst Buff/Debuff, Assassin: Back Attack, Berserker: Front Attack, Mage: Area/Splash, Warlock: Debuff, Archer: Pierce, Healer: Heilen/Cleanse nur bei verletztem/verfluchtem Verbündeten, sonst Buff/Schild, sonst Angriff), mit 40 % wie sonst; ab Zug 2 normal. Gewichtung: Block-Aktionen ×1,08 häufiger, bei Tanks ×1,25 (Angriffe der Tanks ×0,9).\n\nAufstellung: Tanks vorne, dann Berserker, dann der Rest (auch bei Zufallsgruppen und Beschwörungen). Beschworene Gegner tragen das Symbol „Summoned“ und fliehen, wenn ihr Beschwörer stirbt. Gegner reinigen nie zweimal hintereinander (Cleanse-Aktion wird dann neu gewürfelt). Bosse mit Phasen haben Ketten auf der HP-Leiste bei 66,7 % und 33,3 % (Vaelor: 50 %); ein einzelner Treffer kann sie nicht unter die nächste Kette drücken. Vaelor: Debuff-Schaden trifft zuerst die Aegis.\n"+md+"\n")
        print(errs)
        await b.close()
asyncio.run(main())
