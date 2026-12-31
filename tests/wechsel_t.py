#!/usr/bin/env python3
# Seitenwechsel (ev2/c30/wechsel.js, ev2/huelle): laeuft der Run nach dem Wechsel unveraendert weiter, solo und im Koop (Host und Gast wechseln unabhaengig voneinander, Verbindung bleibt)?
# Aufruf: GAME=<html> python3 tests/wechsel_t.py <solo|ip|code> [gruppe] [raeume]      ip = Verbindung ueber das Programm (nachgebildet), code = Koop per Code (PeerJS nachgebildet). Bot spielt, jede Wegwahl wechselt
import asyncio, os, sys, re, json, functools
print = functools.partial(print, flush=True)
from playwright.async_api import async_playwright
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H); from huelle_srv import start, REGEL
G = os.environ.get('GAME', '/home/claude/src/game.html'); ART = sys.argv[1] if len(sys.argv) > 1 else 'ip'; K = int(sys.argv[2]) if len(sys.argv) > 2 else 0; RM = int(sys.argv[3]) if len(sys.argv) > 3 else 8; DAUER = int(os.environ.get('DAUER', '95'))
BILD = os.environ.get('BILD'); BOT = open(os.path.join(H, '..', 'tools/sim_bot.js')).read()
# Programm (window.ipc) und PeerJS nachgebildet: alles laeuft ueber relay() zwischen den beiden Huellen
HUELLE = r"""if(location.host.startsWith('res.web')){ window.__ipcLog = []; const sag = o => document.dispatchEvent(new CustomEvent('message', {detail:JSON.stringify(o)})); window.__sag = sag; let verb = 0;
 window.ipc = {postMessage:s => { const m = JSON.parse(s); if(m.cmd !== 'alog') __ipcLog.push(m.cmd); if(m.cmd === 'ready') setTimeout(() => sag({type:'info', version:1, lan:'127.0.0.1'}), 5); else if(m.cmd === 'net_host' || m.cmd === 'net_join'){ verb = 1; setTimeout(() => sag({type:'net_ok'}), 20); } else if(m.cmd === 'net_leave'){ if(verb) window.relay(JSON.stringify({weg:1})); verb = 0; } else if(m.cmd === 'net_send') window.relay(JSON.stringify({ip:1, topic:m.topic, data:m.data})); }};
 const PE = {}; class Peer { constructor(id){ this.id = id || 'gast' + Math.random().toString(36).slice(2, 8); this.h = {}; PE[this.id] = this; setTimeout(() => this.los('open'), 20); } on(t, f){ (this.h[t] = this.h[t] || []).push(f); } los(t, x){ (this.h[t] || []).forEach(f => f(x)); }
   leitung(p){ const c = {peer:p, open:true, h:{}, on(t, f){ (this.h[t] = this.h[t] || []).push(f); }, los(t, x){ (this.h[t] || []).forEach(f => f(x)); }, send:x => window.relay(JSON.stringify({pe:'da', an:p, von:this.id, x})), close:() => { if(c.open){ c.open = false; window.relay(JSON.stringify({pe:'zu', an:p, von:this.id})); c.los('close'); } }}; (this.c = this.c || {})[p] = c; return c; }
   connect(id){ const c = this.leitung(id); window.relay(JSON.stringify({pe:'auf', an:id, von:this.id})); return c; } destroy(){ for(const c of Object.values(this.c || {})) c.close(); } } window.Peer = Peer;
 window.__recv = m => { if(m.weg) return sag({type:'peer_left', peer:window.__gegen}); if(m.ip) return sag({type:'net', topic:m.topic, data:m.data, peer:window.__gegen}); const p = PE[m.an]; if(!p) return; if(m.pe === 'auf'){ const c = p.leitung(m.von); window.relay(JSON.stringify({pe:'ja', an:m.von, von:p.id})); p.los('connection', c); setTimeout(() => c.los('open'), 1); } else { const c = p.c && p.c[m.von]; if(!c) return; if(m.pe === 'ja') c.los('open'); else if(m.pe === 'da') c.los('data', m.x); else { c.open = false; c.los('close'); } } }; }
 else { window.WX_TEST = {ab:AB, warte:500}; window.__allowNet = 0; }"""
