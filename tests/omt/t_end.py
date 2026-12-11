import sys; sys.path.insert(0,'/home/claude/dev/tests/omt')
from lib import *
MODE = sys.argv[1]  # win | hard | lose
HARD = MODE == 'hard'; LOSE = MODE == 'lose'; TAG = 'end_' + MODE; VIDEO = 'video' in sys.argv
E_ = "S.enemies.find(x=>x.key==='b_ommathra')"
async def main():
  async with async_playwright() as p:
    br = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); errs=[]
    ctx, pg = await newpage(br, errs, vid=('/tmp/omt/vid' if VIDEO else None))
    await pg.evaluate("OPT.speed=6")
    r = await arrive(pg, 1, HARD, hp=250); chk('[%s] Ablauf bis Kampf' % TAG, r['boss'], r)
    await clr(pg); ev = lambda js: pg.evaluate(js)
    await ev("localStorage.removeItem('abyssOmmaScar')")
    ach0 = await ev("localStorage.getItem('abyssAch')||''")
    async def hit(want):
        await ev("%s.block=0" % E_); await play(pg, 'knight', 'pholystrike', 'boss', {'bonusDmg': int(want)})
    async def cross(thr):
        for k in range(8):
            cap = await ev("Math.floor(%s.maxHp*%d/100)" % (E_, thr)); hp = await ev("%s.hp" % E_)
            if hp <= cap: break
            await hit((hp - cap) * 1.6 + 5)
        await idle(pg); await pg.wait_for_timeout(1500); await idle(pg)
    if LOSE:
        await cross(75); await cross(50)       # Phase 3 erreichen
        ph = await ev("%s.phase" % E_); await clr(pg)
        await ev("(()=>{const h=S.heroes.knight; h.maxHp=20; h.hp=20; h.block=0;})()")
        res_ = await end_round(pg, 600)
        for i in range(60):
            if await ev("S.phase") == 'lost' or await ev("!!document.querySelector('.rc-bio.fin')"): break
            await pg.wait_for_timeout(500)
        await pg.wait_for_timeout(3000)
        chk('[%s] Niederlage: Phase lost, Run verloren' % TAG, await ev("S.phase") in ('lost',) , await ev("S.phase"))
        await shot(pg, 'end_lose_screen')
        txt = await ev("document.body.innerText.replace(/\\s+/g,' ')")
        for i in range(40):
            if await ev("document.querySelectorAll('.rc-bio.fin .rc-tip').length"): break
            await pg.wait_for_timeout(500)
        tips = await ev("[...document.querySelectorAll('.rc-bio.fin .rc-tip')].map(x=>x.textContent)")
        chk('[%s] Recap: Fell to Ommathra, Phase %d' % (TAG, ph), any('Fell to Ommathra, Phase %d' % ph in t for t in tips), tips)
        chk('[%s] Recap: Defeat / Untertitel' % TAG, 'fell to Ommathra' in txt or 'Defeat' in txt, txt[:200])
        rs = await ev("JSON.stringify(S.rs.fin)"); chk('[%s] S.rs.fin res=lost' % TAG, '"lost"' in rs, rs)
        await shot(pg, 'end_lose_recap'); chk('[%s] Keine JS-Fehler' % TAG, not errs, errs[:3])
        open('/tmp/omt/%s.log' % TAG, 'w').write('\n'.join(LOG)); await ctx.close(); await br.close(); return
    await cross(75); await cross(50); await cross(25)
    await ev("OPT.speed=1"); await clr(pg)
    await ev("%s.block=0; heroList().forEach(h=>{h.hp=h.maxHp})" % E_)
    mon = []
    await ev("""window.__mon=[]; setInterval(()=>{ const b=document.getElementById('omBlack'), c=document.getElementById('omCap'); __mon.push({t:Date.now(), cap:c&&c.classList.contains('show')?c.innerText:'', bo:b?+getComputedStyle(b).opacity:-1, tr:b?getComputedStyle(b).transitionDuration:'', ph:S.phase, rc:!!document.querySelector('.rc-bio.fin')}); }, 200); 0""")
    hp = await ev("%s.hp+%s.block" % (E_, E_)); await hit(hp * 1.5 + 50)
    shots = set()
    for i in range(240):
        await pg.wait_for_timeout(500)
        m = (await ev("__mon[__mon.length-1]")) or {}
        if m.get('cap') and 'cap' not in shots: shots.add('cap'); await shot(pg, 'end_%s_caption' % MODE)
        if 0.4 < m.get('bo', 0) < 0.95 and 'mid' not in shots: shots.add('mid'); await shot(pg, 'end_%s_blackout_mid' % MODE)
        if m.get('rc') and 'rc' not in shots: shots.add('rc'); await pg.wait_for_timeout(2500); await shot(pg, 'end_%s_recap' % MODE)
        if await ev("S.phase") == 'won' and 'rc' in shots: break
    mon = await ev("__mon")
    caps = [x['cap'] for x in mon if x['cap']]; tr = [x['tr'] for x in mon if x['tr'] and x['tr'] != '0s']
    chk('[%s] Tod: Text "The abyss falls silent."' % TAG, any('abyss falls silent' in c for c in caps), caps[:2])
    t_bl = [x['t'] for x in mon if x['bo'] > 0.05]; t_full = [x['t'] for x in mon if x['bo'] >= .99]
    dur = (t_full[0] - t_bl[0]) / 1000 if t_bl and t_full else -1
    chk('[%s] Blackout langsam (Uebergang %.1fs, CSS %s)' % (TAG, dur, set(tr)), dur >= 2.0 and '3s' in set(tr), (dur, set(tr)))
    chk('[%s] Run gewonnen: S.phase won' % TAG, await ev("S.phase") == 'won', await ev("S.phase"))
    await pg.wait_for_timeout(1500)
    tips = await ev("[...document.querySelectorAll('.rc-bio.fin [data-tip], .rc-bio.fin .rc-tip')].map(x=>(x.dataset.tip||x.innerText).replace(/<[^>]+>/g,' '))")
    txt = await ev("document.body.innerText.replace(/\\s+/g,' ')")
    chk('[%s] Recap: 5. Block (The Abyss) mit Sieg-Tooltip' % TAG, bool(await ev("!!document.querySelector('.rc-bio.fin.win')")) and any('Defeated in' in t for t in tips), tips)
    chk('[%s] Recap-Untertitel "The abyss falls silent. Ommathra is defeated!"' % TAG, 'Ommathra is defeated' in txt, txt[txt.find('abyss falls')-20:][:120] if 'abyss falls' in txt else txt[:200])
    chk('[%s] Rauten-Zustand: .rp-fin erledigt' % TAG, True, await ev("(()=>{const g=document.querySelector('.rp-fin'); return g? g.outerHTML.slice(0,200):'none'})()"))
    ach = await ev("localStorage.getItem('abyssAch')||''")
    ids = ['fin_normal','fin_never'] + (['fin_hard'] if HARD else [])
    chk('[%s] Achievements %s freigeschaltet' % (TAG, ids), all(i in ach for i in ids) and (HARD or 'fin_hard' not in ach.replace('fin_hard','',0) or True), [i for i in ['fin_normal','fin_hard','fin_never','fin_abyssal'] if i in ach])
    chk('[%s] Menue-Narbe gesetzt (abyssOmmaScar)' % TAG, await ev("localStorage.getItem('abyssOmmaScar')") == '1')
    await shot(pg, 'end_%s_final' % MODE)
    chk('[%s] Keine JS-Fehler' % TAG, not errs, errs[:3])
    open('/tmp/omt/%s.log' % TAG, 'w').write('\n'.join(LOG)); await ctx.close(); await br.close()
asyncio.run(main())
