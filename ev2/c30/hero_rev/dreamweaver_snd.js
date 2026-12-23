/* 23.12.: Klaenge der Dreamweaver (Mondfaengerin). Ergaenzt HRS.S, laeuft nach snd.js. Alles tief, leise und kurz. */
if(window.HRS || typeof HRS !== 'undefined') Object.assign(HRS.S, {
  dw_pluck:K => { K.T(0, 392, 388, .5, .022, 'triangle', true, .002); K.T(.01, 588, 580, .3, .01, 'sine', true, .002); },
  dw_grab:K => { K.N(0, 600, 380, 1, .1, .05, .01); K.T(.02, 233, 196, .3, .02, 'triangle'); },
  dw_whimper:K => { for(let i = 0; i < 4; i++) K.T(i * .19, 440 - i * 14, 392 - i * 18, .16, .013, 'sine', true, .04); },
  dw_crush:K => { K.N(0, 900, 260, .9, .16, .09, .004); K.thud(.01, .11, 105); K.T(.02, 466, 116, .34, .026, 'triangle'); },
  dw_laugh:K => { [0, .15, .29, .45].forEach((t, i) => K.voice(t, 262 - i * 17, 220 - i * 17, .11, .026, 780)); },
  dw_web:K => [62, 65, 69].forEach((m, i) => K.T(i * .09, 440 * 2 ** ((m - 69) / 12), 440 * 2 ** ((m - 69) / 12), .5, .012, 'sine', true, .02)),
  dw_open:K => { K.T(0, 73, 104, .8, .06, 'sine', true, .16); K.T(.04, 110, 155, .7, .022, 'triangle', true, .2); K.N(.12, 500, 260, 1.2, .2, .03, .06); },
  dw_whisper:K => { for(let i = 0; i < 5; i++) K.N(i * .13 + Math.random() * .03, 1250 + Math.random() * 500, 950, 3.2, .09, .02, .04); },
  dw_close:K => { K.T(0, 128, 69, .5, .045, 'sine', true, .05); K.N(.08, 420, 240, 1, .14, .03, .03); },
  dw_ting:K => K.ring(0, [880, 1320], .02, .5), dw_drip:K => K.T(0, 520, 290, .12, .03, 'sine', true, .004),
  dw_snap:K => { K.N(0, 1500, 600, 1.4, .05, .08, .001); K.T(.005, 440, 175, .3, .03, 'triangle', true, .002); },
  dw_grasp:K => { K.N(0, 300, 620, 1.1, .3, .05, .1); K.T(0, 87, 62, .5, .06, 'sine', true, .08); K.N(.36, 700, 320, 1, .1, .05, .006); },
  dw_needle:K => { K.N(0, 700, 400, 1, .06, .06, .002); K.ring(.01, [660, 990], .02, .4); },
  dw_pull:K => { K.T(0, 196, 52, .85, .06, 'sine', true, .1); K.N(0, 900, 240, 1, .7, .05, .25); },
  dw_crown:K => { K.ring(0, [740, 1110], .018, .3); K.ring(.3, [700, 1050], .011, .22); },
  dw_fall:K => { K.thud(0, .15, 82); K.ring(.02, [196, 294], .03, .7); }});
