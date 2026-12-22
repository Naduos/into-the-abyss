# Wird von tests/runner/one.sh per PYTHONPATH geladen: aeltere Tests kennen die Tutorial-Frage beim ersten Start nicht (TUT_ENABLED seit 0.9.13).
# Jede neue Browser-Seite gilt deshalb als "Tutorial schon gefragt". Tutorial-Tests laufen mit NOTUT=0 unveraendert.
# Bewusst KEIN Init-Skript: greift eines auf localStorage zu, verliert Chrome beim spaeteren Neuladen manchmal den ganzen Speicher
# (gemessen 4 von 6 Laeufen, ohne 0 von 5). Stattdessen nach dem ersten Laden schreiben und einmal neu laden.
import os
if os.environ.get('NOTUT', '1') == '1':
    try:
        from playwright.async_api import Page
        JS = "() => { try{ if(localStorage.getItem('dc-tips')) return false; localStorage.setItem('dc-tips', JSON.stringify({v:1, seen:[], intro:[], tutAsked:true, tutDone:true})); return true; }catch(e){ return false; } }"
        _goto = Page.goto
        async def goto(self, url, **k):
            r = await _goto(self, url, **k)
            if str(url).startswith('file:') and not getattr(self, '_tut_ok', False):
                self._tut_ok = True
                await self.evaluate(JS); r = await _goto(self, url, **k)
            return r
        Page.goto = goto
    except Exception:
        pass
