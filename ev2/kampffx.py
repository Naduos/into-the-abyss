# 24.12.: Allgemeine Kampfeffekte (c30/kampffx.js): Heilung, Block, Buff, Ausweichen, Verschwinden, Ticks, Schwebezahlen. Laeuft in post29.py ganz zuletzt, eigenes Skript hinter card_anim.
# Der alte Rumpf von floatText (Grundfassung) und seine Optik entfallen; alle Huellen darum bleiben.
_a = s.index('function floatText(u, text, cls){ if(PREVIEW) return;'); _b = s.index('\n}\n', _a) + 3
s = s[:_a] + """function floatText(u, text, cls){ if(PREVIEW || !u.el) return;
  if(cls === 'gold-f' && u.hero && /^\\+\\d/.test(text)){ try { gxStealCoins(u, parseInt(text.slice(1))); } catch(e){} }
  KFX.float(u, text, cls);
}
""" + s[_b:]
import re as _re5
_n5 = len(s); s = _re5.sub(r'(?<![,>\w \-])\.float(?:\.[a-zA-Z-]+)*\{[^{}]*\}\n?', '', s); assert _n5 - len(s) > 600, 'Schwebetext-Stile nicht gefunden'
s, _k = _re5.subn(r'@keyframes floatUp\{(?:[^{}]*\{[^{}]*\})*\}\n?', '', s); assert _k == 1
_ic = lambda d: "url(\"data:image/svg+xml," + d.replace('#', '%23').replace('<', '%3C').replace('>', '%3E').replace('"', "'") + "\")"
_I = lambda b: _ic(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -12 20 24">{b}</svg>')
_drop = lambda c, o: _I(f'<path d="M0 -9.5Q6.8 -.6 6.8 3A6.8 6.8 0 0 1 -6.8 3Q-6.8 -.6 0 -9.5Z" fill="{c}" stroke="{o}" stroke-width="2.6" stroke-linejoin="round"/><path d="M-3 2.6Q-2.8 0 -1.4 -2.4" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.6" stroke-linecap="round"/>')
_flame = _I('<path d="M-1 9.4C-8 9 -9 2 -5.4 -2Q-4.6 .4 -3 0C-3.6 -5 -.4 -8 2 -10.4C2 -6 4.4 -4.6 4.4 -1.6Q5.8 -2.4 6 -4.4C9 1 7.6 9 -1 9.4Z" fill="#ff7a1c" stroke="#4a1404" stroke-width="2.6" stroke-linejoin="round"/><path d="M0 7.6C-4 7.4 -3.8 4 -1 1.4C0 3.4 3 3.6 2.6 5.6Q2 7.6 0 7.6Z" fill="#ffd95a"/>')
_thorn = _I('<path d="M-7 7Q-3 1 -4.6 -8Q2 -3 1.6 3Q4 0 7.4 -1Q6.6 6 1 8.6Z" fill="#b9d06a" stroke="#26330e" stroke-width="2.6" stroke-linejoin="round"/>')
_C = [('.dmg', '#fff8ea', '#ffc684', '#3a0f08'), ('.kf-h.dmg', '#ffd8cc', '#ff5040', '#3a0508'), ('.blk', '#f0f8ff', '#8cc6ff', '#0d2348'), ('.heal-f', '#efffe0', '#5fdc7c', '#0a3a1a'), ('.poison-f', '#eaffae', '#7ccb2a', '#17330a'), ('.burn-f', '#ffe9a4', '#ff7f26', '#4a1404'), ('.bleed-f', '#ffcaca', '#ee3148', '#3c0410'),
      ('.ice-f', '#f4fdff', '#7ed4f6', '#0d2c48'), ('.dbvir-f', '#f6d8ff', '#c064dc', '#2c0838'), ('.gold-f', '#fff5c0', '#f2b83a', '#4a2806'), ('.status-f', '#f6edff', '#c79aff', '#1e0d3a'), ('.crit-f', '#fff2c8', '#ff9a44', '#4a1206'), ('.bighit', '#fff6c8', '#ffb524', '#5a1a04'), ('.bighit.bigA', '#f8ecff', '#b884f4', '#1e0a38')]
_css = """.float{--k1:#fff;--k2:#e8dcff;--ko:#1e0d3a;position:absolute;left:50%;top:50%;width:max-content;pointer-events:none;z-index:20;line-height:1;text-align:center;color:var(--ko);-webkit-text-stroke:6px var(--ko);paint-order:stroke fill;text-shadow:0 2px 0 var(--ko);transform:translateX(-50%)}
.float::after{content:attr(data-t);position:absolute;inset:0;-webkit-text-stroke:0;text-shadow:none;color:transparent;background:linear-gradient(180deg,var(--k1) 22%,var(--k2) 82%);-webkit-background-clip:text;background-clip:text}
.float.kf-n{font-size:31px;white-space:nowrap;animation:kfNum calc(1s*var(--kd,1)) linear both}
.float.kf-w{font-size:19px;max-width:132px;-webkit-text-stroke-width:5px;text-wrap:balance;animation:kfWord calc(1.15s*var(--kd,1)) linear both}
.float{top:57%}
.enemy>.float{transition:translate 70ms ease-out}
.float.bighit{font-size:44px;-webkit-text-stroke-width:7px}
.float:is(.kf-thorn,.poison-f,.burn-f,.bleed-f,.dbvir-f).kf-n::before{content:'';position:absolute;right:calc(100% + 1px);top:50%;width:18px;height:22px;margin-top:-12px;background:var(--ki) center/contain no-repeat}
@keyframes kfNum{0%{opacity:0;transform:translate(-50%,9px) scale(.5);animation-timing-function:cubic-bezier(.2,.8,.4,1)}8%{opacity:1;transform:translate(-50%,-4px) scale(1.26);animation-timing-function:ease-in-out}17%{transform:translate(-50%,0) scale(.95)}25%{transform:translate(-50%,0) scale(1)}62%{opacity:1;transform:translate(-50%,-4px) scale(1);animation-timing-function:ease-in}100%{opacity:0;transform:translate(-50%,-12px) scale(.86)}}
@keyframes kfWord{0%{opacity:0;transform:translate(-50%,7px) scale(.7);animation-timing-function:cubic-bezier(.2,.8,.4,1)}9%{opacity:1;transform:translate(-50%,-2px) scale(1.12);animation-timing-function:ease-in-out}18%{transform:translate(-50%,0) scale(1)}68%{opacity:1;transform:translate(-50%,-4px) scale(1);animation-timing-function:ease-in}100%{opacity:0;transform:translate(-50%,-10px) scale(.92)}}
.sprite>.kf-eyes{position:absolute!important;left:50%;overflow:visible;margin:0!important;width:2px;height:2px;z-index:4;pointer-events:none;opacity:1!important;transform:none!important;filter:none!important}
.unit.kf-van .sprite>svg:not(.kf-eyes),.unit.kf-van .lt-sh{opacity:0!important}
.kf-eyes .kf-bl{animation:kfBlink 3.4s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 50%}
@keyframes kfBlink{0%,44%,50%,92%,100%{transform:none}47%,96%{transform:scaleY(.08)}}
""" + '\n'.join(f'.float{k}{{--k1:{a};--k2:{b};--ko:{c}}}' for k, a, b, c in _C) + f"\n.float.kf-thorn{{--ki:{_thorn}}}.float.poison-f{{--ki:{_drop('#8bdc34', '#17330a')}}}.float.burn-f{{--ki:{_flame}}}.float.bleed-f{{--ki:{_drop('#ee3148', '#3c0410')}}}.float.dbvir-f{{--ki:{_drop('#c064dc', '#2c0838')}}}"
s = s.replace('</head>', '<style>' + _css + '</style></head>', 1)
_i = s.rfind('</body>'); s = s[:_i] + '<script>\n' + open('/home/claude/ev2/c30/kampffx.js', encoding='utf-8').read() + '\n</script>' + s[_i:]
