"""Vergleichsfassungen ohne Kartenanimationen (CANIM): das Effektmodul c30/kampffx.js braucht CANIM beim Laden, deshalb bekommt die Fassung einen stummen Platzhalter."""
import re
def ohne(html):
    neu, n = re.subn(r'<script>\s*window\.KFX = .*?</script>', lambda m: '<script>window.KFX = new Proxy({}, {get:() => () => []});</script>', html, flags=re.S)
    assert n <= 1; return neu
