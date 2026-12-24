#!/usr/bin/env python3
"""Druid: jede Karte aus jeder Gestalt. Uhr von Hand, ein Browser zur Zeit.
usage: GAME=/tmp/x/g.html python3 tests/druid_spirit_t.py wirkung|folgen|bild <Gestalt|alle> [--karten a,b] [--v] [--roh aus.json] [--bogen Ordner]
  wirkung  alle Druid-Karten (Pool, Spirit-, Primal- und Gabenkarten, gemeinsame Mage-Karten), normal und Upgrade, in zwei Lagen: A ruhig, B mit Bedingungen (Mitheld unter 50 %, Spirit in diesem Zug schon
           gewechselt, Gift und Weak auf den Gegnern, Schwaechungen auf den Helden). Verglichen mit der Tabelle SOLL (von Hand aus dem Kartentext), dazu Kartenwahl und Wechsel in den schon aktiven Spirit
  folgen   Kartenwahl aus jeder Gestalt in jede andere, Primal Calling je Wahl, Spirit Bond, Conduit, Communion, Raben-Passiv, White Hart, Heart of the Forest und Fawn's Blessing am Zugende
  bild     dieselben Karten ansehen: kein Fehler, Gestalt vor, waehrend und nach der Karte, alter Kopf (.m2mask) nie zu sehen, keine Reste, Trefferzeit in jeder Gestalt gleich, Effekte starten an der gezeichneten Figur
Gestalt: ohne wolf bear deer raven spider. Rueckgabe 1 bei Fehlern."""
import argparse, asyncio, json, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tools'))
import hero_atk_view as V
from playwright.async_api import async_playwright
P = argparse.ArgumentParser(); P.add_argument('modus'); P.add_argument('form'); P.add_argument('--karten'); P.add_argument('--v', action='store_true'); P.add_argument('--roh'); P.add_argument('--bogen'); A = P.parse_args()
SPS = ['ohne', 'wolf', 'bear', 'deer', 'raven', 'spider']; F = SPS if A.form == 'alle' else A.form.split(',')
D = V.C30 + 'card_anim/'; S0 = V.scripts; ERR = []; FAIL = []; OK = [0]
BUILT = 'CANIM = ' in open(V.GAME, encoding='utf-8').read()
if not BUILT: V.scripts = lambda q: S0(q) + '\n' + '\n'.join(open(D + f + '.js').read() for f in ('core', 'props', 'druid'))
def chk(n, ok, i=''):
    if ok: OK[0] += 1
    else: FAIL.append(n); print('FAIL', n, '|', str(i)[:500])
KEYS = "()=>Object.keys(CARDS).filter(k=>{const d=CARDS[k];return d.spec==='druid'||(d.char==='mage'&&!d.spec)||(CANIM.DEF.druid||{})[k];})"
# Zwoelf Fuellkarten im Zugstapel, damit jedes Ziehen zaehlbar ist. ravenUsed=1: der Zufallszug des Raben-Passivs bleibt aus (eigene Pruefung)
SET = """(o)=>{ const L=heroList(), h=L.find(x=>x.spec==='druid'), n=L.find(x=>x!==h), B=o.lage==='B'; const b=document.querySelector('#m2Pick,#cpPick'); if(b) b.remove(); S.busy=false; S.phase='hero'; S.active=h.id; delete h.m2pick; S.enemies.forEach((e,i)=>{ e.maxHp=5000; e.hp=5000; e.block=0; e.status={}; e.mindStun=false; e.mindCD=0; e.frozen=false; e.ccImmune=false; e.dead=false; if(B){ e.status.poison=4+i*3; if(i<2) e.status.weak=1; } });
  L.forEach(x=>{ x.maxHp=100; x.hp=60; x.block=0; x.energy=5; x.status={}; x.m2later=[]; x.hand=[]; x.discard=[]; x.m2dbs=[]; if(x!==h&&x.m2){ x.m2.focusQ=[]; x.m2.focus=0; } x.draw=[...Array(12)].map((_,i)=>({key:'arcanepulse',id:'z'+i+Math.random(),gems:[]})); }); if(B){ n.hp=30; L.forEach(x=>{ x.status.poison=3; x.status.burn=2; x.status.vulnerable=1; x.m2dbs=['poison','burn','vulnerable']; }); }
  h.m2=Object.assign(h.m2||{}, {spirit:o.sp==='ohne'?null:o.sp, spChanged:B?1:0, conduit:0, bond:{}, bondN:0, ravenUsed:1, tax:0, skillDisc:0, disc2:0, focus:0, focusQ:[], atkPct:0, foc:0}); try{ S.rng=4711; }catch(e){}
  S.formation=[n.id,h.id]; const c={key:o.k,id:'T'+Math.random(),gems:[],upgraded:!!o.u}; h.hand.push(c); L.concat(S.enemies).forEach(updateUnit); renderHand(); window.H0=h; window.N0=n; LG.length=0; LG.t0=CLK.t(); window.C0=stats(c).cost; window.SPERRE=String(c30BlockReason(h, stats(c))||''); const D=CARDS[o.k]; window.TG=D.allyTarget||D.frontOnly?n:S.enemies[o.z==null?1:o.z]; window.PEND=(window.PEND||0)+1; let r=SPERRE?0:playCard(h,h.hand.length-1,TG); Promise.resolve(r).finally(()=>PEND--); }"""
