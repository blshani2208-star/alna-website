/* Consent-gated measurement. No network, storage or identifiers are added here. */
document.addEventListener('click', function (event) {
  var anchor = event.target.closest && event.target.closest('a[href]');
  if (!anchor) return;
  var destination;
  try { destination = new URL(anchor.href, location.href); } catch (_) { return; }
  if (destination.hostname !== 'calendly.com' || destination.pathname.replace(/\/$/, '') !== '/alna-insights') return;
  var consent;
  try { consent = localStorage.getItem('alna-analytics-consent'); } catch (_) { return; }
  if (consent !== 'granted' || !window.__alnaGaLoaded || typeof window.gtag !== 'function') return;
  window.gtag('event', 'booking_click', {language: document.documentElement.lang === 'he' ? 'he' : 'en', transport_type: 'beacon'});
});
