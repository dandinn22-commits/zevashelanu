/* ===== מעקב המרות – הצבע שלנו =====
   כאן בלבד מעדכנים את התוויות. כל שאר הדפים משתמשים בקובץ הזה.
   תווית המרה = החלק שאחרי הלוכסן ב-send_to, למשל:  'AW-18477957669/AbCdEfGh12'  ->  'AbCdEfGh12'  */
(function(){
  var ADS_ID = 'AW-18477957669';
  var GA4_ID = 'G-NXC4DYHVZG';            // מזהה גוגל אנליטיקס, מתחיל ב-G-  (אם ריק – לא נשלח)
  // רישום לחיצות על טלפון/ווטסאפ בלשונית "לחיצות" בגיליון "לידים - הצבע שלנו"
  var CLICK_LOG = 'https://script.google.com/macros/s/AKfycbyaK3u9JmNjgzM_41AvY8_ECwkq9Ve7_uUu-V_mmV48PewsWlR-0urMT6gu7q3XicxS5w/exec';
  var LABELS = {
    form:     '-uzZCMiJl5MdEKWE_epE', // שליחת טופס (נמדד בדף התודה)
    call:     'XSQECNHbtZQdEKWE_epE', // לחיצה על מספר הטלפון
    whatsapp: '03htCLzkxZQdEKWE_epE'  // לחיצה על ווטסאפ
  };

  // זיהוי מבקר שהגיע ממודעה בגוגל אדס או במטא (נשמר לכל הביקור, גם במעבר בין עמודים)
  window.leadSource = '';
  try {
    var qs = location.search;
    if (/[?&](gclid|gbraid|wbraid)=/.test(qs)) sessionStorage.setItem('lead_source', 'גוגל אדס');
    else if (/[?&]utm_source=(fb|ig|facebook|instagram|meta)(&|$)/i.test(qs) && /[?&]utm_medium=(paid|paid_social|paidsocial|cpc|ads?)(&|$)/i.test(qs)) sessionStorage.setItem('lead_source', 'מטא ממומן');
    else if (/[?&]utm_medium=cpc/.test(qs)) sessionStorage.setItem('lead_source', 'גוגל אדס');
    window.leadSource = sessionStorage.getItem('lead_source') || '';
  } catch(e) {}

  // ביקורים של בעל העסק לא נספרים: נכנסים פעם אחת בכל מכשיר לכתובת zevashelanu.com/?own=1
  // ביטול: zevashelanu.com/?own=0
  try {
    if (/[?&]own=1(&|$)/.test(location.search)) localStorage.setItem('own_visit', '1');
    if (/[?&]own=0(&|$)/.test(location.search)) localStorage.removeItem('own_visit');
    if (localStorage.getItem('own_visit') === '1') { window.trackConversion = function(){}; return; }
  } catch(e) {}

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function(){ dataLayer.push(arguments); };
  // טעינת גוגל (אדס+אנליטיקס) אחרי שהדף סיים להיטען – כדי שהאתר יופיע מהר בסלולר.
  // האירועים נשמרים בתור ונשלחים ברגע שהקוד של גוגל נטען, כך ששום המרה לא הולכת לאיבוד.
  if (!document.querySelector('script[src*="googletagmanager.com/gtag/js"]')) {
    var loadGtag = function(){
      var s = document.createElement('script');
      s.async = true;
      s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ADS_ID;
      document.head.appendChild(s);
    };
    if (document.readyState === 'complete') loadGtag();
    else window.addEventListener('load', loadGtag);
  }
  gtag('js', new Date());
  gtag('config', ADS_ID, { allow_enhanced_conversions: true });
  if (GA4_ID) gtag('config', GA4_ID);



  // ===== פיקסל של מטא (פייסבוק ואינסטגרם) =====
  // נטען אחרי שהדף סיים להיטען, כמו הקוד של גוגל. אין התנגשות: לגוגל יש gtag ו-dataLayer, ולמטא יש fbq.
  var META_PIXEL_ID = '30305914058992918';
  if (META_PIXEL_ID && !window.fbq) {
    var n = window.fbq = function(){ n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
    if (!window._fbq) window._fbq = n;
    n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
    fbq('init', META_PIXEL_ID);
    fbq('track', 'PageView');
    var loadPixel = function(){
      var s = document.createElement('script');
      s.async = true;
      s.src = 'https://connect.facebook.net/en_US/fbevents.js';
      document.head.appendChild(s);
    };
    if (document.readyState === 'complete') loadPixel();
    else window.addEventListener('load', loadPixel);
  }
  var META_EVENTS = { form: 'Lead', call: 'Contact', whatsapp: 'Contact' };

  var GA4_EVENTS = { form: 'generate_lead', call: 'click_call', whatsapp: 'click_whatsapp' };

  // מונע ספירה כפולה: לחיצה על טלפון או ווטסאפ נספרת פעם אחת בלבד בכל ביקור.
  // (מי שלוחץ שוב ושוב על הטלפון נספר פעם אחת. טופס נספר בכל שליחה אמיתית, ולא ברענון דף התודה.)
  function firstInVisit(key){
    try {
      if (sessionStorage.getItem('conv_' + key)) return false;
      sessionStorage.setItem('conv_' + key, '1');
    } catch(e) {}
    return true;
  }

  window.trackConversion = function(kind){
    try {
      if (kind !== 'form' && !firstInVisit(kind)) return;
      if (LABELS[kind]) gtag('event', 'conversion', { send_to: ADS_ID + '/' + LABELS[kind] });
      if (GA4_ID) gtag('event', GA4_EVENTS[kind] || kind, { page_path: location.pathname });
      // במטא טלפון וווטסאפ הם אותו אירוע (יצירת קשר), ולכן נספר פעם אחת בביקור גם אם לחצו על שניהם
      if (window.fbq && META_EVENTS[kind] && (kind === 'form' || firstInVisit('meta_contact'))) {
        fbq('track', META_EVENTS[kind], { content_name: kind });
      }
    } catch(e) {}
  };

  function logClick(kind){
    if (!CLICK_LOG) return;
    try {
      var data = new URLSearchParams({ type: 'click', kind: kind, page: location.pathname + (window.leadSource ? ' – ' + window.leadSource : '') });
      if (navigator.sendBeacon) navigator.sendBeacon(CLICK_LOG, data);
      else fetch(CLICK_LOG, { method: 'POST', mode: 'no-cors', keepalive: true, body: data });
    } catch(e) {}
  }

  // לחיצות על טלפון ווטסאפ בכל מקום באתר
  document.addEventListener('click', function(e){
    var a = e.target && e.target.closest ? e.target.closest('a') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    var kind = '';
    if (href.indexOf('tel:') === 0) kind = 'call';
    else if (href.indexOf('wa.me') > -1 || href.indexOf('api.whatsapp.com') > -1) kind = 'whatsapp';
    if (!kind) return;
    // בדף התודה הליד כבר נספר – לא סופרים המרה נוספת, רק רושמים בגיליון
    if (location.pathname.indexOf('thank-you') === -1) trackConversion(kind);
    logClick(kind);
  }, true);
})();