LOG = "()=>{ window.PEND=0; window.LG=[]; const f=floatText; floatText=function(u,t){ LG.push([Math.round(CLK.t()-LG.t0), u.hero?'H'+heroList().indexOf(u):'E'+S.enemies.indexOf(u), String(t)]); return f.apply(this,arguments); }; }"
RUN = "async (m)=>{ let t=0; for(;t<m&&(PEND>0||t<700);t+=33){ await CLK.step(33); if((t/33|0)%8===7) await new Promise(r=>{ const c=new MessageChannel(); c.port1.onmessage=r; c.port2.postMessage(0); }); } for(let i=0;i<8;i++) await CLK.step(33); return t; }"
GET = """()=>{ const st=(u,b)=>{ const o={}; for(const k in u.status) if(u.status[k]) o[k]=u.status[k]; return o; }, h=H0, n=N0; const hc=x=>{ const o={}; x.hand.forEach(c=>{ const k=c.key+(c.upgraded?'+':''); o[k]=(o[k]||0)+1; }); return o; };
  return {E:S.enemies.map(e=>({d:5000-e.hp, st:st(e), stun:!!e.mindStun})), H:[h,n].map(x=>({hp:x.hp, b:x.block||0, en:x.energy, st:st(x), hand:hc(x), q:((x.m2||{}).focusQ)||[], later:(x.m2later||[]).map(q=>q.n), ziehen:12-x.draw.length})), sp:h.m2.spirit, pick:h.m2pick?h.m2pick.kind:0, m2:{conduit:h.m2.conduit||0, bond:h.m2.bond, tax:h.m2.tax||0, skillDisc:h.m2.skillDisc||0, disc2:h.m2.disc2||0, atkPct:h.m2.atkPct||0}, cost:C0, sperre:SPERRE, phase:S.phase, pend:PEND, lg:LG.slice()}; }"""
# ---- SOLL: von Hand aus den Kartentexten (Stand 24.12.). Z = Spielstand, der wie im Text beschrieben fortgeschrieben wird; g(a, b) = Wert normal/Upgrade
FORM = {'wolf': 'sp_wolf', 'bear': 'sp_bear', 'deer': 'sp_deer', 'raven': 'sp_raven', 'spider': 'sp_spider'}
PRIM = {'wolf': 'c3_spw_frenzy', 'bear': 'c3_spb_bulwark', 'deer': 'c3_spd_grace', 'raven': 'c3_spr_council', 'spider': 'c3_sps_venom'}
class Z:
    def __init__(s, sp, B, u):
        s.sp = None if sp == 'ohne' else sp; s.B = B; s.u = u; s.d = [0, 0, 0]; s.p = [4, 7, 10] if B else [0] * 3; s.w = [1, 1, 0] if B else [0] * 3; s.v = [0] * 3; s.stun = [0] * 3; s.any = 0   # any = zufaellige Ziele: nur Summen vergleichen
        s.hp = [60, 30 if B else 60]; s.b = [0, 0]; s.en = [5, 5]; s.z = [0, 0]; s.st = [dict(poison=3, burn=2, vulnerable=1) if B else {} for _ in 'ab']; s.gen = [{}, {}]; s.later = [[], []]; s.pick = 0; s.m = {}; s.q = [[], []]; s.ch = B
    def g(s, a, b): return b if s.u else a
    def hit(s, i, n, atk=1, weak=0, pois=0):
        s.d[i] += n + (5 if atk and s.sp == 'wolf' and s.w[i] else 0); s.w[i] += weak; s.p[i] += pois + (1 if atk == 1 and s.sp == 'spider' else 0)   # atk 2 = Skill: Gift der Spinne nur bei Angriffen, der Wolf-Zuschlag zaehlt auch dort
    def heal(s, i, n): s.hp[i] = min(100, s.hp[i] + n + (4 if s.sp == 'deer' and s.hp[i] < 50 else 0))
    def healall(s, n): [s.heal(i, n) for i in (0, 1)]
    def regrow(s, n): s.later[T].append(n); s.st[T]['regrowHeal'] = n   # Anzeige der spaeteren Heilung
    def blk(s, i, n): s.b[i] += n
    def add(s, i, k, n): s.st[i][k] = s.st[i].get(k, 0) + n
    def karte(s, k, n=1, h=0): s.gen[h][k] = s.gen[h].get(k, 0) + n
    def form(s, k):
        if k != s.sp: s.sp = k; s.ch = 1; s.karte(FORM[k])
    def fokus(s, i, v, n): s.st[i]['arcaneFocus'] = v; s.q[i] = [[v, n]]
    def clean(s, i, n):   # juengste zuerst
        for k in list(s.st[i])[::-1][:n]: del s.st[i][k]
    def spirit(s, n=1, u=0):   # Wirkung der eigenen Spirit Card; Ziele wie im Text der Karte, bei Eternal Cycle und Heartwood Aegis zufaellig oder der schwaechste Held
        U = s.g(0, 1) if u else 0; used = [0] * 3; hu = [0, 0]
        for i in range(n):
            if s.sp == 'raven': s.z[0] += 1; s.en[0] += 1 if U and i == n - 1 else 0
            if s.sp == 'deer': s.heal(min((1, 0), key=lambda j: s.hp[j]), 5 if U else 3)
            if s.sp == 'wolf': s.any = 1; j = min(range(3), key=lambda j: (used[j], s.w[j])); used[j] += 1; s.hit(j, 3 if U else 2, 1, 1)
            if s.sp == 'spider': s.any = 1; s.p[0] += 5 if U else 3
            if s.sp == 'bear': s.egal = 1; s.b[0] += 3 if U else 2; s.add(0, 'guard', 1)
