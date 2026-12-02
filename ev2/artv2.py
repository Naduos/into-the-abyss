# Neue Kartenbilder (02.12.): alle Dateien ev2/artv2/*.js werden ans Ende des Hauptskripts gehängt.
# Jede Datei setzt ART_V2[key] = '<svg-Inhalt 54x54>'; artv2_apply() überschreibt CARD_ART/SVG für diese Karten.
import re as _re, os as _os
_AD = '/home/claude/ev2/artv2/'
_af = sorted(f for f in (_os.listdir(_AD) if _os.path.isdir(_AD) else []) if f.endswith('.js'))
if _af:
    _aj = "const ART_V2 = {};\n" + '\n'.join(open(_AD + f).read() for f in _af) + r"""
(function artv2_apply(){ for(const k in ART_V2){ if(!CARDS[k]) continue; CARD_ART[k] = ART_V2[k]; SVG['card_' + k] = `<svg width="54" height="54" viewBox="0 0 54 54">${ART_V2[k]}</svg>`; if(typeof CARDS[k].art === 'function') delete CARDS[k].art; } })();
"""
    _ascr = max(_re.finditer(r'<script>([\s\S]*?)</script>', s), key=lambda m: len(m.group(1)))
    s = s[:_ascr.end(1)] + '\n/* === ART V2 (02.12.) === */\n' + _aj + '\n' + s[_ascr.end(1):]
