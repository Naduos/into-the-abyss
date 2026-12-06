/* ===== Blende bei Event -> Lagerfeuer / Karawanen-Laden (06.12.) =====
   Der normale Raumwechsel nutzt gxRoomFx() (Iris-Blende + Whoosh, rein visuell). Das versteckte Lagerfeuer (Event 'campfire')
   und der Karawanen-Laden (Event 'escort') schalteten hart um. Nur Optik: kein Eingriff in S oder Aktionen, in allen Clients lokal gleich.
   Lagerfeuer: Banner 'A hidden campfire!' steht OHNE Blende davor, die Blende kommt erst beim Wechsel Banner -> Lagerfeuer.
   enterRoom ruft gxRoomFx() am Anfang auf, bevor der Event-Typ feststeht: bei Event-Räumen wird sie einen Tick zurückgestellt
   und entfällt, sobald das Lagerfeuer-Banner kommt (alles synchron in enterRoom, daher sicher). */
let _rfEvEnter = false, _rfHidden = false;
{ const _gx = gxRoomFx; gxRoomFx = function(){
    if(!_rfEvEnter) return _gx.apply(this, arguments);
    if(!S.room) return;                                                   // wie im Original: erster Raum ohne Blende
    setTimeout(() => { if(!_rfHidden) try { _gx(); } catch(e){} }, 0); }; }
{ const _er = enterRoom; enterRoom = function(type){
    _rfHidden = false; _rfEvEnter = type === 'event';
    try { return _er.apply(this, arguments); } finally { _rfEvEnter = false; } }; }
{ const _bn = banner; banner = function(text){ if(text === 'A hidden campfire!') _rfHidden = true; return _bn.apply(this, arguments); }; }
{ const _ec = enterRoomCamp; enterRoomCamp = function(){ try { gxRoomFx(); } catch(e){} return _ec.apply(this, arguments); }; }
{ const _cs = caravanShopOpen; caravanShopOpen = function(){ try { gxRoomFx(); } catch(e){} return _cs.apply(this, arguments); }; }
