/* ENTWURF 01.01.2027: EV2-Eintraege fuer The Sphinx's Wager und The Bureau of Corrections (Werte fuer Biomstufe L3). Nur Anzeige, keine Wirkung. */
(() => {
const LV = a => a[Math.min(3, S.biomeIdx || 0)];
EV2.sphinx = {name:"The Sphinx's Wager", biome:'desert', ac:'#ffc24a', mode:'hero', verb:'faces the sphinx',
  story:['What looked like a dune opens one golden eye. Sand pours from the shoulders of a sphinx as she lifts her head and blocks the only way through the canyon.',
    '"I am bored of riddles about men and mornings," she says. One claw slides a card out of your pack and pins it face down in the sand. "Let us see how well you know yourself. What am I holding?"'],
  rules:'The sphinx shows you the cost of a random card from your deck. Guess its type: Attack, Skill, Block or Power.',
  opts:() => [
    {id:'answer', icon:'sxAnswer', name:'Answer for a Card', fx:'Guess the card. Then remove any card from your deck. If you guessed wrong, take damage equal to 20% of your max HP.'},
    {id:'wager', icon:'sxWager', name:'Wager a Gem', fx:'Stake a gem from your bag and guess the card. Right: gain a second gem of the same type and tier. Wrong: the gem is lost.'},
    {id:'buy', icon:'sxBuy', name:'Buy an Answer', fx:`Pay ${LV([40, 50, 60, 70])} gold. Draw 2 extra cards in round 1 of your next 3 fights.`},
    {id:'bow', icon:'sxBow', name:'Bow and Move On', fx:'Nothing happens.'}]};
EV2.bureau = {name:'The Bureau of Corrections', biome:'citadel', ac:'#f0c070', mode:'hero', verb:'may visit one counter',
  story:['The sign says BUREAU OF MINOR CORRECTIONS. Behind it, a brass clerk with eleven arms stamps, files and shreds without ever looking up. The queue consists of you and a skeleton holding number 46.',
    '"Errors in your personal record can be struck out," the clerk rattles. "Form 12, in triplicate. Processing starts at once. The paperwork, I regret to say, is yours."'],
  rules:'Every hero may visit one counter. Paperwork: 1 less Energy in round 1 of each fight.',
  opts:() => [
    {id:'file', icon:'buFile', name:'File Form 12', fx:'Remove a card from your deck. You have Paperwork for the next 3 fights.'},
    {id:'cosign', icon:'buSign', name:'Co-sign a Form', fx:`Gain ${LV([30, 35, 40, 45])} gold. Paperwork from this event lasts 1 fight less for every hero.`},
    {id:'refund', icon:'buRefund', name:'Claim a Refund', fx:`Gain 3 gold for every card in your deck, up to ${LV([60, 70, 80, 90])}.`, extra:h => `<bdi class="evl-r">Right now: ${Math.min(LV([60, 70, 80, 90]), 3 * h.deck.length)} gold.</bdi>`},
    {id:'number', icon:'buNumber', name:'Take a Number', fx:'Heal 20% of your max HP. Your number is never called.'}]};
/* Zeilenfarben im Entwurf direkt (spaeter EVL_TABLE: sphinx/answer ngb, wager ngb, buy bg, bow n; bureau/file gb, cosign rg, refund r, number gn) */
const C = {answer:'ngb', wager:'ngb', buy:'bg', bow:'n', file:'gb', cosign:'rg', refund:'rr', number:'gn'}, M = {};
window.DCCOLOR = s => s;
[EV2.sphinx, EV2.bureau].forEach(E => { const o0 = E.opts; E.opts = ev => o0(ev).map(o => { const pt = o.fx.split(/(?<=[.])\s+|(?=Wrong:)/).filter(Boolean); return {...o, fx:pt.map((p, i) => `<bdi class="evl-${C[o.id][Math.min(i, C[o.id].length - 1)]}">${p.trim()}</bdi>`).join(' ')}; }); });
/* glaubwuerdiges Deck fuer die Ansicht: 21 Karten */
window.DCDECK = () => heroList().forEach(h => { const pool = Object.keys(CARDS).filter(k => { const c = CARDS[k]; return c.spec === h.spec && !c.token && !c.noPool && ['common', 'uncommon', 'rare'].includes(c.rarity); }); let i = 0; while(h.deck.length < 21 && i < pool.length){ const k = pool[(i * 7 + 3) % pool.length]; i++; try { h.deck.push(newCard(k)); } catch(e){ try { h.deck.push(mkCard(k)); } catch(e2){ break; } } } });
})();
