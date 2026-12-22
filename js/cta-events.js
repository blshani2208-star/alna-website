/* Consent-gated CTA measurement. Sends only a fixed event name from data-ev, never page text or user input.
   demo_click, client_view and mail_open are interest signals, kept apart from any real sign-up event. */
document.addEventListener('click', function (event) {
  var el = event.target.closest && event.target.closest('[data-ev]');
  if (!el) return;
  var name = el.getAttribute('data-ev');
  if (!/^(demo_click|client_view|mail_open)$/.test(name)) return;
  var consent;
  try { consent = localStorage.getItem('alna-analytics-consent'); } catch (_) { return; }
  if (consent !== 'granted' || !window.__alnaGaLoaded || typeof window.gtag !== 'function') return;
  window.gtag('event', name, {language: document.documentElement.lang === 'he' ? 'he' : 'en', page: location.pathname, transport_type: 'beacon'});
});
