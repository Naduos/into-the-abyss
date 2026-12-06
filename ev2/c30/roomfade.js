/* ===== Blende auch bei Event -> Lagerfeuer / Karawanen-Laden (06.12.) =====
   Der normale Raumwechsel nutzt gxRoomFx() (Iris-Blende + Whoosh, rein visuell). Das versteckte Lagerfeuer (Event 'campfire')
   und der Karawanen-Laden (Event 'escort') schalteten hart um. Nur Optik: kein Eingriff in S oder Aktionen, in allen Clients lokal gleich. */
{ const _ec = enterRoomCamp; enterRoomCamp = function(){ try { gxRoomFx(); } catch(e){} return _ec.apply(this, arguments); }; }
{ const _cs = caravanShopOpen; caravanShopOpen = function(){ try { gxRoomFx(); } catch(e){} return _cs.apply(this, arguments); }; }
