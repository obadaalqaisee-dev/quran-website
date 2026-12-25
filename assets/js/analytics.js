// Google Analytics (same measurement ID as the original site). Nothing is requested from Google, and no cookie is set,
// until the visitor agrees (features/consent.js stores the answer and announces a change).
(function () {
  var ID = 'G-PMNKGK1Y97';
  var KEY = 'analyticsConsent';
  var started = false;

  function start() {
    window['ga-disable-' + ID] = false;
    if (started) return;
    started = true;
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    window.gtag = gtag;
    gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    gtag('js', new Date());
    gtag('config', ID, { allow_google_signals: false });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(s);
  }

  // Consent withdrawn: stop at once and remove the cookies Google Analytics made.
  function stop() {
    window['ga-disable-' + ID] = true;
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (!/^_ga/.test(name)) return;
      ['', '; domain=' + location.hostname, '; domain=.' + location.hostname].forEach(function (d) {
        document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
      });
    });
  }

  var answer = null;
  try { answer = localStorage.getItem(KEY); } catch (e) { /* no storage: no analytics */ }
  if (answer === 'yes') start();
  document.addEventListener('analyticsconsent', function (e) { if (e.detail === 'yes') start(); else stop(); });
})();
