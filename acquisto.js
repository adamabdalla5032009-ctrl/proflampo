// ProfLampo — pulsanti comuni a tutte le pagine:
// richiesta accesso, WhatsApp, segnala un problema, installa come app.
// I link WhatsApp funzionano anche senza questo file (sono già scritti nell'HTML):
// qui vengono solo migliorati (numero da config.js, dati del dispositivo, WhatsApp Web su computer).
(() => {
  const CFG = window.PROFLAMPO || {};
  const link = CFG.linkRichiesta || '';
  const wa = (CFG.whatsapp || '').replace(/\D/g, '');
  const $$ = s => [...document.querySelectorAll(s)];
  const fuori = (a, href) => { a.href = href; a.target = '_blank'; a.rel = 'noopener'; };
  const ua = navigator.userAgent;
  const mobile = /Android|iPhone|iPad|iPod|Mobile/i.test(ua) || (navigator.maxTouchPoints > 1 && /Mac/.test(ua));
  const installata = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

  /* Prezzo di lancio con scadenza */
  const fine = CFG.scadenzaLancio ? new Date(CFG.scadenzaLancio + 'T23:59:59') : null;
  const lancio = !!fine && new Date() <= fine;
  if (fine && !lancio && CFG.prezzoDopo) CFG.prezzo = CFG.prezzoDopo;
  $$('[data-lancio]').forEach(el => el.hidden = !lancio);
  $$('.prezzo-dopo').forEach(el => el.textContent = CFG.prezzoDopo || '');
  if (fine) $$('.scadenza').forEach(el => el.textContent = fine.toLocaleDateString('it-IT', {day: 'numeric', month: 'long'}));
  if (lancio) {
    const giorni = Math.ceil((fine - new Date()) / 86400000);
    $$('[data-countdown]').forEach(el => el.textContent = giorni <= 1 ? 'ultimo giorno!' : `mancano ${giorni} giorni`);
  }

  /* Modulo Google (alternativa via email) */
  $$('[data-contatto]').forEach(a => { if (link) fuori(a, link); });
  $$('.prezzo').forEach(el => el.textContent = CFG.prezzo || '9€');

  /* WhatsApp: sul telefono apre l'app, sul computer WhatsApp Web */
  const waLink = testo => mobile
    ? `https://api.whatsapp.com/send?phone=${wa}&text=${encodeURIComponent(testo)}`
    : `https://web.whatsapp.com/send?phone=${wa}&text=${encodeURIComponent(testo)}`;
  const dispositivo = () => {
    const so = /iPhone|iPad|iPod/.test(ua) || (mobile && /Mac/.test(ua)) ? 'iPhone/iPad' : /Android/.test(ua) ? 'Android' : /Mac/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows' : 'altro';
    const br = /Edg\//.test(ua) ? 'Edge' : /CriOS|Chrome\//.test(ua) ? 'Chrome' : /FxiOS|Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : 'altro';
    return `${so} · ${br}${installata ? ' · app installata' : ''}`;
  };
  if (wa) {
    $$('[data-buy]').forEach(a => fuori(a, waLink(`Ciao! Vorrei attivare ProfLampo (${CFG.prezzo || '9€'}). Come posso pagare?`)));
    $$('[data-whatsapp]').forEach(a => fuori(a, waLink('Ciao! Ho una domanda su ProfLampo: ')));
    $$('[data-segnala]').forEach(a => {
      const aggiorna = () => {
        const pagina = (location.pathname.split('/').pop() || 'index.html') + location.hash;
        fuori(a, waLink(`Segnalo un problema su ProfLampo\n\nPagina: ${pagina}\nDispositivo: ${dispositivo()}\n\nCosa è successo: `));
      };
      aggiorna();
      a.addEventListener('click', aggiorna); // aggiorna la scheda aperta (es. #verifiche)
    });
  }

  /* PayPal.me: l'importo segue il prezzo attuale (es. 9EUR, dopo la scadenza 15EUR) */
  const pp = (CFG.paypal || '').trim().replace(/^https?:\/\//, '').replace(/\/+$/, '');
  const importo = (CFG.prezzo || '9€').replace(',', '.').replace(/[^\d.]/g, '');
  $$('[data-paypal]').forEach(a => {
    if (!pp) { (a.closest('li') || a).hidden = true; return; }
    fuori(a, `https://${pp}/${importo}EUR`);
  });
  if (wa) $$('[data-pagato]').forEach(a => fuori(a, waLink('Ciao! Ho appena pagato ProfLampo con PayPal. Il nome sul pagamento è: ')));

  /* Installa come app */
  const btnInst = $$('[data-installa]');
  if (installata) btnInst.forEach(b => b.hidden = true);
  let richiesta = null;
  // data-installa="prompt": compare solo dove il browser sa installare da solo (Android, Chrome, Edge).
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault(); richiesta = e;
    if (!installata) $$('[data-installa="prompt"]').forEach(b => b.hidden = false);
  });
  btnInst.forEach(b => b.addEventListener('click', async e => {
    if (!richiesta) return; // niente prompt: il link porta alla guida
    e.preventDefault();
    richiesta.prompt();
    const r = await richiesta.userChoice; richiesta = null;
    if (r.outcome === 'accepted') btnInst.forEach(x => x.hidden = true);
  }));
  window.addEventListener('appinstalled', () => btnInst.forEach(x => x.hidden = true));

  /* Statistiche anonime (GoatCounter): solo visite e clic sui pulsanti, nessun cookie,
     nessun dato degli alunni. Si attivano scrivendo il codice in config.js (campo "statistiche"). */
  const sito = (CFG.statistiche || '').trim();
  const locale = /^(localhost|127\.|\[::1\])/.test(location.hostname) || location.protocol === 'file:';
  window.plConta = nome => {
    try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({path: nome, title: nome, event: true}); } catch {}
  };
  if (sito && !locale) {
    const sc = document.createElement('script');
    sc.async = true; sc.src = 'https://gc.zgo.at/count.js';
    sc.dataset.goatcounter = `https://${sito}.goatcounter.com/count`;
    document.head.appendChild(sc);
  }
  const conta = [['[data-paypal]', 'clic-paypal'], ['[data-pagato]', 'clic-pagato-whatsapp'], ['[data-buy]', 'clic-attiva-whatsapp'], ['[data-contatto]', 'clic-modulo'], ['[data-whatsapp]', 'clic-scrivici'],
                 ['[data-segnala]', 'clic-segnala'], ['[data-installa]', 'clic-installa'], ['a[href^="app.html"]', 'clic-apri-strumento'],
                 ['a[href^="guida.html"]', 'clic-guida']];
  conta.forEach(([sel, nome]) => $$(sel).forEach(a => a.addEventListener('click', () => window.plConta(nome))));

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
})();
