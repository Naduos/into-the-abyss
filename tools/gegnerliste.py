import asyncio, json
from playwright.async_api import async_playwright
JS = r"""(()=>{
const ATK={normal:'Angriff',front:'Front Attack',back:'Back Attack',aoe:'Area Attack',splash:'Splash Attack',pierce:'Piercing Attack',exec:'Royal Execution'};
const fmt = m => { const p=[];
  if(m.dmg) p.push(`${ATK[m.atk||'normal']||'Angriff'} ${+m.dmg.toFixed(1)}${m.hits>1?'×'+m.hits:''}`);
  const k={block:'Block',taunt:'Taunt',bulwark:'Bulwark %',healLow:'heilt schwächsten Verbündeten',healAllies:'heilt alle Verbündeten',healSelf:'heilt sich',cleanse:'Cleanse (neuester Debuff, ganz)',cleanseHalf:'Cleanse (Hälfte aller Debuffs)',cleanseOwn:'',
   summon:'beschwört',rallyStr:'Stärke für alle Verbündeten',strength:'Stärke',poison:'Poison',rust:'Rust',burn:'Burn',brittle:'Brittle',weak:'Weak',vulnerable:'Vulnerable',drain:'Drain (−Energie)',hex:'Hex-Karten',
   leech:'Lebensraub',protect:'Block für schwächsten Verbündeten',blockAllies:'Block für alle Verbündeten',armorUp:'Rüstung +',thornsUp:'Thorns +',burrow:'gräbt sich ein (Intangible)',vanish:'verschwindet (Intangible)',aegis:'Aegis',needsAegis:'nur solange Aegis hält'};
  if(m.exec) p.push('trifft jeden Condemned-Helden einmal pro Stapel (danach Condemned 0; sonst: Block + Stärke 1)');
  if(m.cata) p.push('+3 Schaden pro Condemned-Stapel im Team');
  if(m.layers) p.push(`Aegis-Schichten ${m.layers} (je ${+m.aegis.toFixed(1)} Punkte, ein Treffer bricht höchstens eine Schicht)`);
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
const pas = P => P ? Object.entries(P).map(([k,v])=>({thorns:`Thorns ${v}`,armor:`Rüstung ${v}`,regrow:'wächst nach',phase:'Phase (jede 2. Runde Intangible)',lifesteal:'Lebensraub',summoner:'Diener fliehen bei Tod',bond:'Wut, wenn der Partner fällt',interrupt:'unterbricht euren Zug, führt dann seinen Intent aus und verwandelt sich danach (nach 6 + 3 je lebendem Held gespielten Karten, Hard/Nightmare 1 früher)',split:'teilt sich',growthRing:`Growth Rings ${v}`,stonePlates:`Stone Plates ${v}`,boneWard:'Bone Ward',entwined:'Entwined',undying:'Undying',shieldWall:'Shield Wall',bristling:'Bristling',shimmer:'Shimmer (Intangible, solange Mirages stehen)'}[k]||k)).join(', ') : '';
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
 greatclock:'Hours: startet bei 4 Stunden, verliert 1 pro Zug der Uhr; bei 0 trifft Midnight Toll alle Helden, danach Reset auf 4. Einzelziel-Treffer (4 + Heldenzahl bei 1-2 Helden, 3 + Heldenzahl bei 3-4 Helden) in einer Runde (Team-Zaehler unter dem Namen) geben +1 Stunde (max. 4, einmal pro Runde).',
 gearworktwins:'In Sync: Tick und Tock handeln nur gemeinsam; faellt einer aus (Frozen, Stun), setzt auch der andere aus, beide nehmen 15 % mehr Schaden.',
 gearheart:'Shield Dome: nimmt weniger Schaden, solange die Arme leben (90 % mal Armanteil). Ohne Arme: Phase 1 Steam Jet (7.2), solange ein Arm fehlt; Phase 2 Dome Pulse (AoE 5.4) jede 3. Runde, sonst Steam Jet, wenn weniger als 2 Arme leben; Phase 3 Spark Spray (AoE 5.4) und Flail (12.6) im Wechsel. Meltdown (AoE 21.6) als Ausnahme-Aktion.',
 conductor:'Timetable 3, 2, 1, 0: bei 0 Low Bridge in der Heldenrunde; jede gespielte Angriffskarte trifft den eigenen Helden (Basis 5, skaliert mit der Heldenzahl), ignoriert Block.'
};

const HLAB={bleed:'Bleed',pbleed:'Bleed pro Treffer',ppoison:'Poison pro Treffer',weakMain:'Weak auf das Hauptziel',weakRand:'Weak auf einen zufälligen Helden',hexTop:'Hex in die Ablage des Helden mit den meisten HP',hexTgt:'Hex in die Ablage des Ziels',healBlock:'Block für den Geheilten',healArmor:'Armored (bis zum nächsten Zug) für den Geheilten',armorAllies:'Armored (bis zum nächsten Zug) für alle Verbündeten',armorSelf:'Armored (bis zum nächsten Zug)',thornsSelf:'Thorns (bis zum nächsten Zug)',poison:'Poison',burn:'Burn',weak:'Weak',vulnerable:'Vulnerable',brittle:'Brittle',drain:'Drained (−Energie)',leech:'Lebensraub',strength:'Stärke',healSelf:'heilt sich',blockAllies:'Block für alle Verbündeten',armorUp:'Rüstung dauerhaft (max. 2)',rust:'Rust',atk:''};
const hardNote = k => { const o=[]; for(const [mn,add] of (HARD_MODS[k]||[])) o.push(`${mn}: `+Object.entries(add).filter(([f])=>f!=='atk').map(([f,v])=>`+${v} ${HLAB[f]||f}`).join(', '));
  if(HARD_PASS[k]) o.push(`Passive **${HARD_PTXT[HARD_PASS[k]][0]}** – ${HARD_PTXT[HARD_PASS[k]][1]} Unremovable.`);
  if(HARD_ARMOR.includes(k)) o.push('Armored +1 (ganzer Kampf)'); if(k==='needlecactus') o.push('Thorns +1 (ganzer Kampf)'); if(k==='dustdjinn') o.push('Beginnt Intangible (nur 1. Runde)'); if(k==='burrower') o.push('Ambush: +2 Burn');
  return o.length ? `\n  - *Hard:* ${o.join('; ')}` : ''; };
const HEL={thornwood:'startet mit 2 Growth Rings',bloodbloom:'Bloodroot heilt 65 % (solo 45 %)',briarblades:'Zwilling wächst mit 65 % HP nach',bramblegolem:'Bramble Grip 8 pro Gegnerzug (3–4 Helden: 12)',vampirelord:'Blood Chalice max 45 % max HP',lichking:'Phylactery Armored 3',necromancer:'Bone Ward leitet 50 % um',phantomduel:'En Garde 3 Konterschaden',grimhorn:'Spotted: Grimhorns Angriffe +6',granitetitan:'4 Stone Plates (Bruchschwelle gleich)',dwarfthane:'Shield Wall: Neuruf immer nach 1 Runde',runeshaman:'Storm Runes max 5 (Erden-Schwelle gleich)',colossalworm:'Tremor markiert zusätzlich mit Vulnerable 1',scarabqueen:'Lay Eggs: 3 Eier (Platzgrenze)',cactuswarlord:'Thorns Grundwert/Reset 3, max 6',miragedjinn:'+1 Mirage',juggernaut:'Pressure +3 Schaden pro Punkt',marionettist:'Curtain Call 8 je String',gearworktwins:'Pincer verursacht zusätzlich Rust 1',greatclock:'Start und Reset der Hours −1 (3 statt 4)'};
const HBOSS={morrgan:'Restless 1 Karte früher (mind. 3). Je Form: Wolf – Flanking Pounce gibt Bleed 1 pro Treffer; Bär – Maul +4 Block; Schlange – Venom Fang +1 Poison; Falke – Diving Talons Weak 1 auf das Hauptziel. Keine HP-Phasen und keine Ketten auf der HP-Leiste.',malgrath:'Phase 1: Dread Command + Weak 1. Phase 2: Shadow Imps (Heralds) starten mit Stärke 1. Phase 3: Gathering Doom mischt 1 Hex in die Ablage jedes Helden.',vaelor:'Solange die Aegis hält: Passive **Plated Aegis** (jeder Treffer auf die Aegis −1). Unter 50 %: Charging gibt allen Helden Brittle 2.',khepri:'Phase 1: Burn der Sonnenangriffe mind. 2. Phase 2: Sand Tomb + Poison 2 auf alle. Phase 3: Black Corona + Burn 2 auf alle.',gearheart:'Phase 1: Arme Armored 1. Phase 2: Dome Pulse + Rust 1 auf alle. Phase 3: jede Spark Spray gibt Stärke 1.'};
const out=[]; const biomeName={forest:'Der Wütende Wald',night:'Die Ewige Nacht',mountain:'Die Zersplitterten Gipfel',desert:'Die Sengende Wüste',citadel:'Die Uhrwerk-Zitadelle'};
for(const [bk,B] of Object.entries(BIOMES)){
  out.push(`\n## ${biomeName[bk]} (${B.name})\n\n### Normale Gegner\n`);
  const order = B.normals.slice().sort((a,b)=>(ENEMY_CLASSES[BIOME_ENEMIES[a].cls].pos-ENEMY_CLASSES[BIOME_ENEMIES[b].cls].pos));
  for(const k of order){ const d=BIOME_ENEMIES[k];
    const acts = d.moves ? d.moves.map(fmt) : collect(d.ai,{}).map(x=>fmt(x.m));
    out.push(`- **${d.name}** · ${roleName(d.cls)} · ${d.hp[0]}–${d.hp[1]} HP${d.passive?` · ${pas(d.passive)}`:''}${d.ai?' · *wechselt der Reihe nach*':''}\n` + acts.map(a=>`  - ${a}`).join('\n')+hardNote(k));
  }
  out.push(`\n### Diener (Minion)\n`);
  const mins = new Set([B.minion]); for(const k of B.normals){ (BIOME_ENEMIES[k].moves||[]).forEach(m=>m.summon&&mins.add(m.summon)); }
  for(const ek of B.elites){ const el=BIOME_ELITES[ek]; (el.parts||[el]).forEach(p=>collect(p.ai,{}).forEach(x=>x.m.summon&&mins.add(x.m.summon))); }
  for(const k of mins){ const d=BIOME_ENEMIES[k]; if(!d) continue; out.push(`- **${d.name}** · ${roleName(d.cls)} · ${d.hp[0]}–${d.hp[1]} HP\n`+d.moves.map(fmt).map(a=>`  - ${a}`).join('\n')+hardNote(k)); }
  out.push(`\n### Elites (eigenes Moveset, wechseln meist der Reihe nach)\n`);
  for(const ek of B.elites){ const el=BIOME_ELITES[ek];
    for(const p of (el.parts||[el])){ const acts=collect(p.ai,{}).map(x=>fmt(x.m));
      out.push(`- **${p.name}**${el.parts?` (${el.name})`:''} · ${p.hp} HP${p.passive?` · ${pas(p.passive)}`:''}\n`+acts.map(a=>`  - ${a}`).join('\n')); }
    if(window.EL_NOTES && EL_NOTES[ek]) out.push(`  - *Gimmick:* ${EL_NOTES[ek]}`);
    else if(CITN[ek]) out.push(`  - *Gimmick:* ${CITN[ek]}`);
    if(HEL[ek]) out.push(`  - *Hard:* ${HEL[ek]}`); }
  const bk2=B.boss, bd=BIOME_BOSSES[bk2];
  out.push(`\n### Boss\n`);
  const bacts=collect(bd.ai,{});
  const lab = x => bk2==='morrgan' ? `Form ${({wolf:'Wolf',bear:'Bär',serpent:'Schlange',hawk:'Falke'})[x.form]}: ` : bd.phased ? `Phase ${x.phase}: ` : '';
  out.push(`- **${bd.name}** · ${bd.hp} HP${bd.passive?` · ${pas(bd.passive)}`:''}\n`+bacts.map(x=>`  - ${lab(x)}${fmt(x.m)}`).join('\n'));
if(CITN[bk2]) out.push(`  - *Gimmick:* ${CITN[bk2]}`);
  if(HBOSS[bk2]) out.push(`  - *Hard:* ${HBOSS[bk2]}`);
}
out.push(`\n## Weitere Diener (Bosse/Elites)\n`);
for(const k of ['imp','bones','dwshield']){ const d=MINIONS[k]; out.push(`- **${d.name}** · ${roleName(d.ecls)} · ${d.hp[0]}–${d.hp[1]} HP\n`+d.moves.map(fmt).map(a=>`  - ${a}`).join('\n')+hardNote(k)); }
out.push(`\n## Sonder-Elite\n`);
out.push(`- **${SMITH.name}** · ${SMITH.hp} HP · ${pas(SMITH.passive)}\n`+collect(SMITH.ai,{}).map(x=>`  - ${fmt(x.m)}`).join('\n'));
out.push(`\n## Event-Gegner (Biom-Events)\n`);
const evEn = d => { const hp = Array.isArray(d.hp) ? `${d.hp[0]}–${d.hp[1]}` : d.hp; const acts = d.moves ? d.moves.map(fmt) : collect(d.ai,{}).map(x=>fmt(x.m)); return `- **${d.name}**${d.cls ? ' · '+roleName(d.cls) : ''} · ${hp} HP${d.passive && Object.keys(d.passive).length ? ' · '+pas(d.passive) : ''}\n`+acts.map(a=>`  - ${a}`).join('\n'); };
out.push('*The Snared Stag (Wilderer):*'); for(const k of ['poachbrute','poacharcher','poachknife','poachhex']) out.push(evEn(BIOME_ENEMIES[k]));
out.push('\n*The Spirit Hunt:*'); out.push(evEn(EV_SPIRIT_BEAR));
out.push('\n*The Dark Bargain (Elite):*'); out.push(evEn(EV_DEMON));
out.push('\n*The Crystal Golem – Smash it (Elite):*'); out.push(evEn(EV_CRYSTAL_GIANT));
out.push('\n*The Steam Tram (Elite, Citadel):*'); out.push(evEn(BE.conductor)); out.push(`  - *Gimmick:* ${CITN.conductor}`);
out.push('\n*The Sleepless Bell – Silence the Bell (Elite, Nacht-Event, coop-faehig):*'); if(BE.bellwarden){ out.push(evEn(BE.bellwarden)); out.push(evEn(BE.thebell)); out.push(evEn(MINIONS.restlessdead)); out.push('  - *Gimmick:* Toll (Unremovable): alle 3 Runden laeutet die Glocke vor den Gegnerzuegen, alle Helden verlieren ihren Block und ein Restless Dead steigt auf. Glocke zerstoeren: kein Laeuten mehr, Warden 2 Angriffe lang Silenced (-25 % Schaden), die Toten fliehen. Warden stirbt: die Glocke verstummt. Hard: Passiv Funeral Toll, beim Laeuten zusaetzlich 1 Weak auf alle Helden und 2 Restless Dead, Glocke +20 % HP. Glocke: HP 50/60/70/80 je Biom (seit 19.12. verdoppelt), greift nie an. Restless Dead: Attack 3-5 oder Block 2-3. Belohnung: Gold je Held + 1 von 3 Rare.'); }
out.push('\n*Gimmicks der Event-Gegner (Rework 04.12.):*'); if(window.EF_NOTES) for(const [k,v] of Object.entries(EF_NOTES)) out.push(`- **${k}:** ${v}`);
out.push(`\n## Endboss: Ommathra, It That Remembers (Raum 40)\n`);
const PH_TXT_OM={2:'jeder Held trifft ein Spiegelbild mit eigenen Karten',3:'Gelerntes wird zu Kristall, Shards brechen',4:'lernt beim Zusehen, wiederholt sich nie'};
const OMPH={1:'The Watching Dark',2:'Reflections',3:'Shattered Memories',4:'The Abyss Stares Back'};
out.push(`- **${BIOME_BOSSES.ommathra.name}** · ${BIOME_BOSSES.ommathra.hp} HP · Phasenwechsel bei 75, 50 und 25 % HP · Passive: Gaze (Angriffe auf den Watched-Helden), Watched (meiste Schaden letzte Runde), Unraveling (+6 % Schaden je Stapel, max. 6), alle Unremovable`);
for(let ph=1; ph<=4; ph++){
  out.push(`\n### Phase ${ph}: ${OMPH[ph]}${PH_TXT_OM[ph] ? ' – '+PH_TXT_OM[ph] : ''}\n`);
  const cyc = ph===4 ? 2 : 3;
  for(let t=1;t<=cyc;t++){ const m = BIOME_BOSSES.ommathra.ai({turn:t, phase:ph, omSing:0, hp:50, maxHp:100, status:{}, passive:{}}); out.push(`- Runde ${t}/${cyc}: ${fmt(m)}`); }
  if(ph===3) out.push('  - *Gimmick:* Shard Storm: 5 + Anzahl lebender Shards, 2 Treffer');
  if(ph===4) out.push('  - *Gimmick:* Singularity: +1 Schaden je bisheriger Nutzung (Hard +2), Unraveling steigt pro Nutzung');
}
out.push(`\n### Diener Ommathra: Memory Shard\n`);
out.push(`- **Memory Shard** · 22 HP · Resonance (Aktion ohne Schaden). Ommathra erhält am Zugende Block je lebendem Shard (Recollection)`);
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
        import os; os.makedirs('/tmp/doc',exist_ok=True); open('/tmp/doc/gegnerliste.md','w').write("# Into the Abyss – Alle Gegner und ihre Aktionen\n\nWerte im 1. Biom bei 1 Held, ohne Raum-Skalierung. Normale Gegner wählen gewichtet zufällig aus ihren Aktionen, Elites, Bosse und Dune Burrower wechseln der Reihe nach bzw. nach Phase/Form. Höchstens 5 Gegner pro Kampf: Ist voll, schlägt jedes Beschwören fehl („No room!“). Normale Gegner haben höchstens 3 Aktionen. Splash Attack: Hauptziel voller Schaden, Nachbarn 50 % (mind. 1), Debuffs voll. Schaden in normalen Kämpfen je nach Gegnerzahl ×1,3 (1) / ×1,15 (2) / ×1 (3) / ×0,82 (4) / ×0,7 (5). Aktionsstärke (Schaden, Block, Heilung, Aegis; nicht HP): normale Gegner und Diener ×0,85, Elites und Bosse ×1,45 gegenüber den Werten hier. Splash- und Area-Angriffe normaler Gegner zusätzlich −10 %. Erster Gegnerzug im Kampf: normale Gegner (keine Elites/Bosse) wählen mit 60 % eine klassentypische Aktion aus ihrem eigenen Pool (Tank: Block/Taunt/Schutz, Beschwörer: Beschwören, sonst Buff/Debuff, Assassin: Back Attack, Berserker: Front Attack, Mage: Area/Splash, Warlock: Debuff, Archer: Pierce, Healer: Heilen/Cleanse nur bei verletztem/verfluchtem Verbündeten, sonst Buff/Schild, sonst Angriff), mit 40 % wie sonst; ab Zug 2 normal. Hard (siehe „Hard“-Zeilen): alle Gegner +5 % HP und +5 % Schaden, erster Zug zu 100 % artgerecht; jede Gegner-Zeile nennt den Hard-Zusatz (Zug-Zusätze erscheinen in der Absicht, Passive als gesperrter Status). Gewichtung: Block-Aktionen ×1,08 häufiger, bei Tanks ×1,25 (Angriffe der Tanks ×0,9).\n\nAufstellung: Tanks vorne, dann Berserker, dann der Rest (auch bei Zufallsgruppen und Beschwörungen). Beschworene Gegner tragen das Symbol „Summoned“ und fliehen, wenn ihr Beschwörer stirbt. Gegner reinigen nie zweimal hintereinander (Cleanse-Aktion wird dann neu gewürfelt). Bosse mit Phasen (Malgrath, Khepri, Archimedes) haben Ketten auf der HP-Leiste bei 66,7 % und 33,3 % (Vaelor: 50 %); Morrgan hat keine HP-Phasen und keine Ketten; ein einzelner Treffer kann sie nicht unter die nächste Kette drücken. Vaelor: Debuff-Schaden trifft zuerst die Aegis.\n"+md+"\n")
        print(errs)
        await b.close()
asyncio.run(main())
