/* ENTWURF 01.01.2027: EV2-Eintraege fuer The Scarab Derby und The Bureau of Corrections (Werte fuer Biomstufe L3). Nur Anzeige, keine Wirkung. */
(() => {
const LV = a => a[Math.min(3, S.biomeIdx || 0)];
EV2.derby = {name:'The Scarab Derby', biome:'desert', ac:'#ffc24a', mode:'hero', verb:'is at the betting stand',
  story:['Four scarabs the size of ponies paw at a line in the sand. A nomad in a striped cloak chalks odds on a board and waves you closer.',
    '"Gold, gems, I take it all," he grins. "Just do not feed the runners. A full beetle never wins, and I would have to chase you."'],
  rules:'Every hero chooses for themselves. The race starts once everyone has chosen. Every scarab has the same chance to win.',
  opts:() => [
    {id:'bet', icon:'dbBet', name:'Bet Gold', fx:'Pay 40 gold and pick a scarab. If it wins, you get 200 gold.'},
    {id:'gem', icon:'dbGem', name:'Bet a Gem', fx:'Stake a gem from your bag and pick a scarab. If it wins, you get it back with 3 more gems of the same tier.'},
    {id:'feed', icon:'dbFeed', name:'Feed a Runner', fx:'Remove a card from your deck and feed it to a scarab. It cannot win this race. Take damage equal to 10% of your max HP.'},
    {id:'polish', icon:'dbPolish', name:'Polish the Shells', fx:'Gain 30 gold.'}]};
EV2.bureau = {name:'The Bureau of Corrections', biome:'citadel', ac:'#f0c070', mode:'hero', verb:'may visit one counter',
  story:['The sign says BUREAU OF MINOR CORRECTIONS. Behind it, a brass clerk with eleven arms stamps, files and shreds without ever looking up. The queue consists of you and a skeleton holding number 46.',
    '"Errors in your personal record can be struck out," the clerk rattles. "Form 12, in triplicate. Processing starts at once. The paperwork, I regret to say, is yours."'],
  rules:'Every hero may visit one counter. Paperwork: 1 less Energy in round 1 of each fight.',
  opts:() => [
    {id:'file', icon:'buFile', name:'File Form 12', fx:'Remove a card from your deck. You have Paperwork for the next 3 fights.'},
    {id:'cosign', icon:'buSign', name:'Co-sign a Form', fx:`Gain ${LV([30, 35, 40, 45])} gold. Paperwork from this event lasts 1 fight less for every hero.`},
    {id:'refund', icon:'buRefund', name:'Claim a Refund', fx:`Gain 3 gold for every card in your deck, up to ${LV([60, 70, 80, 90])}.`, extra:h => `<bdi class="evl-r">Right now: ${Math.min(LV([60, 70, 80, 90]), 3 * h.deck.length)} gold.</bdi>`},
    {id:'number', icon:'buNumber', name:'Take a Number', fx:'Heal 20% of your max HP. Your number is never called.'}]};
/* Zeilenfarben im Entwurf direkt (spaeter EVL_TABLE: derby/bet br, gem br, feed gnb, polish r; bureau/file gb, cosign rg, refund r, number gn) */
const C = {bet:'br', gem:'br', feed:'gnb', polish:'r', file:'gb', cosign:'rg', refund:'rr', number:'gn'}, M = {};
window.DCCOLOR = s => s;
[EV2.derby, EV2.bureau].forEach(E => { const o0 = E.opts; E.opts = ev => o0(ev).map(o => { const pt = o.fx.split(/(?<=[.])\s+|(?=Wrong:)/).filter(Boolean); return {...o, fx:pt.map((p, i) => `<bdi class="evl-${C[o.id][Math.min(i, C[o.id].length - 1)]}">${p.trim()}</bdi>`).join(' ')}; }); });
/* glaubwuerdiges Deck fuer die Ansicht: 21 Karten */
window.DCDECK = () => heroList().forEach(h => { const pool = Object.keys(CARDS).filter(k => { const c = CARDS[k]; return c.spec === h.spec && !c.token && !c.noPool && ['common', 'uncommon', 'rare'].includes(c.rarity); }); let i = 0; while(h.deck.length < 21 && i < pool.length){ const k = pool[(i * 7 + 3) % pool.length]; i++; try { h.deck.push(newCard(k)); } catch(e){ try { h.deck.push(mkCard(k)); } catch(e2){ break; } } } });
})();
