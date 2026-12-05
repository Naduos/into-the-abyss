/* Token-Karten (token:true oder noPool) kommen nie in Belohnungs-/Shop-/Event-/Zufallspools (06.12.)
   Auslöser: Spark Arrow hat char:'ranger' ohne spec/basic -> stand in cardPool jedes Rangers (Rift Architect, Deadeye ...).
   Erzeugung (Chain Lightning, addTempCard) bleibt unberührt, sie nutzt keine Pools. Glossar: Spark Arrow nur unter Stormweaver. */
const _ntPool = cardPool;
cardPool = function(heroId, spec){ return _ntPool.apply(this, arguments).filter(k => { const d = CARDS[k]; return d && !d.token && !d.noPool; }); };