T = 1   # Ziel: mittlerer Gegner; Helden-Ziel: Mitheld (1)
def splash(z, n):   # Nachbarn: halber Schaden, auch vom Wolf-Zuschlag nur die Haelfte
    for i in range(3): b = 5 if z.sp == 'wolf' and z.w[i] else 0; z.d[i] += n + b if i == T else int((n + b) / 2 + .5); z.p[i] += z.sp == 'spider'
def f_snap(z): [z.hit(T, z.g(4, 6)) for _ in range(2)] if z.sp == 'wolf' else z.hit(T, z.g(7, 10))
def f_leap(z): [splash(z, z.g(4, 5)) for _ in range(3)] if z.sp == 'wolf' else splash(z, z.g(10, 13))
def f_rush(z): [z.hit(i, z.g(3, 4)) for _ in range(2) for i in range(3)] if z.sp == 'wolf' else [z.hit(i, z.g(5, 7)) for i in range(3)]
def f_blood(z): [z.hit(T, z.g(3, 4)) for _ in range(7)] if z.sp == 'wolf' else [z.hit(T, z.g(6, 8)) for _ in range(3)]
def f_purge(z):
    for i in (0, 1): n = z.st[i].get('poison', 0) + 3 + z.st[i].get('burn', 0); z.st[i].pop('poison', 0); z.st[i].pop('burn', 0); z.heal(i, n)
def f_venom(z): z.p[T] *= 2; n = z.p[T] // 3; n and z.healall(n)
def f_neuro(z):
    z.p[T] += z.g(4, 6)
    if z.p[T] >= 10: z.stun[T] = 1
def f_brood(z): sp = z.sp; z.p = [(p + z.g(5, 7)) * (2 if sp == 'spider' else 1) for p in z.p]; z.form('spider')
def f_omen(z):
    if z.u: z.blk(0, 3)
    for i in ((0, 1) if z.sp == 'raven' else (0,)): z.z[i] += 1
def f_crows(z): z.form('raven'); z.any = 1; z.d[0] += z.g(4, 5) * 0; z.pro_karte = z.g(4, 5)
def mz(k, v): return lambda z: z.m.update({k: v(z) if callable(v) else v})
def seq(*f): return lambda z: [q(z) for q in f]
def draw(a, b, i=0): return lambda z: z.z.__setitem__(i, z.z[i] + z.g(a, b))
def ruf(k, x=None): return lambda z: (z.form(k), x and z.u and x(z))
def pall(a, b): return lambda z: z.p.__setitem__(slice(None), [p + z.g(a, b) for p in z.p])
def en(a, b): return lambda z: z.en.__setitem__(0, z.en[0] + z.g(a, b))
def block(a, b): return lambda z: z.blk(T, z.g(a, b))
def bw(z):
    if z.sp == 'bear': z.blk(T, z.g(4, 5))
