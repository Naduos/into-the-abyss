// 25.12.: Was jsdom fehlt (Zeichenflaeche, matchMedia, MessageChannel ...), als wirkungslose Platzhalter fuer dump.js und dump_ui.js.
module.exports = w => {
  const ctx = new Proxy(function(){}, {get:(t, k) => k === Symbol.toPrimitive ? () => 0 : k === 'data' ? new Uint8ClampedArray(4) : k === 'width' ? 0 : ctx, apply:() => ctx, set:() => true});
  w.HTMLCanvasElement.prototype.getContext = () => ctx; w.HTMLCanvasElement.prototype.toDataURL = () => 'data:,';
  w.matchMedia = w.matchMedia || (q => ({matches:false, media:q, addEventListener(){}, removeEventListener(){}, addListener(){}, removeListener(){}}));
  for(const n of ['MessageChannel', 'structuredClone']) if(!w[n]) w[n] = globalThis[n];
  for(const n of ['ResizeObserver', 'IntersectionObserver']) if(!w[n]) w[n] = class { observe(){} unobserve(){} disconnect(){} };
  // nur Export: ein Fehler in einem Zeitgeber (Anzeige) darf ihn nicht abbrechen
  process.on('uncaughtException', e => console.error('UEBERGANGEN', String(e && e.message).slice(0, 160)));
};
