# Wird von tests/runner/one.sh per PYTHONPATH geladen: aeltere Tests kennen die Tutorial-Frage beim ersten Start nicht (TUT_ENABLED seit 0.9.13).
# Jede neue Browser-Seite gilt deshalb als "Tutorial schon gefragt". Tutorial-Tests laufen mit NOTUT=0 unveraendert.
# Nur schreiben, nie vorher lesen: ein getItem an dieser Stelle laesst Chrome beim Neuladen den ganzen localStorage verlieren (Speichertests).
import os
if os.environ.get('NOTUT', '1') == '1':
    try:
        from playwright.async_api import Browser
        JS = "try{ localStorage.setItem('dc-tips', JSON.stringify({v:1, seen:[], intro:[], tutAsked:true, tutDone:true})); }catch(e){}"
        def wrap(name):
            f = getattr(Browser, name)
            async def g(self, *a, **k):
                r = await f(self, *a, **k); await r.add_init_script(JS); return r
            setattr(Browser, name, g)
        wrap('new_context'); wrap('new_page')
    except Exception:
        pass
