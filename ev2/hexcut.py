# 26.12. (Nutzer): Hexe sind in jedem Entfernen erlaubt, auch bei Mindestgroesse des Decks (c3Cut in ko.js). Pfandleihe, Tausch und Kopierer bleiben unveraendert
import re as _re2
def _cut(rx, neu, n=1):
    global s
    k = len(_re2.findall(rx, s)); assert k == n, (rx, k); s = _re2.sub(rx, neu, s)
_cut(r"(\|\| !c \|\|[^;{}\n]{0,160}h\.gold < removeCost\(h\) \|\| )c3DeckLen\(h\) <= MIN_DECK\) return;", r"\1!c3Cut(h, c)) return;")                      # nach dem Kampf (Inventar), Kern
_cut(r"(const evRemoveCard = [^;]{0,60};[^;{}]{0,200}\|\| )c3DeckLen\(h\) <= MIN_DECK\) return null;", r"\1!c3Cut(h, c)) return null;")                  # Events, Sanctum, Recycler
_cut(r"(const canRemove = [^;\n]{0,90}&& )c3DeckLen\(h\) > MIN_DECK;", r"\1c3Cut(h);")
_cut(r"('Already removed a card after this fight' : )c3DeckLen\(h\) <= MIN_DECK", r"\1!c3Cut(h)")
_cut(r"(gsMode === 'remove'\)\{ ok = canRemove)( && [^;]{0,90}; why = )", r"\1 && c3Cut(h, c)\2!c3Cut(h, c) ? `The deck needs more than ${MIN_DECK} cards` : ")
_cut(r"(id:'(?:prune|sacrifice)'[^\n]{0,220}off:h => )c3DeckLen\(h\) <= MIN_DECK", r"\1!c3Cut(h)", 2)
_cut(r"if\(c3DeckLen\(h\) > MIN_DECK\)( \(ev\.pend\[h\.id\] = ev\.pend\[h\.id\] \|\| \[\]\)\.push\(\{kind:'remove'\}\))", r"if(c3Cut(h))\1")
_cut(r"(o\.id === 'sacrifice'\)\{ const c = pick\(h\.deck\.filter\(x => )", r"\1c3Cut(h, x) && ")
_cut(r"if\(c3DeckLen\(s\) > MIN_DECK\)(\{ const c = pick\(s\.deck\.filter\(x => )", r"if(c3Cut(s))\1c3Cut(s, x) && ")
_cut(r"(const ok = c\.kind === 'upgrade' \? canUpgrade\(card\) : c\.kind === 'foil' \? !card\.foil : )true;", r"\1c.kind === 'remove' || c.kind === 'prune' ? !cardD(card).punchCard && !cardD(card).noRemove && c3Cut(h, card) : true;")
_cut(r"(\$\{c\.kind === 'foil' \? 'Already Foil' : )'Already upgraded'\}", r"\1c.kind === 'remove' || c.kind === 'prune' ? 'Cannot be removed' : 'Already upgraded'}")
