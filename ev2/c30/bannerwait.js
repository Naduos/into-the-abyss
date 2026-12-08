/* ===== BANNERWAIT (08.12.): Banner erst nach dem Ergebnisfenster (HP-Leisten-Animation) eines Events =====
   Nutzer: "Beim Conductor liegt noch die hp animation vorne, wenn schon sein Banner kommt."
   Ursache: Events rufen GXE (Ergebnisfenster mit HP-/Gold-/Karten-Animation, oberste Ebene) und kurz danach banner(...)
   (Tram/Tunnel: GXE, 900 ms, Banner "The Conductor"; das Fenster laeuft noch ~2,2 s darueber).
   Loesung an einer Stelle: banner() wartet, solange das Ergebnisfenster noch steht (gxEvUntil). Ohne Fenster keine Verzoegerung.
   Nur Optik/Wartezeit, keine Zustandsaenderung -> koop-sicher. */
{ const _bn = banner;
  banner = async function(){
    try { if(!PREVIEW && !FASTFWD && typeof gxEvUntil !== 'undefined' && !(typeof gxOff === 'function' && gxOff())){
        const L = typeof gxEvLayer !== 'undefined' ? gxEvLayer : null, w = gxEvUntil - performance.now();
        if(L && L.isConnected && w > 0) await new Promise(r => setTimeout(r, Math.min(w, 6000))); } } catch(x){}
    return _bn.apply(this, arguments); }; }