def wenn(sp, f): return lambda z: f(z) if z.sp == sp else None
def alleb(a, b): return lambda z: [z.blk(i, z.g(a, b)) for i in (0, 1)]
def macht(k, n=None): return lambda z: z.st[0].__setitem__(k, n and z.g(*n))     # Power: Statussymbol muss da sein (Wirkung in 'folge')
ZUF = lambda z: setattr(z, 'any', 1)
SOLL = {
 'arcanepulse': lambda z: z.hit(T, z.g(6, 9)), 'manabarrier': block(6, 9), 'arcanefocus': lambda z: z.fokus(0, z.g(6, 8), 1), 'spellrecall': seq(draw(1, 2), mz('skillDisc', 1)), 'arcaneexplosion': lambda z: splash(z, z.g(12, 18)),
 'manaflow': seq(en(2, 3), mz('tax', 1)), 'mysticprot': seq(block(8, 12), lambda z: z.clean(T, 1)), 'arcaneoverload': seq(en(3, 3), draw(0, 1), mz('atkPct', lambda z: z.g(50, 75)), macht('arcaneOv', (50, 75))), 'spellmastery': seq(draw(3, 4), mz('disc2', 2)),
 'sp_wolf': lambda z: z.hit(T, 2, weak=1), 'sp_bear': seq(block(2, 2), lambda z: z.add(T, 'guard', 1)), 'sp_deer': lambda z: z.heal(T, 3), 'sp_raven': draw(1, 1), 'sp_spider': lambda z: z.p.__setitem__(T, z.p[T] + 3),
 'callwolf': lambda z: (z.form('wolf'), z.u and z.hit(T, 2, 2, 1)), 'callbear': ruf('bear', lambda z: z.blk(0, 4)), 'calldeer': lambda z: (z.form('deer'), z.u and z.healall(2)), 'callraven': ruf('raven', draw(0, 1)), 'callspider': ruf('spider', lambda z: (ZUF(z), z.p.__setitem__(0, z.p[0] + 3))),
 'naturestouch': lambda z: z.heal(T, z.g(5, 8)), 'thornwhip': lambda z: z.hit(T, z.g(6, 9), weak=int(z.sp == 'wolf')), 'dbarkskin': seq(block(6, 10), bw), 'cleansespores': lambda z: z.clean(T, z.g(1, 2)),
 'spiderbite': lambda z: z.hit(T, z.g(4, 6), pois=z.g(3, 4)), 'toxicweb': seq(pall(3, 4), lambda z: z.w.__setitem__(slice(None), [w + 1 for w in z.w])), 'purgingvenom': f_purge, 'spiritshift': seq(lambda z: setattr(z, 'irgend', 1), draw(0, 1)),
 'healingrain': lambda z: z.healall(z.g(4, 6) + (2 if z.sp == 'deer' else 0)), 'purifyroots': lambda z: (z.heal(T, z.g(4, 6)), z.clean(T, z.g(1, 2))), 'spiritmomentum': lambda z: z.ch and (en(1, 2)(z), draw(1, 1)(z)), 'spiritbond': lambda z: z.st[0].__setitem__('spiritbond', z.g(1, 2)),
 'naturesbalance': lambda z: (z.heal(T, 5 + (z.g(5, 7) if z.sp == 'deer' else 0)), z.sp == 'bear' and z.blk(T, z.g(5, 7))), 'raveninsight': lambda z: draw(*((3, 5) if z.sp == 'raven' else (2, 3)))(z), 'spiderswarm': seq(ZUF, lambda z: [(z.hit(0, z.g(3, 4), atk=0, pois=1 + int(z.sp == 'spider')), setattr(z, 'plus5', z.sp == 'wolf' and z.B)) for _ in range(4)]),
 'neurotoxin': f_neuro, 'spiritselect': seq(lambda z: setattr(z, 'pick', 'spirit'), draw(0, 1)), 'circleoflife': lambda z: z.healall(z.g(12, 16) if min(z.hp) < 50 else z.g(7, 10)), 'ancientforest': lambda z: [z.blk(i, z.g(12, 16) + (z.g(5, 7) if z.sp == 'bear' else 0)) for i in (0, 1)],
 'spiritawaken': lambda z: z.ch and z.sp and z.karte(FORM[z.sp], z.g(2, 3)), 'spiritwolf': macht('spWolf', (7, 9)), 'bloomrenew': lambda z: (z.heal(T, z.g(8, 11)), z.clean(T, 9 if z.sp == 'deer' else z.g(1, 2))), 'spiritconduit': mz('conduit', lambda z: z.g(1, 2)), 'plaguegarden': macht('plagueGarden', (2, 3)),
 'venombloom': f_venom, 'alphacall': lambda z: (z.form('wolf'), [z.hit(i, z.g(15, 18), 0) for i in range(3) if z.w[i]]), 'colossus': seq(lambda z: z.form('bear'), alleb(10, 14)), 'eternalspring': lambda z: (z.form('deer'), z.healall(z.g(8, 12))), 'ravenprophecy': seq(lambda z: z.form('raven'), draw(2, 3)),
 'spiritcommunion': macht('communion'), 'weboflife': macht('webLife', (25, 40)), 'heartforest': macht('heartForest', (5, 7)), 'eternalcycle': lambda z: z.spirit(4, 1), 'avatarwild': macht('avatarWild'), 'c3_grove': seq(lambda z: z.form('deer'), lambda z: [z.st[i].__setitem__('c3grove', z.g(30, 40)) for i in (0, 1)]), 'c3_omen': f_omen, 'c3_crows': f_crows,
 'c3_attune': lambda z: [z.fokus(i, z.g(5, 7), 1) for i in (0, 1)], 'c3_primal': lambda z: z.fokus(0, z.g(8, 10), 2), 'c3_snapjaws': f_snap, 'c3_wildleap': f_leap, 'c3_howlrush': f_rush, 'c3_bloodfangs': f_blood, 'c3_ursswipe': lambda z: (z.hit(T, z.g(6, 9)), z.sp == 'bear' and z.blk(0, z.g(4, 5))),
 'c3_bearroar': lambda z: (z.blk(1, z.g(16, 20)), z.add(1, 'taunt', 1), z.sp == 'bear' and z.add(1, 'guard', z.g(3, 4))), 'c3_grz_shelter': lambda z: (alleb(7, 9)(z), z.sp == 'bear' and z.blk(1, z.g(8, 10))), 'c3_fawnbless': lambda z: (z.heal(T, z.g(4, 6)), z.sp == 'deer' and z.regrow(z.g(3, 4))),
 'c3_hoofstrike': lambda z: (z.hit(T, z.g(5, 7)), z.sp == 'deer' and z.heal(1, z.g(3, 4))), 'c3_whitehart': macht('whiteHart', (3, 4)), 'c3_illomen': lambda z: (z.v.__setitem__(T, z.g(2, 3)), z.sp == 'raven' and draw(1, 1)(z)), 'c3_shroudfeath': lambda z: (block(6, 9)(z), z.sp == 'raven' and draw(1, 1, T)(z)),
 'c3_augury': lambda z: (draw(1, 2)(z), z.sp == 'raven' and (draw(1, 1)(z), en(1, 1)(z))), 'c3_talons': lambda z: ([z.hit(T, z.g(6, 8)) for _ in range(2)], z.sp == 'raven' and draw(2, 2)(z)), 'c3_silksnare': lambda z: z.p.__setitem__(T, z.p[T] + z.g(3, 4) + (z.g(4, 5) if z.sp == 'spider' else 0)),
 'c3_twinfangs': lambda z: [z.hit(T, z.g(4, 5), pois=2 if z.sp == 'spider' else 0) for _ in range(2)], 'c3_cocoon': lambda z: (block(12, 16)(z), z.sp == 'spider' and pall(3, 3)(z)), 'c3_brood': f_brood, 'c3_widowkiss': lambda z: z.hit(T, z.g(8, 11) + (z.p[T] if z.sp == 'spider' else 0)),
 'c3_primalcall': lambda z: z.karte(PRIM.get(z.sp, PRIM['wolf']) + ('+' if z.u else '')), 'c3_spw_frenzy': lambda z: [z.hit(T, 7, weak=1) for _ in range(z.g(4, 5))], 'c3_spd_grace': lambda z: (z.healall(z.g(20, 25)), z.clean(0, 9), z.clean(1, 9)), 'c3_spb_bulwark': lambda z: (alleb(25, 35)(z), [z.st[i].__setitem__('guardian', z.g(25, 35)) for i in (0, 1)]),
 'c3_spr_council': lambda z: [(z.z.__setitem__(i, z.g(3, 4)), z.en.__setitem__(i, z.en[i] + 1)) for i in (0, 1)], 'c3_sps_venom': lambda z: z.p.__setitem__(slice(None), [p + (z.g(15, 20) if i == T else z.g(9, 12)) for i, p in enumerate(z.p)]), 'sf_g_wildsoulcalling': lambda z: setattr(z, 'pick', 'spirit'), 'sf_g_heartwoodaegis': lambda z: (z.blk(0, 7), z.spirit(1)),
}
NUR = {'c3_spw_frenzy': 'wolf', 'c3_spd_grace': 'deer', 'c3_spb_bulwark': 'bear', 'c3_spr_council': 'raven', 'c3_sps_venom': 'spider'}
def vergleich(key, r):
    k, sp, u, l = key.split('|'); B = l == 'B'; z = Z(sp, B, int(u)); F = []
    if NUR.get(k) and NUR[k] != sp:
        if not r['sperre'].startswith('Requires'): F.append(('muss gesperrt sein', r['sperre']))
        return F
    if r['sperre']: F.append(('gesperrt', r['sperre']))
    z.en[0] -= r['cost']; SOLL[k](z); q = lambda n, s, i: s != i and F.append((n, 'soll', s, 'ist', i))
    E, H = r['E'], r['H']; d = [e['d'] for e in E]; st = lambda e, k: e['st'].get(k, 0)
    if hasattr(z, 'pro_karte'): q('Schaden', z.pro_karte * sum(H[0]['hand'].values()), sum(d))
    elif z.any: x = sum(d) - sum(z.d); q('Schaden', sum(z.d), sum(d) - (x if getattr(z, 'plus5', 0) and x in (0, 5, 10, 15, 20) else 0));   # Zufallsziele: Wolf-Zuschlag je Treffer auf Weak
    if hasattr(z, 'pro_karte'): pass
    elif z.any: q('Gift', sum(z.p), sum(st(e, 'poison') for e in E))
    else: q('Schaden', z.d, d); q('Gift', z.p, [st(e, 'poison') for e in E])
    w = [st(e, 'weak') for e in E]; q('Weak', sum(z.w) if z.any else z.w, sum(w) if z.any else w); q('Vuln', z.v, [st(e, 'vulnerable') for e in E]); q('Betaeubt', [bool(x) for x in z.stun], [bool(e['stun']) for e in E])
    if hasattr(z, 'egal'): H = [{**H[0], 'b': H[0]['b'] + H[1]['b'], 'st': {**H[0]['st'], 'guard': H[0]['st'].get('guard', 0) + H[1]['st'].get('guard', 0)}}, {**H[1], 'b': 0, 'st': {a: b for a, b in H[1]['st'].items() if a != 'guard'}}]
    q('HP', z.hp, [h['hp'] for h in H]); q('Block', z.b, [h['b'] for h in H]); q('Energie', z.en, [h['en'] for h in H]); q('Gezogen', z.z, [h['ziehen'] for h in H]); q('Spaeter', z.later, [h['later'] for h in H])
    for i in (0, 1):
        g = {a: b for a, b in H[i]['hand'].items() if a != 'arcanepulse'}
        if hasattr(z, 'irgend') and i == 0: q('Wechsel', True, r['sp'] != (None if sp == 'ohne' else sp) and g == {FORM[r['sp']]: 1}); continue
        q(f'Karten {i}', z.gen[i], g); a = dict(H[i]['st']); s = z.st[i]; q(f'Fokus {i}', z.q[i], [[x['v'], x['n']] for x in H[i]['q']])
        q(f'Status {i}', {n: v for n, v in s.items() if v is not None}, {n: v for n, v in a.items() if n not in s or s[n] is not None}); [F.append(('Status fehlt', n)) for n in s if n not in a]
    if not hasattr(z, 'irgend'): q('Gestalt', z.sp, r['sp'])
    q('Wahl', z.pick, r['pick']); m = {a: b for a, b in r['m2'].items() if b}; q('Merker', z.m, m)
    if r['err']: F.append(('Fehler', r['err']))
    if r['phase'] != 'hero' or r['pend']: F.append(('haengt', r['phase'], r['pend']))
    return F

