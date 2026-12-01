p='/home/claude/src/game.html'; s=open(p).read()
def rep(a,b,cnt=1):
    global s
    n=s.count(a); assert n==cnt,(n,a[:80]); s=s.replace(a,b)
rep("function rageFx(){", r"""/* Ziel-Pfeile beim Hover über die Absicht */
function showAtkArrows(e){
  hideAtkArrows();
  if(e.dead || !e.intent || !inCombat()) return;
  const it = e.intent;
  let list = it.dmg ? atkTargets(e, it) : (it.atk ? atkTargets(e, it) : []);
  const tx = tauntExtra(e); if(tx){ const tn = living().find(x => x.status.taunt); if(tn && !list.some(x => x[0] === tn)) list = [...list, [tn, 1]]; }
  if(!list.length) return;
  const st = $('#stage'), sr = st.getBoundingClientRect(), k = stageScale();
  const ctr = (el, dy) => { const r = (el.querySelector('.sprite') || el).getBoundingClientRect(); return [(r.left + r.width / 2 - sr.left) / k, (r.top + r.height * dy - sr.top) / k]; };
  const [x1, y1] = ctr(e.el, .35);
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.id = 'atkArrows'; svg.setAttribute('viewBox', '0 0 1280 720');
  let html = `<defs><marker id="ahead" markerWidth="5" markerHeight="5" refX="3.2" refY="2.5" orient="auto"><path d="M0 0 L5 2.5 L0 5Z" fill="#ff3a3a"/></marker></defs>`;
  list.forEach(([h, m], i) => {
    if(!h.el) return;
    const [x2, y2] = ctr(h.el, .4), mx = (x1 + x2) / 2, my = Math.min(y1, y2) - 90 - i * 18;
    html += `<path d="M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}" fill="none" stroke="#ff3a3a" stroke-width="${m === 1 ? 5 : 3}" ${m === 1 ? '' : 'stroke-dasharray="10 8"'} stroke-linecap="round" marker-end="url(#ahead)" opacity=".9"><animate attributeName="stroke-dashoffset" values="40;0" dur=".6s" repeatCount="indefinite"/></path>`;
    if(m !== 1) html += `<text x="${x2}" y="${y2 - 46}" text-anchor="middle" fill="#ff8a8a" font-size="16" font-weight="800" font-family="Inter,sans-serif">½</text>`;
  });
  svg.innerHTML = html; st.appendChild(svg);
}
function hideAtkArrows(){ const a = document.getElementById('atkArrows'); if(a) a.remove(); }
function rageFx(){""")
css = r"""
/* ---------- Biome ---------- */
.biomeLbl{font-size:22px;letter-spacing:1px;cursor:help;white-space:nowrap}
#atkArrows{position:absolute;left:0;top:0;width:1280px;height:720px;pointer-events:none;z-index:60;filter:drop-shadow(0 0 4px #000)}
.ip.atk svg{vertical-align:-3px}
.ragefx{position:absolute;left:50%;top:6px;pointer-events:none;z-index:8;animation:ragePop 1.7s ease-out forwards}
@keyframes ragePop{0%{transform:translate(-30%,10px) scale(.2) rotate(-20deg);opacity:0}20%{transform:translate(-30%,-10px) scale(1.25) rotate(8deg);opacity:1}35%{transform:translate(-30%,-12px) scale(.95) rotate(-4deg)}50%{transform:translate(-30%,-14px) scale(1.1) rotate(4deg)}80%{opacity:1}100%{transform:translate(-30%,-30px) scale(.8);opacity:0}}
#biomeIntro{position:absolute;inset:0;z-index:70;display:none;overflow:hidden;background:#000}
#biomeIntro.show{display:block;animation:biFade .8s ease-out}
@keyframes biFade{from{opacity:0}to{opacity:1}}
#biomeIntro .bi-bg{position:absolute;left:0;top:0;width:1280px;height:720px}
#biomeIntro .bi-shade{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 45%,rgba(0,0,0,.15),rgba(0,0,0,.65))}
#biomeIntro .bi-box{position:absolute;left:0;right:0;top:120px;text-align:center}
.bi-pre{font-family:Cinzel,serif;font-weight:800;letter-spacing:6px;color:#efe6ff;text-transform:uppercase;font-size:16px;text-shadow:0 2px 6px #000}
.bi-name{font-size:96px;margin:10px 0 6px;font-weight:400;animation:biName 1.4s ease-out}
@keyframes biName{from{letter-spacing:30px;opacity:0}to{letter-spacing:2px;opacity:1}}
.bi-sub{color:#fff;font-size:18px;font-style:italic;text-shadow:0 2px 6px #000;margin:0 0 26px}
.bi-go{font-family:Cinzel,serif;font-weight:800;font-size:22px;padding:12px 46px;border-radius:12px;border:2px solid #ffd770;background:linear-gradient(#e0b040,#a87a18);color:#2a1a00;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.6)}
.bi-go:hover{transform:translateY(-2px);filter:brightness(1.1)}
.bi-affix{display:inline-flex;gap:14px;align-items:center;margin-top:30px;max-width:620px;text-align:left;background:rgba(10,6,18,.78);border:2px solid #7a5aa8;border-radius:14px;padding:14px 20px}
.bi-affix b{display:block;font-family:Cinzel,serif;color:#ffcf6a;font-size:18px;margin-bottom:3px}.bi-affix span{color:#e8dcf0;font-size:14px}
.bi-ai svg{width:40px;height:40px}
#floor.bf-forest{background:linear-gradient(#3a5a24,#1e3014 60%,#12200c)!important}
#floor.bf-forest::before{background:linear-gradient(90deg,transparent,#6a9a3a 30%,#9ad05a 50%,#6a9a3a 70%,transparent)!important;box-shadow:0 0 14px #6a9a3a!important}
#floor.bf-mountain{background:linear-gradient(#5a6070,#30343e 60%,#1e2028)!important}
#floor.bf-mountain::before{background:linear-gradient(90deg,transparent,#a8b8d0 30%,#e8f0ff 50%,#a8b8d0 70%,transparent)!important;box-shadow:0 0 14px #a8b8d0!important}
#floor.bf-desert{background:linear-gradient(#c88a4a,#9a6230 60%,#6a4020)!important}
#floor.bf-desert::before{background:linear-gradient(90deg,transparent,#ffcf7a 30%,#fff0b0 50%,#ffcf7a 70%,transparent)!important;box-shadow:0 0 14px #ffcf7a!important}
</style>
</head>"""
rep("</style>\n</head>", css)
open(p,'w').write(s)
print('ok')
