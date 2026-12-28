// Google Analytics (same measurement ID as the original site). It runs from the first visit,
// as the owner decided, unless the visitor turned it off on the privacy page (features/consent.js stores the choice and
// announces a change) or the browser sends the Global Privacy Control signal.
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

  var answer = 'no'; // without storage a refusal could not be remembered: no analytics
  try { answer = localStorage.getItem(KEY); } catch (e) { /* no storage */ }
  if (answer === 'yes' || (answer !== 'no' && !navigator.globalPrivacyControl)) start();
  document.addEventListener('analyticsconsent', function (e) { if (e.detail === 'yes') start(); else stop(); });
})();
