# 04.12.: Event-Gegner (ev2/c30/eventfoes2.js) - Quell-Patches. Wird am Ende von c30.py per exec ausgefuehrt (R vorhanden).
R("for(const e of acting){ e.block = 0; updateUnit(e); }", "for(const e of acting){ if(!(window.EF2 && EF2.keepBlock(e))) e.block = 0; updateUnit(e); }   // Thick Hide: Block bleibt")
R("h.status.poison--; updateUnit(h);", "if(!(window.EF2 && EF2.poisonHold())) h.status.poison--; updateUnit(h);   // Coiling Venom: Gift zerfaellt nicht")
R("if(e.status.intangible) delete e.status.intangible; else e.status.intangible = 1; updateUnit(e); }   // Phasing", "if(e.status.intangible) delete e.status.intangible; else { e.status.intangible = 1; if(window.EF2) EF2.phaseOn(e); } updateUnit(e); }   // Phasing (Candle Imps: 2 Runden)")
