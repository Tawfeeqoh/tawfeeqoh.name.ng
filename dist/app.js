// The page and all destination links work without JavaScript.
const internalLinks = document.querySelectorAll('a[href^="#"]');
internalLinks.forEach(link => link.addEventListener('click', () => {
  const id = link.getAttribute('href').slice(1);
  const target = document.getElementById(id);
  if (target) {
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({preventScroll: true});
  }
}));

// Location-aware pricing. Default HTML is the Nigerian price, so no-JS still shows a price.
// Detection: ipapi.co (3s timeout, fail silently), fallback Africa/Lagos timezone, else USD.
// Manual toggle buttons override detection. No navigator.geolocation is used.
(function () {
  var toggles = document.querySelectorAll('.price-toggle button[data-currency]');
  if (!toggles.length) return;
  function applyCurrency(code) {
    var isNGN = code === 'NGN';
    document.querySelectorAll('[data-price-ng]').forEach(function (el) {
      var value = isNGN ? el.getAttribute('data-price-ng') : el.getAttribute('data-price-intl');
      if (value) {
        var struck = el.querySelector('s');
        if (struck) struck.textContent = value; else el.textContent = value;
        el.style.display = '';
      } else { el.style.display = 'none'; }
    });
    document.querySelectorAll('[data-price-note-ng]').forEach(function (el) {
      el.textContent = isNGN ? el.getAttribute('data-price-note-ng') : el.getAttribute('data-price-note-intl');
    });
    toggles.forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-currency') === code ? 'true' : 'false');
    });
  }
  toggles.forEach(function (btn) {
    btn.addEventListener('click', function () { applyCurrency(btn.getAttribute('data-currency')); });
  });
  function detect() {
    try {
      var tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (tz === 'Africa/Lagos') return 'NGN';
    } catch (e) {}
    return 'USD';
  }
  try {
    var controller = new AbortController();
    var timer = setTimeout(function () { controller.abort(); }, 3000);
    fetch('https://ipapi.co/json/', { signal: controller.signal })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        clearTimeout(timer);
        if (data && data.country_code) applyCurrency(data.country_code === 'NG' ? 'NGN' : 'USD');
        else applyCurrency(detect());
      })
      .catch(function () { clearTimeout(timer); applyCurrency(detect()); });
  } catch (e) { applyCurrency(detect()); }
})();
