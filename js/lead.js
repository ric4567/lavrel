/* Lavrel order form: saves the order to the sheet, counts the conversion, then opens WhatsApp with the order written.
   The kit's system.js checks the fields; this runs only once every field is valid. */
(() => {
  const C = window.LAVREL || {};
  const wa = String(C.whatsapp || '').replace(/\D/g, '');
  const sheet = String(C.planilha || '').trim();
  const ads = C.googleAds || {};

  /* tags: loaded only when an id is set */
  const tagId = ads.id || C.ga4;
  if (tagId) {
    const s = document.createElement('script');
    s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(tagId);
    document.head.append(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag('js', new Date());
    if (ads.id) gtag('config', ads.id);
    if (C.ga4) gtag('config', C.ga4);
  }
  const track = () => {
    if (!window.gtag) return;
    if (ads.id && ads.conversao) gtag('event', 'conversion', { send_to: ads.id + '/' + ads.conversao });
    if (C.ga4) gtag('event', 'generate_lead', { currency: 'BRL', value: 1 });
  };

  /* the joiners' link */
  const join = document.querySelector('[data-wa-join]');
  if (join && wa) join.href = 'https://wa.me/' + wa + '?text=' + encodeURIComponent('Olá! Tenho uma marcenaria em Joinville e quero receber pedidos da Lavrel.');

  const form = document.querySelector('#pedido form.form');
  if (!form) return;
  form.removeAttribute('action');
  const params = new URLSearchParams(location.search);

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!form.checkValidity()) return;           // system.js shows what to fix
    const data = new FormData(form);
    data.append('origem', params.get('utm_source') || (params.get('gclid') ? 'google-ads' : 'direto'));
    data.append('campanha', params.get('utm_campaign') || '');
    data.append('gclid', params.get('gclid') || '');
    data.append('pagina', location.href.split('#')[0]);

    if (sheet) {
      try { if (!navigator.sendBeacon(sheet, data)) throw 0; }
      catch { fetch(sheet, { method: 'POST', body: data, mode: 'no-cors', keepalive: true }).catch(() => {}); }
    }
    track();

    const v = k => (data.get(k) || '').toString().trim();
    const text = [
      'Olá! Quero orçamentos de móveis planejados.',
      '', 'Nome: ' + v('nome'), 'WhatsApp: ' + v('whatsapp'), 'Ambiente: ' + v('ambiente'),
      'Bairro: ' + v('bairro'), 'Imóvel pronto: ' + v('prazo'), 'Investimento: ' + v('orcamento')
    ].join('\n');
    const link = wa ? 'https://wa.me/' + wa + '?text=' + encodeURIComponent(text) : '';

    const done = document.createElement('div');
    done.className = 'order-done'; done.setAttribute('role', 'status'); done.tabIndex = -1;
    done.innerHTML = '<p class="order-done__title">Pedido recebido</p>' +
      '<p>As marcenarias chamam no seu WhatsApp em até um dia útil.</p>' +
      (link ? '<a class="btn btn--primary" target="_blank" rel="noopener">Confirmar no WhatsApp</a><p class="t-small muted">Se o WhatsApp não abriu, toque no botão acima.</p>' : '');
    if (link) done.querySelector('a').href = link;
    form.replaceWith(done);
    done.focus();
    if (link) setTimeout(() => { window.location.href = link; }, 350);
  });
})();
