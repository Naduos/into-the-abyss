/* Heldenwahl: Link "Cards in Glossary" öffnet das Glossar auf den Karten der gewählten Subklasse */
document.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('#heroSelect .hs-gloss'); if(!b) return;
  ev.stopPropagation(); ev.preventDefault();
  const k = b.dataset.gl; if(!k) return;
  showGlossary('cards', k); setViewBack(null);   // Esc/Close führt direkt zurück zur Heldenwahl
}, true);
