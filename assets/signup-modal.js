/* Godolphy · modal de alta rápida para la prueba gratuita (30 días, sin tarjeta).
   Uso: cualquier elemento con el atributo data-gd-signup abre el modal, o window.gdOpenSignup().
   Endpoint: POST https://api.godolphy.com/public/signup-trial (CORS solo www.godolphy.com / godolphy.com). */
(function () {
  // Versión inglesa (páginas /en/): mismos textos traducidos
  var TXT={"aria-label=\"Cerrar\"": "aria-label=\"Close\"", "Prueba Godolphy 30 días gratis": "Try Godolphy free for 30 days", "Sin tarjeta. Con todas las funciones del plan Pro. Solo necesitamos tu email para crear tu cuenta.": "No card needed. With every feature of the Pro plan. We just need your email to create your account.", "Tu email": "Your email", "tu@salon.com": "you@salon.com", "Acepto los <a href=\"/terminos-y-condiciones/\" target=\"_blank\" rel=\"noopener\">términos y condiciones</a> y la <a href=\"/politica-de-privacidad/\" target=\"_blank\" rel=\"noopener\">política de privacidad</a>.": "I accept the <a href=\"/terminos-y-condiciones/\" target=\"_blank\" rel=\"noopener\">terms and conditions</a> and the <a href=\"/politica-de-privacidad/\" target=\"_blank\" rel=\"noopener\">privacy policy</a> (in Spanish).", "Quiero recibir consejos y novedades de Godolphy por email (opcional).": "I’d like to receive tips and news from Godolphy by email (optional).", "Crear mi cuenta gratis": "Create my free account", "¿Ya tienes cuenta?": "Already have an account?", "Entra aquí": "Log in here", "Revisa tu correo": "Check your inbox", "Te hemos enviado un enlace para crear tu contraseña. Caduca en 24 horas. Si no lo ves, mira en la carpeta de spam o promociones.": "We’ve sent you a link to create your password. It expires in 24 hours. If you can’t see it, check your spam or promotions folder.", "Revisa el email: parece que no es correcto.": "Please check your email address: it doesn’t look right.", "Para crear la cuenta tienes que aceptar los términos y la política de privacidad.": "To create your account you need to accept the terms and the privacy policy.", "Creando tu cuenta…": "Creating your account…", "Ya tienes cuenta con este email.": "You already have an account with this email.", "Demasiados intentos. Inténtalo más tarde.": "Too many attempts. Please try again later.", "No hemos podido crear la cuenta. Inténtalo de nuevo en unos minutos.": "We couldn’t create your account. Please try again in a few minutes.", "No hemos podido conectar. Revisa tu conexión e inténtalo de nuevo.": "We couldn’t connect. Check your connection and try again."};
  var EN=(document.documentElement.lang||'').indexOf('en')===0;function tx(s){if(!EN||typeof s!=='string')return s;for(var k in TXT){s=s.split(k).join(TXT[k]);}return s;}
  if (window.gdOpenSignup) return;
  var ENDPOINT = 'https://api.godolphy.com/public/signup-trial';
  var LOGIN = 'https://app.godolphy.com/auth/sign-in';

  var TZ_COUNTRY = {
    'Europe/Madrid': 'ES', 'Atlantic/Canary': 'ES', 'Africa/Ceuta': 'ES', 'Europe/Andorra': 'AD', 'Europe/Lisbon': 'PT',
    'America/Mexico_City': 'MX', 'America/Monterrey': 'MX', 'America/Cancun': 'MX', 'America/Merida': 'MX', 'America/Tijuana': 'MX',
    'America/Chihuahua': 'MX', 'America/Hermosillo': 'MX', 'America/Mazatlan': 'MX', 'America/Matamoros': 'MX', 'America/Bahia_Banderas': 'MX',
    'America/Bogota': 'CO', 'America/Lima': 'PE', 'America/Santiago': 'CL', 'America/Caracas': 'VE', 'America/Montevideo': 'UY',
    'America/Asuncion': 'PY', 'America/La_Paz': 'BO', 'America/Guayaquil': 'EC', 'America/Panama': 'PA', 'America/Costa_Rica': 'CR',
    'America/Santo_Domingo': 'DO', 'America/Havana': 'CU', 'America/Guatemala': 'GT', 'America/Tegucigalpa': 'HN',
    'America/El_Salvador': 'SV', 'America/Managua': 'NI', 'America/Puerto_Rico': 'PR'
  };

  function tz() { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { return ''; } }
  function country(z) { if (!z) return ''; if (z.indexOf('America/Argentina/') === 0) return 'AR'; return TZ_COUNTRY[z] || ''; }
  function utm() { try { return window.gdGetUtm ? window.gdGetUtm() : {}; } catch (e) { return {}; } }
  // PostHog: embudo del modal (abrir → enviar → error/éxito → cerrar), siempre con las UTMs
  function ph(ev, extra) {
    try {
      if (!window.posthog || !posthog.capture) return;
      var p = {}, u = utm(); Object.keys(u).forEach(function (k) { p[k] = u[k]; });
      p.page = location.pathname;
      if (extra) Object.keys(extra).forEach(function (k) { p[k] = extra[k]; });
      posthog.capture(ev, p);
    } catch (x) {}
  }
  var phDone = false;

  var css = '' +
    '#gd-su{position:fixed;inset:0;z-index:100000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(2,2,30,.62);font-family:Poppins,system-ui,sans-serif}' +
    '#gd-su[hidden]{display:none!important}' +
    '#gd-su .b{position:relative;width:100%;max-width:440px;max-height:calc(100% - 32px);overflow:auto;background:#fff;color:#02021e;border-radius:20px;padding:30px 26px 24px;box-shadow:0 24px 60px rgba(0,0,0,.3)}' +
    '#gd-su h2{margin:0 0 6px;padding-right:34px;font-family:Gabarito,Poppins,sans-serif;font-size:27px;line-height:1.1;font-weight:800;letter-spacing:-.01em}' +
    '#gd-su .s{margin:0 0 18px;font-size:14.5px;line-height:1.5;color:#45455e}' +
    '#gd-su label.e{display:block;font-size:13px;font-weight:600;margin:0 0 6px}' +
    '#gd-su input[type=email]{width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:13px 14px;border:1.5px solid #cfcfe0;border-radius:12px;outline:none;color:#02021e;background:#fff}' +
    '#gd-su input[type=email]:focus{border-color:#621cff;box-shadow:0 0 0 3px rgba(98,28,255,.18)}' +
    '#gd-su .ck{display:flex;gap:10px;align-items:flex-start;margin:12px 0 0;font-size:13px;line-height:1.45;color:#45455e;cursor:pointer}' +
    '#gd-su .ck input{margin:2px 0 0;width:17px;height:17px;flex:none;accent-color:#621cff}' +
    '#gd-su .ck a{color:#621cff}' +
    '#gd-su .er{min-height:18px;margin:8px 0 0;font-size:13px;color:#c0233b}' +
    '#gd-su .er a{color:#621cff;font-weight:600}' +
    '#gd-su button.go{width:100%;margin:10px 0 0;font:inherit;font-size:16px;font-weight:700;padding:14px;border:0;border-radius:12px;background:#621cff;color:#fff;cursor:pointer}' +
    '#gd-su button.go:disabled{opacity:.6;cursor:wait}' +
    '#gd-su button.go:focus-visible,#gd-su .x:focus-visible{outline:3px solid #EEFE3A;outline-offset:2px}' +
    '#gd-su .x{position:absolute;top:12px;right:12px;width:36px;height:36px;border:0;border-radius:50%;background:#f1f0f7;color:#02021e;font-size:20px;line-height:1;cursor:pointer}' +
    '#gd-su .ft{margin:12px 0 0;font-size:12.5px;color:#6b6b80;text-align:center}' +
    '#gd-su .ft a{color:#621cff;font-weight:600}' +
    '#gd-su .hp{position:absolute!important;left:-10000px!important;top:auto!important;width:1px!important;height:1px!important;overflow:hidden!important}' +
    '#gd-su .ok{text-align:center;padding:8px 0 4px}#gd-su .ok h2{padding-right:0}' +
    '#gd-su .ok .ic{width:56px;height:56px;margin:0 auto 14px;border-radius:50%;background:#EEFE3A;display:flex;align-items:center;justify-content:center;font-size:28px}';

  var html = '' +
    '<div class="b" role="dialog" aria-modal="true" aria-labelledby="gd-su-t">' +
      '<button type="button" class="x" aria-label="Cerrar">&times;</button>' +
      '<div class="f">' +
        '<h2 id="gd-su-t">Prueba Godolphy 30 días gratis</h2>' +
        '<p class="s">Sin tarjeta. Con todas las funciones del plan Pro. Solo necesitamos tu email para crear tu cuenta.</p>' +
        '<form novalidate>' +
          '<label class="e" for="gd-su-email">Tu email</label>' +
          '<input id="gd-su-email" name="email" type="email" autocomplete="email" inputmode="email" placeholder="tu@salon.com" required>' +
          '<div class="hp" aria-hidden="true"><label for="gd-su-website">Web</label><input id="gd-su-website" name="website" type="text" autocomplete="off" tabindex="-1"></div>' +
          '<label class="ck"><input id="gd-su-terms" type="checkbox"> <span>Acepto los <a href="/terminos-y-condiciones/" target="_blank" rel="noopener">términos y condiciones</a> y la <a href="/politica-de-privacidad/" target="_blank" rel="noopener">política de privacidad</a>.</span></label>' +
          '<label class="ck"><input id="gd-su-mkt" type="checkbox"> <span>Quiero recibir consejos y novedades de Godolphy por email (opcional).</span></label>' +
          '<p class="er" role="alert" aria-live="polite"></p>' +
          '<button type="submit" class="go">Crear mi cuenta gratis</button>' +
        '</form>' +
        '<p class="ft">¿Ya tienes cuenta? <a href="' + LOGIN + '">Entra aquí</a></p>' +
      '</div>' +
      '<div class="ok" hidden>' +
        '<div class="ic" aria-hidden="true">✉</div>' +
        '<h2>Revisa tu correo</h2>' +
        '<p class="s">Te hemos enviado un enlace para crear tu contraseña. Caduca en 24 horas. Si no lo ves, mira en la carpeta de spam o promociones.</p>' +
      '</div>' +
    '</div>';

  var root, form, emailIn, termsIn, mktIn, hpIn, err, btn, lastFocus;

  function build() {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    root = document.createElement('div'); root.id = 'gd-su'; root.hidden = true; root.innerHTML = tx(html);
    document.body.appendChild(root);
    form = root.querySelector('form'); emailIn = root.querySelector('#gd-su-email');
    termsIn = root.querySelector('#gd-su-terms'); mktIn = root.querySelector('#gd-su-mkt');
    hpIn = root.querySelector('#gd-su-website'); err = root.querySelector('.er'); btn = root.querySelector('.go');
    root.querySelector('.x').addEventListener('click', close);
    root.addEventListener('click', function (e) { if (e.target === root) close(); });
    document.addEventListener('keydown', function (e) {
      if (root.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') trap(e);
    });
    form.addEventListener('submit', submit);
  }

  function trap(e) {
    var f = [].slice.call(root.querySelectorAll('a[href],button,input:not([tabindex="-1"])')).filter(function (n) { return n.offsetParent !== null; });
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  // Door of the sign-up (?entrada=… on the link that opened the modal, else on the page URL), 27/12/2026
  var entrada = '';
  function entryOf(e) {
    try {
      var a = e && e.target && e.target.closest && e.target.closest('a[href]');
      var v = a ? new URL(a.href).searchParams.get('entrada') : null;
      return (v || new URLSearchParams(location.search).get('entrada') || '').slice(0, 32);
    } catch (x) { return ''; }
  }
  function open(e) {
    entrada = entryOf(e);
    if (e && e.preventDefault) e.preventDefault();
    if (!root) build();
    lastFocus = document.activeElement;
    root.querySelector('.f').hidden = false; root.querySelector('.ok').hidden = true;
    err.innerHTML = ''; btn.disabled = false; btn.textContent = tx('Crear mi cuenta gratis');
    root.hidden = false; document.documentElement.style.overflow = 'hidden';
    setTimeout(function () { emailIn.focus(); }, 30);
    try { if (window.gtag) gtag('event', 'signup_modal_open'); } catch (x) {}
    phDone = false; ph('signup_modal_open', { trigger: (e && e.target && e.target.closest && (e.target.closest('[data-cta]') || {}).getAttribute) ? e.target.closest('[data-cta]').getAttribute('data-cta') : (e ? 'click' : 'auto') });
  }

  function close() {
    if (!root.hidden) ph('signup_close', { completed: phDone });
    root.hidden = true; document.documentElement.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function showErr(t) { err.innerHTML = tx(t); }

  function success() {
    root.querySelector('.f').hidden = true; root.querySelector('.ok').hidden = false;
    phDone = true;
    var props = {}, u = utm();
    Object.keys(u).forEach(function (k) { props[k] = u[k]; });
    try { if (window.gtag) gtag('event', 'sign_up', Object.assign({ method: 'email' }, props)); } catch (x) {}
    try { if (window.fbq) fbq('track', 'CompleteRegistration', props); } catch (x) {}
    try { if (window.ttq) ttq.track('CompleteRegistration', props); } catch (x) {}
    try { if (window.posthog) posthog.capture('trial_signup', props); } catch (x) {}
    identify((emailIn.value || '').trim());
    root.querySelector('.x').focus();
  }

  // One person on the web and in the app (24/11/2026): the salon opens the app from the
  // email link (no ?ph_did), so both sides identify with the same SHA-256 of the email.
  function identify(email) {
    try {
      if (!window.posthog || !email || !window.crypto || !crypto.subtle) return;
      crypto.subtle.digest('SHA-256', new TextEncoder().encode(email.toLowerCase())).then(function (buf) {
        var hex = Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
        posthog.identify('e_' + hex);
      });
    } catch (x) {}
  }

  function submit(e) {
    e.preventDefault();
    var email = (emailIn.value || '').trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { ph('signup_error', { code: 'client_invalid_email' }); showErr('Revisa el email: parece que no es correcto.'); emailIn.focus(); return; }
    if (!termsIn.checked) { ph('signup_error', { code: 'client_terms_required' }); showErr('Para crear la cuenta tienes que aceptar los términos y la política de privacidad.'); termsIn.focus(); return; }
    ph('signup_submit', { marketing_consent: !!mktIn.checked });
    showErr(''); btn.disabled = true; btn.textContent = tx('Creando tu cuenta…');
    var z = tz(), c = country(z), u = utm();
    var body = {
      email: email, timezone: z, accept_terms: true, marketing_consent: !!mktIn.checked,
      utm_source: u.utm_source || '', utm_medium: u.utm_medium || '', utm_campaign: u.utm_campaign || '', utm_content: u.utm_content || '',
      referrer: document.referrer || '', website: hpIn.value || ''
    };
    if (entrada) body.entrada = entrada;
    if (c) body.country = c;
    fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { return { s: r.status, d: d || {} }; }); })
      .then(function (res) {
        var code = res.d.code;
        if (res.s === 201) return success();
        ph('signup_error', { code: code || ('http_' + res.s), status: res.s });
        if (res.s === 409 || code === 'exists') showErr('Ya tienes cuenta con este email. <a href="' + LOGIN + '">Entra aquí</a>');
        else if (code === 'invalid_email') { showErr('Revisa el email: parece que no es correcto.'); emailIn.focus(); }
        else if (code === 'terms_required') showErr('Para crear la cuenta tienes que aceptar los términos y la política de privacidad.');
        else if (res.s === 429 || code === 'rate_limited') showErr('Demasiados intentos. Inténtalo más tarde.');
        else showErr('No hemos podido crear la cuenta. Inténtalo de nuevo en unos minutos.');
        btn.disabled = false; btn.textContent = tx('Crear mi cuenta gratis');
      })
      .catch(function () {
        ph('signup_error', { code: 'network' });
        showErr('No hemos podido conectar. Revisa tu conexión e inténtalo de nuevo.');
        btn.disabled = false; btn.textContent = tx('Crear mi cuenta gratis');
      });
  }

  // lp_cta_click en todas las páginas (landings, sectores, funcionalidades…): página, texto del botón y destino.
  var SIGNUP_SEL = 'a[href^="https://app.godolphy.com/auth/sign-up"]';
  function trackCta(el) {
    try {
      if (el.closest('#gd-su')) return;
      var href = el.getAttribute('href') || '';
      var dest = (el.hasAttribute('data-gd-signup') || el.matches(SIGNUP_SEL)) ? 'signup'
        : /plantilla|descargas|guia-/.test(href) ? 'lead_magnet'
        : /dashboard/.test(href) ? 'dashboard' : 'otro';
      var m = location.pathname.match(/^\/lp\/([^\/]+)/);
      ph('lp_cta_click', {
        lp: m ? m[1] : '',
        position: el.getAttribute('data-cta') || '',
        text: (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 80),
        destination: dest,
        sector: (document.body && document.body.getAttribute('data-sector')) || ''
      });
    } catch (x) {}
  }
  window.gdOpenSignup = open;
  // Clic retenido por tracking.js antes de que este script cargara: se registra y se abre ahora.
  if (window.__gdQueuedSignup) {
    var q = window.__gdQueuedSignup; window.__gdQueuedSignup = null;
    trackCta(q);
    open({ target: q, preventDefault: function () {} });
  }
  // Enlace directo: cualquier página con ?alta=1 abre el modal al cargar (las UTM de la URL se conservan)
  try {
    if (new URLSearchParams(location.search).get('alta') === '1') {
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { open(); });
      else open();
    }
  } catch (e) {}
  document.addEventListener('click', function (e) {
    var c = e.target && e.target.closest && e.target.closest('[data-cta],[data-gd-signup],' + SIGNUP_SEL);
    if (c) trackCta(c);
    var t = e.target && e.target.closest && e.target.closest('[data-gd-signup]');
    if (t) return open(e);
    // Links to the long sign-up page open the quick modal instead (email only).
    // Ctrl/Cmd/middle click keep the link (new tab); without JS the link still works.
    var a = e.target && e.target.closest && e.target.closest(SIGNUP_SEL);
    if (a && a.hasAttribute('data-gd-direct')) return; // enlace que debe ir directo a la app (p. ej. ?entrada=plan)
    if (a && !e.defaultPrevented && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      open(e);
    }
  });
})();
