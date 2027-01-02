#!/usr/bin/env python3
"""Spaetes Laden der Skin-Dateien (HR6.spaet in ev2/hero_rev.py): beim Start und in der Uebersicht darf keine geladen sein, danach muss jede angemeldete Figur und Form als normaler Wert da sein. Misst die Ladezeit je Datei.
python3 tests/skins_laden_t.py game.html   erwartet: Abweichungen [] 0 []"""
import asyncio,sys
from playwright.async_api import async_playwright
JS="""()=>{const S=[...new Set(SKIN_LIST.map(e=>e.key.replace(/_s\\d+$/,'')))],o=[],fehlt=[];const roh={};for(const s of S){roh[s]=Object.getOwnPropertyNames(HR6.FIG).filter(k=>new RegExp('^'+s+'_s\\\\d').test(k));for(const k of roh[s])if(!(Object.getOwnPropertyDescriptor(HR6.FIG,k)||{}).get)fehlt.push('schon geladen '+k)}
 skinOrder().forEach(s=>skinsOf(s)); for(const s of S)for(const k of roh[s])if(!(Object.getOwnPropertyDescriptor(HR6.FIG,k)||{}).get)fehlt.push('Liste laedt '+k);
 for(const s of S){const e=SKIN_LIST.find(x=>x.key.startsWith(s+'_s')),id=e.key.slice(s.length+1);let t=performance.now();HR6.FIG[e.key+skinForm0(s)];const a=performance.now()-t;t=performance.now();skinWear(s,id);const b=performance.now()-t;skinWear(s,'');
  for(const k of roh[s]){const d=Object.getOwnPropertyDescriptor(HR6.FIG,k),h=Object.getOwnPropertyDescriptor(HR_ART,k);if(!d||d.get||!d.value)fehlt.push('FIG '+k);if(!h||h.get||!h.value)fehlt.push('ART '+k)} const neu=Object.keys(HR6.FIG).filter(k=>new RegExp('^'+s+'_s\\\\d').test(k)&&!roh[s].includes(k));if(neu.length)fehlt.push('nicht angemeldet '+neu);o.push([s,Math.round(a),Math.round(b)])}
 return [o,fehlt]}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND']); pg=await b.new_page(); er=[]; pg.on('pageerror',lambda e:er.append(str(e)[:150])); await pg.goto('file://'+sys.argv[1]); await pg.wait_for_timeout(2500)
    o,f=await pg.evaluate(JS); print('Datei laden / anlegen in ms:',*[f'{a} {b}/{c}' for a,b,c in sorted(o,key=lambda x:-x[1])],sep='  '); print('Abweichungen',f[:12],len(f),er); await b.close()
asyncio.run(main())
