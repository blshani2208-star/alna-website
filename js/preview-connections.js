(function () {
  var root = document.getElementById('alna-complete-preview');
  if (!root) return;
  var menu = root.querySelector('.aw-mobile-menu');
  var nav = root.querySelector('.aw-nav');
  function close() { nav.classList.remove('is-open'); menu.setAttribute('aria-expanded', 'false'); }
  menu.addEventListener('click', function () { var open = menu.getAttribute('aria-expanded') !== 'true'; nav.classList.toggle('is-open', open); menu.setAttribute('aria-expanded', String(open)); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { close(); } });
})();
