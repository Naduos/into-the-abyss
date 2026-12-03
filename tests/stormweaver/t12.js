const R=[]; const ck=(n,ok,d)=>R.push({n,ok:!!ok,d:d===undefined?'':d});
await newFight(3); const h=H(); const hid=S.party.find(id=>S.heroes[id]===h);
const play = async (c, tgt) => { const A=alive(); dispatch({t:'play', h:hid, card:c.id, target:(tgt||A[0]).id}); await wait(); };
const base = (o={}) => { resetEn(); prep(h); h.energy=10; h.maxHp=h.hp=9999; };
const sum=()=>S.enemies.reduce((a,e)=>a+(e.maxHp-e.hp),0);
const sparksIn=()=>h.hand.filter(c=>c.key==='sparkarrow').length;
// giftgale
const gc = newCard('giftgale'); const txt = strip(cardDesc(gc)); ck('giftgale Text ohne Mark', !/mark/i.test(txt) && /random|3 damage/i.test(txt), txt);
base(); { const c=newCard('giftgale'); h.hand.push(c); h.deck.push(c); await play(c); ck('giftgale gespielt: 3 Schaden + 1 Spark Arrow', sum()===3 && sparksIn()===1, [sum(),sparksIn(), JSON.stringify(Object.keys(S.enemies[0].status))]); }
base(); { const c={...newCard('giftgale'),foil:true,upgraded:true}; ck('giftgale Foil/Upgrade Text (info)', true, strip(cardDesc(c))); }
// Buddy
for(const [i,mod] of [[0,{add:{momentum:2}}],[1,{add:{momentum:1, draw:1}}]]){ base(); const d=buddyDef({rarity:'uncommon', mods:[mod]}); const key='buddytest'+i; CARDS[key]=Object.assign(d,{char:'ranger'}); const c=newCard(key); h.hand.push(c); h.deck.push(c); h.lastType='skill'; const hb=h.hand.length; await play(c);
  ck(`BUDDY_CLASS stormweaver Mod ${i+1} (${BUDDY_CLASS.stormweaver[i].label}): Wirkung`, (h.status.momentum||0)===mod.add.momentum && (!mod.add.draw || h.hand.length===hb-1+mod.add.draw), {mom:h.status.momentum, hand:h.hand.length, hb, txt:strip(cardDesc(c))}); }
ck('BUDDY_CLASS Anzahl = 2', BUDDY_CLASS.stormweaver.length===2, BUDDY_CLASS.stormweaver.map(x=>x.label));
// Avatar / Ruhe / Tod
const sp = SPECS.ranger.find(x=>x.id==='stormweaver');
ck('Spec-Eintrag vorhanden: name/desc/passive', !!(sp && sp.name && sp.desc && sp.passive), {name:sp&&sp.name, passive:sp&&sp.passive});
ck('SPEC_ART stormweaver', !!(typeof SPEC_ART!=='undefined' && SPEC_ART.stormweaver), typeof SPEC_ART!=='undefined' ? Object.keys(SPEC_ART).includes('stormweaver') : 'no SPEC_ART');
ck('SPEC_ART_BASE stormweaver', typeof SPEC_ART_BASE!=='undefined' && !!SPEC_ART_BASE.stormweaver, typeof SPEC_ART_BASE);
ck('SPEC_PASSIVE_ICON stormweaver', SPEC_PASSIVE_ICON.stormweaver==='swChainIcon', SPEC_PASSIVE_ICON.stormweaver);
ck('SPEC_GEMS stormweaver', (SPEC_GEMS.stormweaver||[]).join(',').includes('nimbusgem'), SPEC_GEMS.stormweaver);
ck('ATK_DEFS stormweaver', typeof ATK_DEFS!=='undefined' && !!ATK_DEFS.stormweaver, typeof ATK_DEFS!=='undefined' && Object.keys(ATK_DEFS).slice(0,40).join(','));
ck('DEATH_STYLE/hdeath stormweaver', (typeof DEATH_STYLE!=='undefined' && DEATH_STYLE.stormweaver!==undefined), typeof DEATH_STYLE);
ck('Rollen stormweaver', true, 'roles dps (siehe Zeile)');
return {R};