# ---- Bild: jeden Schritt messen
PREP = "(sp)=>{ const h=heroList().find(x=>x.spec==='druid'); const b=document.querySelector('#m2Pick,#cpPick'); if(b) b.remove(); delete h.m2pick; h.m2.spirit=sp==='ohne'?null:sp; h.block=0; h.status={}; S.busy=false; updateUnit(h); }"
WARTE = "async (n)=>{ for(let i=0;i<n;i++) await CLK.step(33); }"
MESS = """()=>{ const h=H0, sv=[...h.el.querySelectorAll('.sprite>svg[data-hr]')], F=sv.filter(x=>!x.classList.contains('hr-old')), R={fig:F.map(x=>x.dataset.hr), mask:[...document.querySelectorAll('.m2mask')].filter(x=>getComputedStyle(x).display!=='none').length, nan:0, zu:0};
  for(const l of document.querySelectorAll('.ca-l')) if(/NaN|undefined/.test(l.innerHTML)) R.nan++;
  const kopf=F[0]&&F[0].querySelector('[data-hp="head"]'); if(kopf){ const b=kopf.getBoundingClientRect(), W=b.width, Q=[[.5,.45],[.38,.4],[.62,.4],[.5,.62],[.42,.55]].map(([x,y])=>[b.left+W*x,b.top+b.height*y]); const zu=new Set(), z0=+getComputedStyle(h.el.querySelector('.sprite')).zIndex||0;
    for(const l of document.querySelectorAll('.ca-l')){ if((+l.style.zIndex||0)<=z0 && l.parentNode===h.el) continue; if((+l.style.zIndex||0)<=0) continue; for(const e of l.querySelectorAll('path,circle,ellipse,rect')){ const st=getComputedStyle(e); if(st.fill==='none'||/^url/.test(st.fill)||e.closest('.ca-in,.ca-rim,defs,clipPath,mask,[data-hp],[mask]')) continue; let o=+st.fillOpacity; for(let x=e;x&&x!==l;x=x.parentNode) o*=+getComputedStyle(x).opacity; if(o<.45) continue; const m=e.getScreenCTM(); if(!m||Math.abs(m.a*m.d-m.b*m.c)<1e-6) continue; const q=m.inverse(), s=e.ownerSVGElement; Q.forEach((p,i)=>{ if(zu.has(i)) return; const t=s.createSVGPoint(); t.x=p[0]; t.y=p[1]; try{ if(e.isPointInFill(t.matrixTransform(q))) { zu.add(i); R.wer=st.fill+' '+o.toFixed(2)+' '+(e.parentNode.outerHTML||'').slice(0,160)+' | '+[...(function*(){ for(let x=e;x&&x!==l;x=x.parentNode) yield (x.getAttribute('class')||x.tagName)+(x.getAttribute('style')||'').slice(0,80); })()].join(' < '); } }catch(x){} }); } } R.zu=zu.size; }
  return R; }"""
