# Einheitliche Knopf-Stile (29.11.): Gold = weiter/bestätigen, Dunkel-Bronze = zurück/abbrechen/verlassen; Gefahr (rot) und Auswahl-Kacheln bleiben
rep("/* ---------- Kleine Animationen (28.11.) ---------- */", r"""/* ---------- Einheitliche Knopf-Stile ---------- */
const BTN_SKIP = /\b(door|campopt|ev2-obj|op-btn|gxtab|hs-|gtab|inv-tab|hsw|m2opt|sp-opt|buddyopt|rp|gcoin|ti-btn|hudBtn|evx-fight|ev2-hero|ev2-vbtn|ev2-hbtn|gspec|danger|digbtn|gs-send|copybtn|on-off|gxt)\b/;
const BTN_SEC_ID = new Set(['lobbyBack', 'mpBack', 'mBack', 'upBack', 'vBack', 'vClose', 'cfNo', 'mcNo', 'evmClose', 'ev2Skip', 'bmSkip', 'shopLeave', 'gsContinue', 'rerollBtn', 'evLeave']);
const BTN_NO_ID = new Set(['endTurn', 'menuBtn', 'statsBtn', 'invBtn', 'glossBtn', 'mOptions', 'mPlayersBtn', 'mRestart', 'mStats', 'mQuit', 'mcYes', 'dpGo', 'dpEnd', 'mpCopy', 'mpOpen', 'tiPlay', 'tiTut', 'tiGloss', 'tiOpts', 'tiExit', 'tiSolo', 'tiHost', 'tiJoin', 'tiBack']);
const BTN_SEC_TXT = /^\s*(←\s*)?(back|cancel|close|skip|leave|refuse|wish for nothing|buy nothing|no thanks|not now|decline|walk away|reroll)\b/i;
function btnKind(b){
  if(b.classList.contains('b-pri') || b.classList.contains('b-sec') || b.classList.contains('b-no')) return;
  const cls = b.className || '';
  const txt0 = (b.firstChild && b.firstChild.nodeType === 3 ? b.firstChild.textContent : b.textContent || '').trim();
  if(/\bev2-vbtn\b|\bev2-obj\b/.test(cls) && BTN_SEC_TXT.test(txt0)) return b.classList.add('b-sec');   // Abstimm-Knopf „Leave“/„Wish for nothing“
  if(BTN_NO_ID.has(b.id) || BTN_SKIP.test(cls) || b.closest('#optPanel, .opt-row, .seg, #heroSelect .hs-filter, .gs-tabs')) return b.classList.add('b-no');
  const txt = (b.firstChild && b.firstChild.nodeType === 3 ? b.firstChild.textContent : b.textContent || '').trim();
  if(!txt) return b.classList.add('b-no');
  b.classList.add(BTN_SEC_ID.has(b.id) || cls.includes('skip') || BTN_SEC_TXT.test(txt) ? 'b-sec' : 'b-pri');
}
function btnScan(root){ if(root.querySelectorAll) root.querySelectorAll('button:not(.b-pri):not(.b-sec):not(.b-no)').forEach(btnKind); }
new MutationObserver(ms => { for(const m of ms) for(const n of m.addedNodes) if(n.nodeType === 1){ if(n.tagName === 'BUTTON') btnKind(n); btnScan(n); } }).observe(document.documentElement, {childList:true, subtree:true});
document.addEventListener('DOMContentLoaded', () => btnScan(document));
/* ---------- Kleine Animationen (28.11.) ---------- */""")
rep(".gxfx{position:fixed;inset:0;z-index:9998;pointer-events:none}", """.gxfx{position:fixed;inset:0;z-index:9998;pointer-events:none}
button.b-pri{background:linear-gradient(#ffe08a,#e6a93a 55%,#b8771a)!important;border:2px solid #6a4208!important;color:#2a1804!important;text-shadow:0 1px 0 rgba(255,240,200,.6)!important;box-shadow:0 4px 12px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.55)!important;font-family:Cinzel,serif;font-weight:800;filter:none}
button.b-pri small{color:#5a3a0a!important;opacity:.9}
button.b-pri:hover:not(:disabled){background:linear-gradient(#fff0b0,#f2bb4a 55%,#c8841e)!important;box-shadow:0 6px 18px rgba(0,0,0,.55),0 0 14px rgba(255,207,74,.45),inset 0 1px 0 rgba(255,255,255,.6)!important}
button.b-sec{background:linear-gradient(rgba(44,32,22,.95),rgba(24,16,10,.95))!important;border:2px solid #7a5a3a!important;color:#f0e4d0!important;text-shadow:0 2px 3px #000!important;box-shadow:0 4px 10px rgba(0,0,0,.45)!important;font-family:Cinzel,serif;font-weight:800;filter:none}
button.b-sec small{color:#d8c098!important;opacity:.9}
button.b-sec:hover:not(:disabled){border-color:#c99a5a!important;color:#fff!important;box-shadow:0 6px 16px rgba(0,0,0,.55)!important}
button.b-pri:disabled,button.b-sec:disabled{opacity:.45;cursor:default}""")
