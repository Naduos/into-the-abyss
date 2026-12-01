const fs=require('fs');
const src=fs.readFileSync('enemy_art.js','utf8')+'\n'+fs.readFileSync('biome_data.js','utf8').replace(/^const affixOn.*$/m,'');
const S={}; const alive=()=>[];
const f=new Function('S','alive','applyStatus','sleep','summonMinion','gainBlock', src+'; return {BIOME_ENEMIES,BIOME_ELITES,BIOME_BOSSES,enemyArt};');
const M=f(S,alive);
let cells=[];
for(const [k,d] of Object.entries(M.BIOME_ENEMIES)) cells.push([k,M.enemyArt(d.art)]);
for(const [k,d] of Object.entries(M.BIOME_ELITES)){ if(d.parts) d.parts.forEach(p=>cells.push([p.key,M.enemyArt(p.art)])); else if(typeof d.art==='object') cells.push([k,M.enemyArt(d.art)]); }
cells.push(['khepri',M.enemyArt(M.BIOME_BOSSES.khepri.art)]);
fs.writeFileSync('sheet.html',`<html><body style="background:#2a2236;margin:0;display:flex;flex-wrap:wrap;width:1600px">${cells.map(([k,s])=>`<div style="width:160px;height:200px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;color:#fff;font:11px sans-serif">${s.replace(/width="\d+" height="\d+"/,'width="124" height="150"')}<div>${k}</div></div>`).join('')}</body></html>`);
console.log(cells.length);
