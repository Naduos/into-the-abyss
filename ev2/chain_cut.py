# Chainweaver-Rework 15.12.: alte Soulbind-/Link-Mechanik vollstaendig entfernt ("Ersetzen heisst loeschen").
# Wird von c30.py VOR dem Einfuegen der c30-Module ausgefuehrt (s = nur Grundtext). Neue Mechanik: c30/chain_core.js (Register S.sb).
# Entfernt: activeLinks, linkHue, linkPartner, linkCards, soulLinkTrigger, c.link / c.resonant, S.links, Surge-Block in stats,
# perLink/perLinkBlock/resonateAll/link/linkBlock/linkResonant (Karten-Felder, Texte), Tether-/Anchor-/Resonance-Gem-Altwirkung,
# Link-Zweige in pickEligible/pickCount/autoPick/soulEffects/soulPickDispatch/soulHud, Link-Badge/-Ghost/-HUD und CSS.
# Imprint-/Amplify-Teile (Runebinder) bleiben unberuehrt (anderer Agent).
import re as _cre
_CW_LOG = []
def _cw_cut(a, b, repl='', opt=False, incl_b=False):
    """Text von a (einschliesslich) bis b (ausschliesslich bzw. einschliesslich) ersetzen."""
    global s
    i = s.find(a)
    if i < 0 or s.count(a) != 1:
        if opt: _CW_LOG.append('uebersprungen (a): ' + a[:50]); return
        raise AssertionError(('chain_cut a', a[:70], s.count(a)))
    j = s.find(b, i + len(a))
    if j < 0:
        if opt: _CW_LOG.append('uebersprungen (b): ' + b[:50]); return
        raise AssertionError(('chain_cut b', b[:70]))
    s = s[:i] + repl + s[j + (len(b) if incl_b else 0):]
def _cw_r(a, b, opt=False):
    global s
    c = s.count(a)
    if c != 1:
        if opt and c == 0: _CW_LOG.append('uebersprungen: ' + a[:50]); return
        raise AssertionError(('chain_cut r', a[:70], c))
    s = s.replace(a, b)