SEED = "if(location.host.startsWith('res.web') && !localStorage.getItem('dc-tips')){ localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],off:true,tutAsked:true,tutDone:true})); localStorage.setItem('dc-options', JSON.stringify({name:NAME, speed:4, tips:0})); }"
SPIEL = r"""(rolle) => { window.__f = window.__f || []; addEventListener('error', e => __f.push(String(e.message).slice(0, 160))); if(window.__bot) return; window.__bot = 1; (0, eval)(BOTTEXT); 
  setInterval(() => { if(window.HUELLE && HUELLE.tot) return; try { document.querySelectorAll('#tipLayer .tipBub').forEach(e => e.remove()); for(const h of heroList()) if(!h.dead && h.hp < h.maxHp) h.hp = h.hp; } catch(e){} }, 200); }"""
SICHT = r'''() => { const L = {}; for(const e of document.body.querySelectorAll('*')){ if(e.closest('#achToasts, #toast, .toast, script, style, .gxfx, [aria-hidden=true], #rbFly, #whfxL') || (e.closest('#stage') && !e.closest('#roomScreen, #hud')) || !e.getClientRects().length || e instanceof SVGElement && e.tagName !== 'svg') continue; const c = getComputedStyle(e); if(c.visibility === 'hidden' || +c.opacity < .03) continue; { const r = e.getBoundingClientRect(); if(r.width < 3 || r.height < 3 || r.right < 0 || r.bottom < 0 || r.left > innerWidth || r.top > innerHeight) continue; } const t = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.data.trim()).join('').slice(0, 40), k = (e.id ? '#' + e.id : e.tagName.toLowerCase()) + '.' + String(e.className.baseVal === undefined ? e.className : e.className.baseVal).split(/\s+/).filter(Boolean).sort().join('.') + (t ? ' "' + t + '"' : '') + (e.id ? '' : ' @' + ((e.closest('[id]') || {}).id || '-')); L[k] = (L[k] || 0) + 1; } return L; }'''
def sichtdiff(a, b): return [f'{k}: {a.get(k, 0)} -> {b.get(k, 0)}' for k in sorted({*a, *b}) if a.get(k, 0) != b.get(k, 0)]
async def main():
  async with async_playwright() as p:
    port = start(G); b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--mute-audio', '--autoplay-policy=no-user-gesture-required', '--js-flags=--expose-gc', '--site-per-process', REGEL]); S = {}; err = []
    async def seite(name, gegen):
      c = await b.new_context(viewport={'width':1280, 'height':720}); g = await c.new_page(); S[name] = g
      async def relay(src, s, name=name): z = S.get('gast' if name == 'host' else 'host'); (asyncio.ensure_future(z.evaluate('m => window.__recv && __recv(m)', json.loads(s))) if z else None)
      await g.expose_binding('relay', relay); g.on('pageerror', lambda e: err.append(name + ': ' + str(e)[:200])); g.on('console', lambda m: err.append(name + ' konsole: ' + m.text[:220]) if m.type == 'error' and 'ERR_' not in m.text and '404' not in m.text else None)
      await g.add_init_script(f"window.__gegen='{gegen}';" + SEED.replace('NAME', "'Anna'" if name == 'host' else "'Ben'") + HUELLE.replace('AB', '1e12')); await g.goto(f'http://res.web:{port}/index.html'); return g
    async def dran(name):
      g = S[name]; n = await g.evaluate('HU.aktiv')
      for _ in range(100):
        f = next((f for f in g.frames if f'res.g{n}' in f.url), None)
        if f:
          try:
            if await f.evaluate("typeof S !== 'undefined' && typeof WECHSEL !== 'undefined' && !HUELLE.neu && document.readyState === 'complete'"): return f
          except Exception: pass
        await asyncio.sleep(.1); n = await g.evaluate('HU.aktiv')
      raise SystemExit(name + ': kein Rahmen bereit, Protokoll ' + json.dumps(await g.evaluate('HU.log')))
    await seite('host', 'ip2')
    if ART != 'solo': await seite('gast', 'ip1')
    h = await dran('host'); print('Koepfe:', await h.evaluate("[!!window.HUELLE, WECHSEL.an, GODOT, localStorage.getItem('dc-options')]"))
    await h.evaluate("""k => { const alle = Object.keys(HEROES), party = [0, 1, 2, 3].map(i => alle[(k * 4 + i) % alle.length]).filter((x, i, a) => a.indexOf(x) === i), specs = Object.fromEntries(party.map(x => [x, SPECS[x][Math.floor(k * 4 / alle.length) % SPECS[x].length].id])); NET.isHost = false; S.mode = 'solo'; void dispatch({t:'start', seed:7 + k, roles:Object.fromEntries(party.map(x => [x, 'host'])), party, mode:'solo', specs}); }""", K)
    await asyncio.sleep(1.5)
    if ART != 'solo':
      await h.evaluate("void hostGame(true)"); await asyncio.sleep(.8); code = '127.0.0.1' if ART == 'ip' else await h.evaluate('NET.code'); g = await dran('gast')
      if ART == 'code': await h.evaluate("0")
      await g.evaluate("c => void joinGame(c)", code); await asyncio.sleep(3.5); print('Gast', await g.evaluate("[S.mode, S.runActive, NET.mySlot, S.phase]"), 'Host sieht', await h.evaluate("Object.values(NET.guests).map(x => x.slot + ' ' + x.name)"))
    for g in S.values(): await g.evaluate("window.__wx = 0")
    # Bot: spielt nur auf dem Host; der Gast stimmt auf der Karte mit ab. Auf jeder Karte warten, bis alle einmal gewechselt haben
    t0 = asyncio.get_event_loop().time(); tausch = {n:0 for n in S}; probl = []; raum = -1; verlauf = []; ms = {n:[] for n in S}; texte = {n:[] for n in S}; gleich = 0; ungleich = []; stimmen = []; sichtbar = []
    schritt = "() => { try { if(HUELLE.tot || busy() || qRunning || Q.length) return 0; botDigest(); const a = botStep(0); if(a) botApply(a); return 1; } catch(e){ return String(e).slice(0, 120); } }"
    bot = set()
    while asyncio.get_event_loop().time() - t0 < DAUER:
      try:
        F = {n: await dran(n) for n in S}
        for n, f in F.items():
          if not await f.evaluate("!!window.__bot"): await f.evaluate("t => { if(!window.__bot){ window.__bot = 1; (0, eval)(t); } }", BOT); await f.evaluate("window.__tempo = setInterval(() => { OPT.speed = 40; }, 50)"); bot.add((n, id(f)))
        s = await F['host'].evaluate("[S.room, S.phase, S.runActive, !!qRunning]")
        if not s[2] or (s[0] or 0) >= RM: break
        if s[1] == 'map' and s[0] != raum and not s[3]:
          raum = s[0]; await asyncio.sleep(.25)
          if ART != 'solo': await F['host'].evaluate("hostCommit({t:'assign', roles:{[S.party[1]]:'g1'}})"); await asyncio.sleep(.5)
          for n in S:
            for _ in range(150):
              if not await F[n].evaluate("[...document.querySelectorAll('.evofx, .gxl, .gx-hold')].some(e => e.childElementCount) ? 1 : 0"): break
              await F[n].evaluate("document.querySelectorAll('.evofx, .gxl').forEach(e => e.click())"); await asyncio.sleep(.1)
          vor = {n: await F[n].evaluate("() => { const t = c3SnapTake(); return {hash:t.hash, seq:NET.seq, exp:NET.expect, mode:S.mode, g:!!NET.g, gaeste:Object.keys(NET.guests || {}).length, me:NET.me, slot:NET.mySlot, S:JSON.stringify(t.S).length, titel:[...document.querySelectorAll('#roomScreen .door b')].map(e => e.textContent).join()}; }") for n in S}
          sv = {n: await F[n].evaluate(SICHT) for n in S}
          if BILD and raum == 1:
            for n in S: await S[n].screenshot(path=f'{BILD}/{n}_vor.png')
          for n in S: await F[n].evaluate("WECHSEL.ab = 0")
          for n in S:
            for _ in range(200):
              if await S[n].evaluate('HU.n') > tausch[n]: break
              await asyncio.sleep(.1)
            else: probl.append((raum, n, 'kein Wechsel', await S[n].evaluate('HU.log.slice(-6)'), await F[n].evaluate('[WECHSEL.stand, WECHSEL.grund, WECHSEL.log.slice(-4)]'))); continue
            tausch[n] += 1; f = await dran(n); await f.evaluate("WECHSEL.ab = 1e12"); nach = await f.evaluate("() => { const t = c3SnapTake(); return {hash:t.hash, seq:NET.seq, exp:NET.expect, mode:S.mode, g:!!NET.g, gaeste:Object.keys(NET.guests || {}).length, me:NET.me, slot:NET.mySlot, S:JSON.stringify(t.S).length, titel:[...document.querySelectorAll('#roomScreen .door b')].map(e => e.textContent).join()}; }")
            x = await f.evaluate("({ms:WECHSEL.ms, gleich:WECHSEL.gleich, anders:WECHSEL.anders, log:WECHSEL.log.slice(-1)[0]})"); ms[n].append(x['ms']); d = {k:(vor[n][k], nach[k]) for k in nach if vor[n][k] != nach[k]}
            await asyncio.sleep(.7); sd = sichtdiff(sv[n], await f.evaluate(SICHT))
            if sd: sichtbar.append((raum, n, sd))
            if d or not x['gleich']: ungleich.append((raum, n, d, x['anders']))
            else: gleich += 1
            if os.environ.get('LAUT'): print('   Raum', raum, n, x['ms'], 'ms', d, x['log'])
          if BILD and raum == 1:
            await asyncio.sleep(.5)
            for n in S: await S[n].screenshot(path=f'{BILD}/{n}_nach.png')
          if ART != 'solo':   # nach dem Wechsel: Stimme des Gasts muss beim Host ankommen, danach steuert wieder der Bot alles
            F = {n: await dran(n) for n in S}; st = await F['gast'].evaluate("() => { const t = S.mapOpts[S.mapOpts.length - 1]; if(S.mapOpts.length < 2) return null; dispatch({t:'mvote', h:S.party[1], type:t}); return t; }"); await asyncio.sleep(.6)
            if st: stimmen.append(await F['host'].evaluate("S.mapVote.g1") == st)
            if st and not stimmen[-1]: probl.append((raum, 'Stimme des Gasts kam nicht an', st, await F['host'].evaluate("JSON.stringify([S.mapVote, S.roles, Object.keys(NET.guests)])")))
            await F['host'].evaluate("hostCommit({t:'assign', roles:{[S.party[1]]:'host'}})"); await asyncio.sleep(.3)
          continue
        z = await F['host'].evaluate(schritt); await asyncio.sleep(.06)
        if os.environ.get('LAUT') and s[:2] != verlauf[-1:]: verlauf = [s[:2]]; print('  ', round(asyncio.get_event_loop().time() - t0, 1), s, z)
        if ART != 'solo' and int(asyncio.get_event_loop().time() * 4) % 8 == 0:
          v = [await F[n].evaluate("[NET.done || NET.seq, busy() || qRunning ? 0 : stateHash()]") for n in ('host', 'gast')]
          if v[0][1] and v[1][1] and v[0][0] == v[1][0] and v[0][1] != v[1][1]: probl.append((s, 'Pruefwert ungleich', v))
      except Exception as e:
        if any(q in str(e) for q in ('destroyed', 'detached', 'navigat', 'closed', 'before init')): await asyncio.sleep(.1); continue
        raise
    await asyncio.sleep(1.5); F = {n: await dran(n) for n in S}
    if ART == 'solo':   # nach dem Wechsel: Tasten kommen in der neuen Seite an, Neuladen (z. B. aus dem Rueckblick) und "Continue" gehen, danach klappt auch der naechste Wechsel
      f = F['host']; await f.evaluate("window.__tasten = []; addEventListener('keydown', e => __tasten.push(e.key), true)"); await S['host'].keyboard.press('F9'); t = await f.evaluate("[__tasten.join(), document.hasFocus()]")
      if not t[0] or not t[1]: probl.append(('Taste kam nicht an', t))
      v = await f.evaluate("(() => { achFlush(); metaFlush(); c3SaveNow(); return [S.room, JSON.stringify(localStorage.getItem('abyssAch') || '').length, Object.keys(localStorage).length]; })()"); await f.evaluate("window.__alt = 1; void setTimeout(() => location.reload(), 30)"); await asyncio.sleep(2)
      f = await dran('host'); alt = await f.evaluate("window.__alt || 0"); await asyncio.sleep(1.5); await f.evaluate("void c3ResumeRun()")
      for _ in range(120):
        if await f.evaluate("S.runActive && !C3SV.resuming && !FASTFWD && !qRunning"): break
        await asyncio.sleep(.1)
      await asyncio.sleep(.8); w = await f.evaluate("[S.room, JSON.stringify(localStorage.getItem('abyssAch') || '').length, Object.keys(localStorage).length, S.phase]"); print('  Taste', t, 'vor Neuladen', v, 'nach Continue', w, 'alte Seite noch da' if alt else '')
      if alt or w[0] != v[0] or w[1] < v[1]: probl.append(('Neuladen/Continue', v, w, alt))
      F = {n: await dran(n) for n in S}; s = await f.evaluate("[S.room, S.phase]")
    print(f'{ART} Gruppe {K}: Raum {s[0]} {s[1]}, gewechselt {tausch}, gleich {gleich}, ungleich {len(ungleich)}, Uebergabe ms {ms}, Stimmen angekommen {sum(stimmen)}/{len(stimmen)}'); [print('  UNGLEICH', str(u)[:600]) for u in ungleich[:6]]; [print('  PROBLEM', str(q)[:900]) for q in probl[:6]]
    [print('  SICHTBAR ANDERS', u[0], u[1], len(u[2]), ' | '.join(u[2])[:900]) for u in sichtbar[:6]]
    if ART != 'solo':
      e = [await F[n].evaluate("[NET.seq, NET.expect, S.room, S.phase, stateHash(), S.mode, !!NET.g]") for n in ('host', 'gast')]; print('  Ende Host', e[0], 'Gast', e[1]); 
      if e[0][4] != e[1][4]: probl.append('Ende ungleich')
      print('  Neuabgleich im Protokoll:', [await F[n].evaluate("ALOG.sess.l.filter(x => /desync|out of sync|resync|host left|player left|taking over the host/i.test(x)).slice(-4)") for n in S])
    print('  Speicher in der Huelle:', await S['host'].evaluate("Object.keys(localStorage).length + ' Eintraege, Slot ' + Math.round((localStorage.getItem('abyssSlot1') || '').length / 1024) + ' KB'"), 'Fehler', err[:5]); print('ERGEBNIS', 'alles ok' if gleich and not ungleich and not sichtbar and not probl and not err else 'FEHLER'); await b.close()
asyncio.run(main())
