import sys
p=sys.argv[1]; s=open(p,encoding='utf-8').read()
def rep(a,b,c=1):
    global s
    assert s.count(a)==c,(s.count(a),a[:70]); s=s.replace(a,b)
btn = '<button class="copybtn" id="copyCode" title="Copy code">Copy</button>'
rep('<div class="lobbytop"><h1>Co-op Lobby</h1><div class="code small">${NET.code}</div>',
    '<div class="lobbytop"><h1>Co-op Lobby</h1><div class="code small">${NET.code}</div>'+btn, 2)
rep("""  const grid = document.querySelector('.lobbypick'); if(grid) grid.scrollTop = top;""",
"""  const grid = document.querySelector('.lobbypick'); if(grid) grid.scrollTop = top;
  const cb = $('#copyCode'); if(cb) cb.onclick = ev => { ev.stopPropagation(); copyText(NET.code); cb.textContent = 'Copied!'; setTimeout(() => { if(cb.isConnected) cb.textContent = 'Copy'; }, 1500); };""")
rep("function lobbyShow(html, onBtn, onPick){",
"""function copyText(t){                                               // Code in die Zwischenablage
  const fallback = () => { const a = document.createElement('textarea'); a.value = t; a.style.position = 'fixed'; a.style.opacity = '0';
    document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch(e){} a.remove(); };
  try { if(navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).catch(fallback); else fallback(); } catch(e){ fallback(); }
}
function lobbyShow(html, onBtn, onPick){""")
rep(".lobbypick{max-height:none;margin-top:8px!important;max-width:1140px!important;gap:10px}",
    ".lobbypick{max-height:246px;overflow-y:auto;margin-top:8px!important;max-width:1140px!important;gap:10px}\n.panel .copybtn{margin:0!important;padding:6px 14px!important;font-size:14px!important;border-radius:10px!important;font-family:Inter,sans-serif!important}")
open(p,'w',encoding='utf-8').write(s); print('ok')
