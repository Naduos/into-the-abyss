/* ===== CITADEL PHASE 3 (06.12.): Angriffs-Animationen der Citadel-Elites und des Bosses (EATK-Rahmen aus eliteatk.js) =====
   Körperbewegung + Treffer-Effekte im Thema (Funken, Zahnradsplitter, Dampf, Fäden, Glockenschlag, Reaktorhitze). Rein optisch. */
(() => {
const L = window.EATK_LIB, A = window.EATK; if(!L || !A) return;
const {burst, flash, ring, wave, box, shake} = L;
const BR = ['#c8a050', '#8a6a30', '#f4e0a0'], SP = ['#ffd860', '#ffa030', '#fff4c0'], ST = ['#e8ecf0', '#aab4c0', '#6a7480'], TH = ['#f0ece0', '#d85a5a', '#8a2a2a'];
const gear = (cols) => ({cols, shape:['spark', 'shard'], n:9, spd:48, size:4.4, shake:3});
/* Marionettist: Fäden schnellen vor, Puppenschläge */
A.marionettist = {moves:{
  single:{t:'melee', part:'arm', up:60, down:-30, lunge:44, lean:7, snd:'atk:dagger', trail:'#f0ece0', imp:{cols:TH, shape:['spark', 'drop'], n:9, spd:48, size:4, slash:'#f0ece0'}},
  multi:{t:'melee', part:'arm', alt:'back', up:70, down:-40, lunge:36, snd:'atk:dagger', imp:{cols:TH, shape:'spark', n:7, spd:44, size:3.6, slash:'#f0ece0'}},
  area:{t:'rain', part:'arm', up:70, down:80, from:[60, 40], proj:{kind:'spine', col:'#f0ece0', size:5, arc:50}, snd:'atk:wind', imp:{cols:TH, shape:'spark', n:7, spd:36, size:4}},
  block:{t:'guard', part:'arm', up:20, shell:{kind:'hex', col:'#d8c8a0', n:9}, snd:'block'},
  buff:{t:'power', part:'arm', col:'#f0ece0', cols:TH, snd:'warcry'},
}};
/* Zwillinge: Tick = Schlag mit Zahnrad, Tock = Zangenschlag */
const twin = col => ({moves:{
  single:{t:'melee', part:'arm', up:60, down:-35, lunge:46, lean:8, snd:'atk:hammer', trail:col, imp:Object.assign(gear(BR), {cols:[col, '#f4e0a0', '#8a6a30']})},
  multi:{t:'melee', part:'arm', alt:'back', up:70, down:-40, lunge:40, snd:'atk:hammer', imp:{cols:[col, '#f4e0a0'], shape:'spark', n:7, spd:46, size:4, shake:2}},
  area:{t:'slam', part:'arm', up:70, down:-30, shake:4, wave:{n:9, shape:'spike', cols:BR, size:5, h:34}},
  block:{t:'guard', part:'arm', up:30, shell:{kind:'hex', col:col, n:10}, snd:'block'},
  buff:{t:'power', part:'arm', col:col, cols:[col, '#f4e0a0'], snd:'warcry'},
}});
A.ticktwin = twin('#e0c060'); A.tocktwin = twin('#e08a50');
/* Great Clock: Zeigerhieb, Glockenschlag als Welle */
A.greatclock = {moves:{
  single:{t:'melee', part:'arm', up:50, down:-30, lunge:30, lean:5, snd:'atk:hammer', trail:'#f4e0a0', imp:Object.assign(gear(BR), {slash:'#f4e0a0'})},
  multi:{t:'melee', part:'arm', up:60, down:-30, lunge:26, snd:'atk:hammer', imp:gear(BR)},
  area:{t:'slam', part:'arm', up:60, down:-30, shake:6, ringCol:'#f4e0a0', wave:{n:11, shape:'ring', cols:['#f4e0a0', '#c8a050', '#fff4c0'], size:7, h:30}},
  block:{t:'guard', part:'arm', up:30, shell:{kind:'hex', col:'#c8a050', n:11}, snd:'block'},
  buff:{t:'power', part:'arm', col:'#f4e0a0', cols:BR, snd:'warcry'},
}};
/* Archimedes: Körper (Funkenregen / Dreschflegel) */
A.gearheart = {moves:{
  single:{t:'melee', part:'arm', up:70, down:-40, lunge:50, lean:8, snd:'atk:maul', trail:'#ffb040', imp:Object.assign(gear(SP), {shake:5})},
  multi:{t:'melee', part:'arm', alt:'back', up:70, down:-40, lunge:44, snd:'atk:maul', imp:gear(SP)},
  area:{t:'slam', part:'arm', up:70, down:-30, shake:7, ringCol:'#ffb040', wave:{n:12, shape:'spark', cols:SP, size:6, h:36}},
  block:{t:'guard', part:'arm', up:30, shell:{kind:'hex', col:'#5aa8ff', n:12}, snd:'block'},
  buff:{t:'power', part:'arm', col:'#ffb040', cols:SP, snd:'warcry'},
}};
/* Arme: Säge, Kanone, Greifer, Reparatur (eine Art, Bewegung nach Zug) */
A.gearArm = {moves:{
  sawing:{t:'melee', part:'arm', up:40, down:-45, lunge:50, lean:5, snd:'atk:axe', trail:'#e8ecf0', imp:{cols:ST.concat('#ffd860'), shape:['spark', 'shard'], n:11, spd:52, size:4.2, slash:'#e8ecf0', shake:3}},
  single:{t:'shot', part:'arm', up:20, down:-14, proj:{kind:'bolt', col:'#ffb040', size:6, arc:6}, snd:'atk:fire', imp:gear(SP)},
  multi:{t:'melee', part:'arm', up:40, down:-45, lunge:40, snd:'atk:axe', imp:gear(ST)},
  pierce:{t:'pierce', part:'arm', lunge:34, proj:{kind:'bolt', col:'#ffb040', size:7}, snd:'atk:fire'},
  area:{t:'slam', part:'arm', up:50, down:-30, shake:4, wave:{n:8, shape:'spark', cols:SP, size:5, h:28}},
  block:{t:'guard', part:'arm', up:30, shell:{kind:'hex', col:'#c8a050', n:9}, snd:'block'},
  buff:{t:'power', part:'arm', col:'#66e08a', cols:['#66e08a', '#c0ffd0'], snd:'warcry'},
}};
/* Reaktorkern: Hitzewelle */
A.reactorcore = {moves:{
  single:{t:'shot', part:'arm', proj:{kind:'bolt', col:'#ff7030', size:7, arc:0}, snd:'atk:fire', imp:gear(['#ff7030', '#ffd860', '#fff4c0'])},
  area:{t:'slam', part:'arm', up:30, down:-20, shake:9, ringCol:'#ff7030', wave:{n:14, shape:'spark', cols:['#ff7030', '#ffd860', '#fff4c0'], size:7, h:40}},
  buff:{t:'power', part:'arm', col:'#ff7030', cols:['#ff7030', '#ffd860'], snd:'warcry'},
}};

/* Zuordnung nach elx (Vorrang vor der Art) */
Object.assign(A.gearArm.moves, {buzzsaw:A.gearArm.moves.sawing,
  shell:{t:'shot', part:'arm', up:20, down:-16, proj:{kind:'bolt', col:'#ffb040', size:8, arc:30}, snd:'atk:fire', imp:Object.assign(gear(SP), {shake:5})},
  haul:{t:'pierce', part:'arm', lunge:30, proj:{kind:'bolt', col:'#c8c8d0', size:6}, snd:'atk:spear'},
  patch:{t:'power', part:'arm', col:'#66e08a', cols:['#66e08a', '#c0ffd0'], snd:'warcry'}});
Object.assign(A.gearheart.moves, {jet:{t:'spray', base:'shot', part:'arm', proj:{kind:'bolt', col:'#e8f0f8', size:7, arc:20}, snd:'atk:wind', imp:{cols:['#e8f0f8', '#aab4c0'], shape:'grain', n:8, spd:34, size:4}},
  spark:A.gearheart.moves.area, pulse:{t:'slam', part:'arm', up:20, down:-10, shake:4, ringCol:'#5aa8ff', wave:{n:10, shape:'spark', cols:['#5aa8ff', '#c0e0ff'], size:5, h:28}},
  flail:A.gearheart.moves.single,
  meltdown:{t:'slam', part:'arm', up:80, down:-40, shake:14, ringCol:'#ff5020', wave:{n:18, shape:'spark', cols:['#ff5020', '#ffd860', '#fff4c0'], size:9, h:60}}});
Object.assign(A.reactorcore.moves, {meltdown:A.gearheart.moves.meltdown});
Object.assign(A.greatclock.moves, {toll:{t:'slam', part:'arm', up:70, down:-40, shake:12, ringCol:'#f4e0a0', wave:{n:16, shape:'ring', cols:['#f4e0a0', '#fff4c0', '#c8a050'], size:9, h:50}},
  pendulum:A.greatclock.moves.single, cogspit:{t:'spray', base:'shot', part:'arm', proj:{kind:'bolt', col:'#c8a050', size:7, arc:40}, snd:'atk:fire', imp:gear(BR)}});
Object.assign(A.marionettist.moves, {tangle:A.marionettist.moves.single, jig:A.marionettist.moves.multi,
  curtain:{t:'slam', part:'arm', up:70, down:-30, shake:5, ringCol:'#d85a5a', wave:{n:12, shape:'spark', cols:TH, size:5, h:34}}});
})();