CLEAN = "()=>({ca:document.querySelectorAll('.ca-l').length, live:[...CANIM.LIVE].filter(q=>q.d.isConnected).length, busy:heroList().filter(h=>HATK.busy(h)).length, gx:document.querySelectorAll('.gxl.enatk>*').length})"
FIG = lambda sp: 'druid_b' + ('_' + sp if sp and sp != 'ohne' else '')
SPAET = {'spiritselect': 620, 'sf_g_wildsoulcalling': 1220, 'eternalcycle': 800, 'alphacall': 760, 'avatarwild': 860, 'spiritcommunion': 760, 'c3_primalcall': 900, 'bloomrenew': 700, 'plaguegarden': 640, 'c3_spd_grace': 900, 'c3_spb_bulwark': 760, 'c3_brood': 620, 'ravenprophecy': 860, 'spiritwolf': 700, 'spiritawaken': 760}     # Hauptmoment im Bildbogen, sonst 560 (Angriffe 670)
async def bild(p):
    from PIL import Image, ImageDraw; import io
    b, pg = await auf(p); TR = {}; K = A.karten.split(',') if A.karten else await pg.evaluate(KEYS); AT = await pg.evaluate("K=>K.map(k=>CARDS[k].type==='attack')", K); NM = await pg.evaluate("K=>K.map(k=>CARDS[k].name)", K); B = {}; Z = {}
    for sp in F:
        for k, atk in zip(K, AT):
            if NUR.get(k) and NUR[k] != sp: continue
            await pg.evaluate(PREP, sp); await pg.evaluate(WARTE, 34); n = len(ERR); await pg.evaluate(SET, {'k': k, 'sp': sp, 'u': 0, 'lage': 'A', 'z': 0}); q = (await pg.evaluate(MESS)); chk(f'{k} aus {sp}: Gestalt vorher', q['fig'] == [FIG(sp)], q); zu = mx = 0; t = 0; w = SPAET.get(k, 670 if atk else 560); figs = []; wer = ''
            wahl = None if k not in ('spiritselect', 'sf_g_wildsoulcalling') else 'raven' if sp == 'wolf' else 'wolf'     # das Bild dieser Karten laeuft erst mit der Wahl
            while t < (3300 if wahl else 2700):
                if wahl and t > 390: await pg.evaluate("v=>{ m2DoPick(H0,v); }", wahl); wahl = None
                if A.bogen and abs(t - w) < 17: B[sp, k] = Image.open(io.BytesIO(await pg.screenshot(type='jpeg', quality=90, clip=dict(x=70, y=185, width=1090, height=335)))).convert('RGB').resize((545, 167), Image.LANCZOS)
                await pg.evaluate('()=>CLK.step(33.4)'); t += 33.4; q = await pg.evaluate(MESS); figs += [f for f in q['fig'] if f not in figs]; zu = zu + 33 if q['zu'] >= 3 else 0; mx = max(mx, zu); wer = q.get('wer', wer) if q['zu'] >= 3 else wer
                if q['mask'] or q['nan']: chk(f'{k} aus {sp}: alter Kopf {q["mask"]}, kaputte Pfade {q["nan"]} bei {t:.0f} ms', False)
            if atk: TR[k] = await pg.evaluate("()=>LG.filter(x=>x[1][0]==='E'&&/^-?\\d+$/.test(x[2])).map(x=>x[0])")
            for _ in range(30):
                if not await pg.evaluate('()=>PEND'): break
                await pg.evaluate(WARTE, 10)
            await pg.evaluate(WARTE, 24); r = await pg.evaluate("()=>[H0.m2.spirit, [...H0.el.querySelectorAll('.sprite>svg[data-hr]')].map(x=>x.dataset.hr)]"); chk(f'{k} aus {sp}: Gestalt nachher', r[1] == [FIG(r[0])], r); chk(f'{k} aus {sp}: Gestalt waehrend', set(figs) <= {FIG(sp), FIG(r[0])}, figs)
            for _ in range(12):   # lange Karten (Eternal Cycle spielt vier Spirit Cards nacheinander) duerfen auslaufen, danach darf nichts bleiben
                c = await pg.evaluate(CLEAN)
                if not any(c.values()): break
                await pg.evaluate(WARTE, 10)
            chk(f'{k} aus {sp}: aufgeraeumt', not any(c.values()), c); Z[k, sp] = mx; chk(f'{k} aus {sp}: Gesicht frei', mx <= 240, f'{mx} ms verdeckt {wer if A.v else str()}'); chk(f'{k} aus {sp}: kein Fehler', len(ERR) == n, ERR[n:])
    await b.close(); print('Gesicht am laengsten verdeckt (ms):', sorted(((v, k, s) for (k, s), v in Z.items()), reverse=True)[:12])
    if A.bogen:
        os.makedirs(A.bogen, exist_ok=True); json.dump(dict(zip(K, NM)), open(A.bogen + '/namen_' + '_'.join(F) + '.json', 'w'))
        json.dump(TR, open(A.bogen + '/treffer_' + '_'.join(F) + '.json', 'w'))
        for (sp, k), im in B.items(): im.save(f'{A.bogen}/{sp}_{k}.jpg', quality=90)
