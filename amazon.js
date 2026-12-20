// Point "Buy on Amazon" links at the reader's own Amazon store.
// Guesses the country from the time zone, then the browser language;
// a reader can pick another store from the footer menu (remembered).
(function () {
  var STORES = {
    US: ['amazon.com', 'United States'], CA: ['amazon.ca', 'Canada'],
    GB: ['amazon.co.uk', 'United Kingdom'], AU: ['amazon.com.au', 'Australia'],
    DE: ['amazon.de', 'Germany'], FR: ['amazon.fr', 'France'],
    ES: ['amazon.es', 'Spain'], IT: ['amazon.it', 'Italy'],
    NL: ['amazon.nl', 'Netherlands'], BE: ['amazon.com.be', 'Belgium'],
    PL: ['amazon.pl', 'Poland'], SE: ['amazon.se', 'Sweden'],
    JP: ['amazon.co.jp', 'Japan'], IN: ['amazon.in', 'India'],
    BR: ['amazon.com.br', 'Brazil'], MX: ['amazon.com.mx', 'Mexico']
  };
  // Countries without their own store that shop at a neighbour's.
  var NEAR = { IE: 'GB', NZ: 'AU', AT: 'DE', CH: 'DE', LU: 'DE', PT: 'ES' };
  var TZ = {
    'Europe/London': 'GB', 'Europe/Dublin': 'IE', 'Europe/Berlin': 'DE',
    'Europe/Vienna': 'AT', 'Europe/Zurich': 'CH', 'Europe/Paris': 'FR',
    'Europe/Madrid': 'ES', 'Europe/Lisbon': 'PT', 'Europe/Rome': 'IT',
    'Europe/Amsterdam': 'NL', 'Europe/Brussels': 'BE', 'Europe/Warsaw': 'PL',
    'Europe/Stockholm': 'SE', 'Asia/Tokyo': 'JP', 'Asia/Kolkata': 'IN',
    'Asia/Calcutta': 'IN', 'America/Sao_Paulo': 'BR', 'America/Mexico_City': 'MX',
    'Pacific/Auckland': 'NZ'
  };
  var CA_TZ = /^America\/(Toronto|Montreal|Vancouver|Edmonton|Calgary|Winnipeg|Regina|Swift_Current|Halifax|Glace_Bay|Moncton|Goose_Bay|St_Johns|Whitehorse|Dawson|Dawson_Creek|Yellowknife|Inuvik|Iqaluit|Rankin_Inlet|Cambridge_Bay|Thunder_Bay|Nipigon|Rainy_River|Atikokan|Creston|Fort_Nelson)$/;

  function pick(cc) { cc = NEAR[cc] || cc; return STORES[cc] ? cc : null; }
  function guess() {
    try { var saved = localStorage.getItem('amazonStore'); if (STORES[saved]) return saved; } catch (e) {}
    var tz = '';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    if (CA_TZ.test(tz)) return 'CA';
    if (/^Australia\//.test(tz)) return 'AU';
    if (TZ[tz]) return pick(TZ[tz]);
    var langs = navigator.languages || [navigator.language || ''];
    for (var i = 0; i < langs.length; i++) {
      var m = /-([A-Za-z]{2})$/.exec(langs[i] || '');
      if (m && pick(m[1].toUpperCase())) return pick(m[1].toUpperCase());
    }
    return 'US';
  }
  function apply(cc) {
    var host = STORES[cc][0];
    var links = document.querySelectorAll('a.buy[href*="/dp/"]');
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      a.href = a.href.replace(/^https:\/\/www\.amazon\.[a-z.]+\//, 'https://www.' + host + '/');
      a.textContent = 'Buy on ' + host.charAt(0).toUpperCase() + host.slice(1);
    }
  }
  function menu(cc) {
    var foot = document.querySelector('footer');
    if (!foot || !document.querySelector('a.buy')) return;
    var label = document.createElement('label');
    label.className = 'store-pick';
    label.appendChild(document.createTextNode('Amazon store: '));
    var sel = document.createElement('select');
    Object.keys(STORES).forEach(function (k) {
      var o = document.createElement('option');
      o.value = k; o.textContent = STORES[k][1] + ' (' + STORES[k][0] + ')';
      if (k === cc) o.selected = true;
      sel.appendChild(o);
    });
    sel.addEventListener('change', function () {
      try { localStorage.setItem('amazonStore', sel.value); } catch (e) {}
      apply(sel.value);
    });
    label.appendChild(sel);
    foot.appendChild(label);
  }
  var cc = guess();
  apply(cc);
  menu(cc);
})();
