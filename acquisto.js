// Collega i pulsanti "Richiedi l'accesso" e i link di contatto al modulo in config.js
(() => {
  const CFG = window.PROFLAMPO || {};
  const link = CFG.linkRichiesta || '';

  document.querySelectorAll('[data-buy], [data-contatto]').forEach(a => {
    if (link) {
      a.href = link;
      a.target = '_blank';
      a.rel = 'noopener';
    } else {
      a.addEventListener('click', e => { e.preventDefault(); alert('Il modulo di richiesta non è ancora configurato (file config.js).'); });
    }
  });
  document.querySelectorAll('.prezzo').forEach(el => el.textContent = CFG.prezzo || '9€');
})();
