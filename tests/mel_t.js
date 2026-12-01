const R = {}; const h = S.heroes.singer, k = S.heroes.knight, m = S.heroes.mage;
const wq = async () => { for(let i=0;i<400 && busy();i++) await new Promise(r=>setTimeout(r,25)); };
const give = (key, up) => { const c = newCard(key); if(up) c.upgraded = true; h.hand.push(c); return c; };
const play = async (c, tgt) => { await dispatch({t:'play', h:h.id, card:c.id, target:tgt ? tgt.id : null}); await wq(); };
S.active = h.id; h.energy = 10;
R.hand = h.hand.map(c=>c.key).join(',');
R.bar0 = [...h.el.querySelectorAll('.sgmring .sgr-seg')].map(g=>g.dataset.m+':'+g.classList[1]).join(',');
const hum = give('sghum'); R.humCost0 = stats(hum).cost;
k.status.weak = 2; m.status.vulnerable = 1;
await dispatch({t:'sgmel', h:h.id, m:'melancholy'}); await wq();
R.melan = [k.status.weak||0, m.status.vulnerable||0];
R.bar1 = [...h.el.querySelectorAll('.sgmring .sgr-seg')].map(g=>g.dataset.m+':'+g.classList[1]).join(',');
await dispatch({t:'sgmel', h:h.id, m:'drive'}); await wq();
R.secondPick = (h.sgMel||[]).join(',');
// Drive in fresh state
h.sgMel = []; h.sgMelPicks = 0;
const p0 = [k.status.power||0, m.status.power||0];
await dispatch({t:'sgmel', h:h.id, m:'drive'}); await wq();
R.drive = [p0, [k.status.power||0, m.status.power||0, h.status.power||0]];
const pep = give('sgpeptalk'); R.pepCost = [CARDS.sgpeptalk.cost, stats(pep).cost];
h.sgMel = []; h.sgMelPicks = 0; const b0 = k.block;
await dispatch({t:'sgmel', h:h.id, m:'lament'}); await wq(); R.lament = [b0, k.block];
R.humCostLament = stats(hum).cost; R.chordCost = stats(give('sgsoftchord')).cost;
// Fortissimo
const f = give('sgfortissimo'); await play(f); R.forte = [h.status.sgForte, sgMelMult(h)];
h.sgMel = []; h.sgMelPicks = 0; const b1 = k.block; await dispatch({t:'sgmel', h:h.id, m:'lament'}); await wq(); R.lament2 = k.block - b1;
// Cue
const cue = h.hand.find(c=>c.key==='sgcue'); const e0 = k.energy; if(cue){ await play(cue, k); } R.cue = [e0, k.energy, !!cue];
// Refrain + Hum
k.hp = 30; h.energy = 10; const rf = give('sgrefrain'); await play(rf); R.refrainSt = h.status.sgRefrainOn; const hum2 = give('sghum'); const hp0 = k.hp; await play(hum2, k); R.refrainHeal = [hp0, k.hp, h.status.sgRefrainOn||0];
R.refrainTxt = cardDesc(rf).replace(/<[^>]+>/g,'');
// Requiem
const rq = give('sgrequiem'); h.energy = 10; await play(rq, k); R.reqSt = k.status.sgReqT; k.hp = 5; k.block = 0; S.actor = S.enemies[0]; dealDamage(k, 50); checkHeroDeaths(); await new Promise(r=>setTimeout(r,500)); R.req = [k.hp, k.dead, k.status.sgReqT||0];
R.reqTxt = cardDesc(rq).replace(/<[^>]+>/g,'');
// Sonata x2
const s1 = give('sgsonata'), s2 = give('sgsonata'); h.energy = 10; await play(s1, k); R.son = [h.vanished.includes(s1), c30BlockReason(h, stats(s2)) || 'ok', cardDesc(s2).replace(/<[^>]+>/g,'')];
// Headphones
sgRun(h).head = true; const hh = give('sghum'); const st = stats(hh); R.head = [st.ax.needT, st.ax.sgHeadAtk, cardDesc(hh).replace(/<[^>]+>/g,''), makeCard(hh).className, makeCard(hh).querySelector('.ctype').textContent];
const e = alive()[0]; const ehp = e.hp + e.block; h.energy = 10; await play(hh, e); R.headDmg = ehp - (e.hp + e.block);
const ba = give('sgbacking'); R.backTxt = cardDesc(ba).replace(/<[^>]+>/g,'');
const rv = give('sgreverb'); R.revTxt = cardDesc(rv).replace(/<[^>]+>/g,'');
R.sonHead = cardDesc(give('sgsonata')).replace(/<[^>]+>/g,'');
return R;