# ---- stats(): Felder, perLink, Surge, Gem-Altwirkung ----
_cw_r("    link:d.link||0, linkResonant:!!d.linkResonant, imprint:d.imprint||null,", "    imprint:d.imprint||null,")
_cw_r("    amplify:!!d.amplify, linkBlock:d.linkBlock||0, craft:d.craft||null,", "    amplify:!!d.amplify, craft:d.craft||null,")
_cw_r("  if(d.perLink) s.dmg += d.perLink * activeLinks();\n  if(d.perLinkBlock) s.blockAll += d.perLinkBlock * activeLinks();\n", "")
_cw_cut("  if(c.resonant && c.link){\n    const m = v => Math.round(v * SURGE_MULT);", "  if(d.punchCard){", "")
_cw_r("'perLink','perLinkBlock',", "", opt=True)
_cw_r("  if(s.link) L.push(`<b class=\"crit\">Soulbind</b>", "  if(false) L.push(`", opt=True)   # Zeile bleibt als Text, wird unten ganz entfernt
_cw_cut("  if(false) L.push(`", "  if(s.imprint){\n    const b = imprintBonus", "", opt=True)
_cw_r("  if(d.perLink) L.push(`<b>+${d.perLink}</b> damage per active Soulbind.`);\n  if(d.perLinkBlock) L.push(`<b>+${d.perLinkBlock}</b> Block per active Soulbind.`);\n", "")
_cw_r("  if(s.resonateAll) L.push('All linked cards in your team\\'s hands start <b class=\"crit\">Resonating</b>.');\n", "")
_cw_r("    case 'linkgem':    s.block += t * f; if(t >= 3) s.resonateAll = true; break;\n", "")
_cw_r("    case 'tethergem':  s.link = (s.link || 0) + f; s._tetN = (s._tetN || 0) + f; break;\n", "")
_cw_r("    case 'anchorgem':  s._anchor = 1; s.linkBlock = (s.linkBlock || 0) + 3 * f; break;   // Anchor: Grund-Soulbind sichern, Auswertung nach allen Steinen (reihenfolgeunabhaengig)\n", "")
_cw_r("  if(s._anchor){ if((s.link || 0) - (s._tetN || 0) < 1) s.link = (s.link || 0) + 1; }   // Anchor ohne eigenes Soulbind: 1 Paar, Tether kommt dazu (Reihenfolge egal)\n  delete s._anchor; delete s._tetN;\n", "")
_cw_r("  tethergem: {name:'Tether',         spec:'chainweaver',  minTier:3, color:'#5ae0d0', adj:'Tethered',    fx:() => 'Soulbind 1 more pair of cards'},\n", "")
_cw_r("  anchorgem: {name:'Anchor',         spec:'chainweaver',  minTier:5, color:'#3aa8a0', adj:'Anchored',    fx:() => 'Soulbind: both linked heroes gain 3 Block'},\n", "")
_cw_r("const LINK_HUES = ['#5ff0e0','#ff7ad9','#ffd24a','#8aff6a','#7aa8ff','#ff9a4a'];\nconst SURGE_MULT = 1.5;\n", "")
_cw_r(" resonateAll:!!d.resonateAll,", "")
# ---- Hilfsfunktionen ----
_cw_r("const activeLinks = () => inCombat() && S.links ? Object.keys(S.links).length : 0;\n", "")
_cw_cut("const linkHue = c => c.link && S.links", "const imprintBonus", "")
_cw_cut("function linkCards(c1, c2, resonant){", "const GIFT_BY_SPEC", "", opt=True)
_cw_r("  if(s.link) return hands.filter(o => !o.c.link && !CARDS[o.c.key].unplayable && !o.c.tmp);\n", "")
_cw_r("const pickCount = s => s.link ? s.link * 2 : s.imprint", "const pickCount = s => s.imprint")
_cw_cut("  if(s.link){\n    const out = [];", "  const t = s.imprint ? s.imprint.type : null;", "")
_cw_r("  if(s.link || s.imprint || s.amplify){\n    let ids", "  if(s.imprint || s.amplify){\n    let ids")
_cw_cut("    if(s.link){\n      for(let p = 0; p + 1 < chosen.length; p += 2){", "    if(s.imprint){\n      const bonus", "")
_cw_cut("  if(s.resonateAll){\n    let n = 0;", "  if(s.craft) craftCards(h, s.craft, target);", "")
_cw_cut("async function soulLinkTrigger(h, c, wasResonant){", "function kinship(c){", "")
_cw_r("for(const c of h.deck){ delete c.link; delete c.resonant; if(c.imprints)", "for(const c of h.deck){ if(c.imprints)")
# soulHud: nur Imprints
_cw_cut("  const linked = hand.filter(c => c.link && S.links && S.links[c.link]);\n  const res = linked.filter(c => c.resonant).length;\n", "  const imp = hand.filter(", "")
_cw_r("  if(!linked.length && !imp){ box.innerHTML = ''; return; }", "  if(!imp){ box.innerHTML = ''; return; }")
_cw_cut("  if(linked.length){\n    const dots = linked.map", "  if(imp) html += `<div class=\"sh-imp\"", "")
# soulPickDispatch: nur Imprint
_cw_r("need = Math.min(pickCount(s), s.link ? Math.floor(el.length / 2) * 2 : el.length);", "need = Math.min(pickCount(s), el.length);")
_cw_r("  const what = s.link ? `Soulbind: pick ${need} cards${s.link > 1 ? ' (pairs: 1+2, 3+4)' : ''} – from different heroes if you can`\n             : s.amplify ?", "  const what = s.amplify ?")
_cw_r("${s.link ? (k % 2 ? 'B' : 'A') + (Math.floor(k / 2) + 1) : k + 1}", "${k + 1}")
_cw_cut("          if(s.link && sel.length % 2 === 1){", "          sel.push(y.id); render();", "")
# Karten-Rendering: Badge, Ghost
_cw_cut("  if(c.link && S.links && S.links[c.link]){                             // Soulbind: farbiger Rahmen + Kettensymbol", "  if(c.imprints && c.imprints.length){                                  // Imprints: farbige Marken", "")
_cw_r("if(c.link) showLinkGhost(el, c); showKeywords(el, c); });", "showKeywords(el, c); });")
_cw_r(" if(el._card.link) showLinkGhost(el, el._card); }", " }", opt=True)
_cw_cut("function showLinkGhost(el, c){", "function deselect(){", "", opt=True)
_cw_r("  if(s.link || c.link || s.resonateAll) add('Soulbind (Soulbinder)');\n", "")
_cw_r("if(st && (st.link || st.imprint || st.amplify)) return soulPickDispatch", "if(st && (st.imprint || st.amplify)) return soulPickDispatch")
# playCardInner / Kampfstart / Kampfende
_cw_r("  const wasResonant = !!(c.resonant && c.link);\n", "")
_cw_r("await soulLinkTrigger(h, c, wasResonant); kinship(c);", "kinship(c);")
_cw_r("  S.links = {}; S.linkSeq = 0; S.actor = null;", "  S.actor = null;")
_cw_r("lastingEtch(); S.links = {};", "lastingEtch();")
# CSS
_cw_cut(".card.linked.resonant{animation:resoPulse", ".linkbadge i{font-style:normal;color:#fff}", "", opt=True)
s = _cre.sub(r"\.linkbadge i\{[^}]*\}\n", "", s)
s = _cre.sub(r"@keyframes resoPulse\{[^\n]*\n", "", s)
s = _cre.sub(r"\.sh-link,\.sh-imp\{", ".sh-imp{", s)
s = _cre.sub(r"\.sh-link i\{[^\n]*\n", "", s)
s = _cre.sub(r"\.sh-link\.res\{[^\n]*\n", "", s)
s = _cre.sub(r"@keyframes resoHud\{[^\n]*\n", "", s)
print('chain_cut ok', len(_CW_LOG), 'optional uebersprungen', _CW_LOG[:6])
