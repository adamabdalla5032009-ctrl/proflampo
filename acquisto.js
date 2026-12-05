// Collega i pulsanti "Richiedi l'accesso" e i contatti all'email in config.js
(() => {
  const CFG = window.PROFLAMPO || {};
  const email = CFG.email || '';
  const pronta = email && !email.startsWith('TUA_EMAIL');
  const prezzo = CFG.prezzo || '9€';

  const oggetto = 'Richiesta accesso ProfLampo';
  const corpo = `Ciao! Vorrei acquistare ProfLampo (${prezzo}) pagando con bonifico.\n\nNome e cognome:\nScuola (facoltativo):\n\nGrazie!`;
  const mailtoAcquisto = `mailto:${email}?subject=${encodeURIComponent(oggetto)}&body=${encodeURIComponent(corpo)}`;

  const avviso = e => { e.preventDefault(); alert("L'email di contatto non è ancora configurata (file config.js)."); };

  document.querySelectorAll('[data-buy]').forEach(a => {
    if (pronta) a.href = mailtoAcquisto; else a.addEventListener('click', avviso);
  });
  document.querySelectorAll('[data-email]').forEach(a => {
    if (pronta) a.href = 'mailto:' + email; else a.addEventListener('click', avviso);
    if (a.hasAttribute('data-email-text')) a.textContent = email;
  });
  document.querySelectorAll('.email-text').forEach(el => el.textContent = email);
  document.querySelectorAll('.prezzo').forEach(el => el.textContent = prezzo);
})();