# ---- Folgen: Kartenwahl, Spirit Bond, Conduit, Communion, Raben-Passiv, Wirkungen am Zugende
PLAY = "async (o)=>{ const h=H0, c={key:o.k,id:'F'+Math.random(),gems:[],upgraded:!!o.u}; h.energy=9; h.hand.push(c); S.playOpt=o.opt||null; const T0=CARDS[o.k].allyTarget?N0:S.enemies[1]; const p=playCard(h,h.hand.length-1,T0); let f=0; Promise.resolve(p).finally(()=>f=1); for(let i=0;i<220&&(!f||i<22);i++) await CLK.step(33); S.playOpt=null; }"
FN = "async (o)=>{ let f=0; Promise.resolve(o.v?m2DoPick(H0,o.v):window.eval(o.f)()).finally(()=>f=1); for(let i=0;i<220&&(!f||i<8);i++) await CLK.step(33); }"
async def folgen(p):
    b, pg = await auf(p); N = {'wolf': 'sp_wolf', 'bear': 'sp_bear', 'deer': 'sp_deer', 'raven': 'sp_raven', 'spider': 'sp_spider'}; n = [0]
    async def neu(sp, lage='A'): n[0] += 1; await pg.evaluate(SET, {'k': 'sp_wolf', 'sp': sp, 'u': 0, 'lage': lage, 'z': 1}); await pg.evaluate("async ()=>{ for(let i=0;i<60;i++) await CLK.step(33); S.enemies.forEach(e=>{e.hp=5000;}); H0.hand=[]; H0.block=N0.block=0; H0.hp=60; }"); await pg.evaluate("(B)=>{ if(!B) S.enemies.forEach(e=>e.status={}); N0.hp=B?30:60; H0.m2.spChanged=0; H0.status={}; N0.status={}; H0.draw=[...Array(12)].map((_,i)=>({key:'arcanepulse',id:'y'+i+Math.random(),gems:[]})); }", lage == 'B')
    g = lambda: pg.evaluate(GET); hand = lambda r, k: r['H'][0]['hand'].get(k, 0)
    for sp in F:
        for k, zahl in (('spiritselect', 1), ('sf_g_wildsoulcalling', 2)):   # Wahl aus jeder Gestalt in jede andere und in die eigene
            for v in N:
                await neu(sp); await pg.evaluate(PLAY, {'k': k}); r = await g(); chk(f'{k} aus {sp}: Wahl offen', r['pick'] == 'spirit', r['pick']); m = {x: hand(r, x) for x in N.values()}; await pg.evaluate(FN, {'v': v}); r = await g(); d = {x: hand(r, x) - m[x] for x in N.values()}
                soll = {x: 0 for x in N.values()}; soll[N[v]] = 0 if v == sp else zahl
                if k != 'spiritselect' and v == sp: soll[N[v]] = d[N[v]]; print(f'  {k} aus {sp} in {v}: {d[N[v]]} Karte(n)')
                chk(f'{k} aus {sp} in {v}', r['sp'] == v and d == soll and not r['pick'], (r['sp'], d))
        for v in N:   # Primal Calling: Wahl unabhaengig von der Gestalt
            for u in (0, 1): await neu(sp); await pg.evaluate(PLAY, {'k': 'c3_primalcall', 'opt': v, 'u': u}); r = await g(); chk(f'Primal Calling{"+" * u} aus {sp}: {v}', hand(r, PRIM[v] + '+' * u) == 1 and r['sp'] == (None if sp == 'ohne' else sp), r['H'][0]['hand'])
        if sp != 'ohne':
            async def mit(vor, u=0): 
                await neu(sp)
                for q in vor: await pg.evaluate(PLAY, {'k': q, 'u': u})
                a = await g(); await pg.evaluate("()=>{ const h=H0; if(!h.hand.some(c=>c.key===%r)) h.hand.push({key:%r,id:'S'+Math.random(),gems:[],tmp:true}); }" % (N[sp], N[sp])); a = await g(); await pg.evaluate("async ()=>{ const h=H0, i=h.hand.findIndex(c=>c.key===%r); h.energy=9; let f=0; const D=CARDS[%r]; Promise.resolve(playCard(h,i,D.allyTarget?N0:S.enemies[1])).finally(()=>f=1); for(let i=0;i<220&&(!f||i<22);i++) await CLK.step(33); }" % (N[sp], N[sp])); z = await g(); E = lambda r, k: sum(e['st'].get(k, 0) for e in r['E'])
                return {'weak': E(z, 'weak') - E(a, 'weak'), 'vuln': E(z, 'vulnerable') - E(a, 'vulnerable'), 'gift': E(z, 'poison') - E(a, 'poison'), 'block': sum(h['b'] for h in z['H']) - sum(h['b'] for h in a['H']), 'hp': sum(h['hp'] for h in z['H']) - sum(h['hp'] for h in a['H']), 'karten': z['H'][0]['ziehen'] - a['H'][0]['ziehen']}
            o, m = await mit([]), await mit(['spiritbond']); so = dict(o); [so.__setitem__(a, so[a] + x) for a, x in {'wolf': [('weak', 1), ('vuln', 1)], 'bear': [('block', 8)], 'deer': [('hp', 7)], 'raven': [('karten', 2)], 'spider': [('gift', 6)]}[sp]]; chk(f'Spirit Bond in {sp}', m == so, (o, m))
            for v in N:   # Conduit und Communion beim Wechsel
                if v == sp: continue
                for k, z1 in (('spiritconduit', 3), ('spiritcommunion', 2)): await neu(sp); await pg.evaluate(PLAY, {'k': k}); await pg.evaluate("v=>m2SetSpirit(H0,v)", v); r = await g(); chk(f'{k} {sp} nach {v}', hand(r, N[v]) == z1, r['H'][0]['hand'])
        await neu(sp); r = await pg.evaluate("async ()=>{ const R=rng; rng=()=>0.01; H0.m2.ravenUsed=0; const n=()=>12-H0.draw.length, P=async k=>{ const a=n(), h=H0; h.energy=9; h.hand.push({key:k,id:'R'+Math.random(),gems:[]}); let f=0; Promise.resolve(playCard(h,h.hand.length-1,CARDS[k].allyTarget?N0:S.enemies[1])).finally(()=>f=1); for(let i=0;i<220&&(!f||i<22);i++) await CLK.step(33); return n()-a; }; try{ return [await P('arcanepulse'), await P('spiritbond'), await P('spiritbond')]; } finally{ rng=R; } }"); chk(f'Raben-Passiv in {sp}', r == ([0, 1, 0] if sp == 'raven' else [0, 0, 0]), r)
        for k, f, soll in (('c3_whitehart', 'm2TeamTurnEnd', lambda sp: (3, 7) if sp == 'deer' else (0, 3)), ('heartforest', 'm2TeamTurnEnd', lambda sp: (5, 9) if sp == 'deer' else (5, 5)), ('c3_fawnbless', 'm2TeamTurnEnd', lambda sp: (0, 7) if sp == 'deer' else (0, 0))):
            await neu(sp, 'B'); await pg.evaluate(PLAY, {'k': k}); await pg.evaluate("()=>{ N0.hp=30; H0.hp=60; N0.status.poison=H0.status.poison=0; if(%s) S.round++; }" % ('true' if k == 'c3_fawnbless' else 'false')); a = await g(); await pg.evaluate(FN, {'f': '()=>m2TeamTurnEnd()'}); r = await g(); d = tuple(r['H'][i]['hp'] - a['H'][i]['hp'] for i in (0, 1)); chk(f'{k} am Zugende in {sp}', d == soll(sp), (d, soll(sp)))
        chk(f'keine Fehler in {sp}', not ERR, ERR[:3])
    await b.close(); print(n[0], 'Ablaeufe')
