import sys; sys.path.insert(0,'/home/claude/dev/tests/omt')
src=open('/home/claude/dev/tests/omt/t_resume2.py').read()
exec(src[:src.index('async def main')])
async def boot_nofin(br, errs):
    ctx = await br.new_context(viewport={'width':1280,'height':720}); pg = await ctx.new_page()
    pg.on('pageerror', lambda e: errs.append('PE ' + str(e)[:200]))
    pg.on('console', lambda m: errs.append('C: ' + m.text[:200]) if m.type == 'error' and 'ERR_FAILED' not in m.text and 'Failed to load' not in m.text else None)
    await pg.add_init_script(INIT + "window.__peer='host'; localStorage.removeItem('abyssFin');")
    await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file://' + GAME, timeout=90000); await pg.wait_for_timeout(1500); return pg
async def main():
  async with async_playwright() as p:
    br = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); errs=[]
    for room, label in ((10, 'Raum 10'), (40, 'Raum 40')):
        pg = await boot_nofin(br, errs); ev = lambda js: pg.evaluate(js)
        await ev("OPT.speed=6; c3SlotUse(1)")
        chk(f'[{label}] FIN_ON aus', await ev("FIN_ON")==False and await ev("localStorage.getItem('abyssFin')")==None)
        party, specs = PARTIES[2]
        await ev("dispatch({t:'start', seed:7, roles:Object.fromEntries(%s.map(i=>[i,'host'])), party:%s, specs:%s, mode:'solo'})" % (json.dumps(party), json.dumps(party), json.dumps(specs)))
        await drive(pg, "S.phase==='map' && !busy()"); await idle(pg)
        bio = {10:('forest',0), 40:('citadel',3)}[room]
        await ev("(()=>{ S.room=%d; S.biome='%s'; S.biomeIdx=%d; S.biomeFor=%d; heroList().forEach(h=>{ h.maxHp=9000; h.hp=9000; h.deck.forEach(c=>{ c.bonusDmg=300; }); }); })()" % (room-1, bio[0], bio[1], room-10 if room>10 else 0))
        await ev("S.mapOpts=['boss']; C3SV.snapRoom=null; dispatch({t:'room', type:'boss', h:S.party.filter(mine)[0]})"); await pg.wait_for_timeout(800)
        ok = await drive(pg, "S.phase==='won' || S.phase==='deeper' || S.phase==='lost' || (S.room>=%d && (S.phase==='map'||S.phase==='biome'))" % (room+ (0 if room==40 else 1)), 900); await idle(pg); await pg.wait_for_timeout(3000)
        ph = await ev("S.phase"); print(label, 'Phase', ph, 'room', await ev("S.room"))
        if room == 40:
            chk('[Raum 40] endet mit Sieg (won), keine Abstimmung/Sanctum', ph=='won', ph)
            t = await ev("document.body.innerText.replace(/\\s+/g,' ')"); chk('[Raum 40] Siegbildschirm ohne Endboss-Text', 'VICTORY' in t.upper() and 'Ommathra' not in t and 'Abyss falls silent' not in t, t[:0] or ('VICTORY' in t.upper(), 'Ommathra' in t))
            chk('[Raum 40] Recap: kein 5. Block The Abyss', await ev("document.querySelectorAll('.rc-bio.fin').length")==0)
            await pg.screenshot(path='/tmp/p12_nofin_win.png')
        else:
            chk('[Raum 10] keine Abstimmung nach Raum 10', ph!='deeper', ph)
        tr = await ev("({rp:document.querySelectorAll('.rp-fin,.finbar,.rp-sanct').length, om:[...document.querySelectorAll('[class*=omma],[id*=omma]')].length, ls:Object.keys(localStorage).filter(k=>/abyssFin|Omma|Scar/i.test(k)), echo:typeof OMECHO!=='undefined'&&OMECHO&&OMECHO.echoes?OMECHO.echoes().length:0, fin:typeof S.fin})")
        chk(f'[{label}] keine Endboss-Spuren (Rauten, Ommathra-Elemente, Speicher)', tr['rp']==0 and tr['om']==0 and not tr['ls'] and tr['echo']==0, tr)
        await pg.context.close()
    # Hauptmenue ohne Flag
    pg = await boot_nofin(br, errs)
    mt = await pg.evaluate("document.body.innerText.replace(/\\s+/g,' ')"); chk('Hauptmenue ohne Narbe/Abyss-Eintrag', 'Ommathra' not in mt and not await pg.evaluate("document.querySelector('.mm2-scar,.omscar,[class*=scar]')"), mt[:120])
    await pg.screenshot(path='/tmp/p12_nofin_menu.png')
    chk('Keine JS-Fehler', not errs, errs[:3]); await br.close()
asyncio.run(main())
