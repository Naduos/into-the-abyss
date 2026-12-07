/* 08.12. (Nutzer): Guard hoechstens 50 % (GUARD_MAX) – Obergrenze steht jetzt auch im Status-Tooltip. */
try { STATUS.guard.tip = n => `Guard ${n}: takes ${Math.round(Math.min(GUARD_MAX, n * GUARD_PCT) * 100)}% less damage (max ${Math.round(GUARD_MAX * 100)}%). Each hit taken removes 1 stack.`; } catch(e){}
try { for(const g of GLOSS_STATUS) if(g[1] === 'Guard (Brawler)') g[2] = `Each stack: ${Math.round(GUARD_PCT * 100)}% less damage taken, stacks up to at most ${Math.round(GUARD_MAX * 100)}%. Every hit taken removes 1 stack.`; } catch(e){}
