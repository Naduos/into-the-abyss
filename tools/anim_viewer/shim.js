/* Kartenschau: laeuft vor dem Spiel. Kein Netz, kein echter Spielstand, nur ein Speicher fuer diesen Besuch. */
{
const m = new Map([['dc-tips', JSON.stringify({v:1, seen:[], intro:[], off:true, tutAsked:true, tutDone:true})]]);
const st = {getItem:k => m.has(String(k)) ? m.get(String(k)) : null, setItem:(k, v) => { m.set(String(k), String(v)); }, removeItem:k => { m.delete(String(k)); }, clear:() => m.clear(), key:i => [...m.keys()][i] ?? null, get length(){ return m.size; }};
Object.defineProperty(window, 'localStorage', {value:st, configurable:true});
window.fetch = () => Promise.reject(new Error('offline'));
window.KV_AC = [];
for(const n of ['AudioContext', 'webkitAudioContext']) if(window[n]){ const C = window[n]; window[n] = class extends C { constructor(...a){ super(...a); KV_AC.push(this); } }; }
}