async def auf(p):
    b, pg = await V.open_game(p, {'foes': ['oakshield', 'dewlily', 'reedarcher'], 'party': ['mage', 'knight'], 'specs': ['druid', 'templar'], 'biome': 'forest'}); pg.on('pageerror', lambda e: ERR.append(str(e)[:300])); pg.on('console', lambda m: m.type == 'error' and 'ERR_' not in m.text and ERR.append(m.text[:300])); await pg.evaluate(LOG); await pg.evaluate("()=>{ achToast=()=>{}; }"); return b, pg
async def wirkung(p):
    b, pg = await auf(p); K = A.karten.split(',') if A.karten else await pg.evaluate(KEYS); R = {}
    for sp in F:
        for k in K:
            for u in (0, 1):
                for l in 'AB':
                    n = len(ERR); await pg.evaluate(SET, {'k': k, 'sp': sp, 'u': u, 'lage': l}); await pg.evaluate(RUN, 6000); R[f'{k}|{sp}|{u}|{l}'] = r = await pg.evaluate(GET); r['err'] = ERR[n:]
    await b.close();
    for q, r in R.items():
        try: f = vergleich(q, r)
        except Exception as e: f = [('AUSNAHME', repr(e))]
        chk('Wirkung ' + q, not f, f)
    print(len(R), 'Ausspielungen,', len(K), 'Karten')
    if A.roh: json.dump(R, open(A.roh, 'w'))
    return R
async def main():
    async with async_playwright() as p: await {'wirkung': wirkung, 'bild': bild, 'folgen': folgen}[A.modus](p)
    chk('keine Fehler', not ERR, ERR[:4]); print(A.modus, 'ok' if not FAIL else 'FEHLER', OK[0], 'bestanden,', len(FAIL), 'nicht')
    return 1 if FAIL else 0
if __name__ == '__main__': sys.exit(asyncio.run(main()))
