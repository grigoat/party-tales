/* Быстрая заявка (декабрь 2026).
   Кнопки с атрибутом data-quick открывают окно на три поля вместо перехода
   на contacts.html (ссылка остаётся запасным вариантом без JS).
   На телефоне внизу — панель «Цены · Оставить заявку» (кроме страницы контактов).
   Заявка уходит в тот же /api/lead, что и большая форма → Telegram. */
(function () {
  'use strict';

  var WA = 'https://wa.me/message/LN7LBQU5QT4QI1';
  // Категории — как фильтры галереи; цена берётся из тех же ключей, что в «Услугах».
  var CATS = [
    { id: 'newyear',     price: 'index.shop.newyear' },
    { id: 'girls',       price: 'services.card5.price' },
    { id: 'boys',        price: 'services.card6.price' },
    { id: 'him',         price: 'services.card2.price' },
    { id: 'teens',       price: 'services.card4.price' },
    { id: 'love',        price: 'services.card3.price' },
    { id: 'photozone',   price: 'gallery.offer.photozone.price' },
    { id: 'ceiling',     price: 'services.card7.price' },
    { id: 'surprisebox', price: 'services.card1.price' },
    { id: 'kitty',       price: 'services.card8.price' }
  ];
  var CODES = ['+41', '+49', '+43', '+33', '+39', '+44', '+7', '+'];

  function dict(lang) {
    return (typeof translations !== 'undefined' && translations[lang || currentLang]) || {};
  }
  function tr(key, lang) {
    var v = dict(lang)[key];
    return v === undefined ? '' : v;
  }
  function plain(html) {
    var d = document.createElement('div');
    d.innerHTML = html;
    return (d.textContent || '').trim();
  }
  // Переводим только свои элементы: i18n.js уже отработал до того, как мы их вставили.
  function translate(root) {
    var t = dict();
    root.querySelectorAll('[data-i18n]').forEach(function (el) {
      var v = t[el.getAttribute('data-i18n')];
      if (v === undefined) return;
      if (el.hasAttribute('placeholder')) el.setAttribute('placeholder', v);
      else el.innerHTML = v;
    });
    root.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      var v = t[el.getAttribute('data-i18n-aria')];
      if (v !== undefined) el.setAttribute('aria-label', plain(v));
    });
  }

  var svgClose = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var svgCheck = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  var chips = CATS.map(function (c) {
    return '<label class="qk-chip"><input type="radio" name="qkCat" value="' + c.id + '">' +
      '<span class="qk-chip-name" data-i18n="gallery.filter.' + c.id + '"></span>' +
      (c.id === 'newyear' ? '' : '<span class="qk-chip-price" data-i18n="' + c.price + '"></span>') + '</label>';
  }).join('') +
    '<label class="qk-chip qk-chip-wide"><input type="radio" name="qkCat" value="other">' +
    '<span class="qk-chip-name" data-i18n="quick.other"></span></label>';

  var html =
    '<div class="qk-backdrop" data-qk-close></div>' +
    '<div class="qk-panel" role="dialog" aria-modal="true" aria-labelledby="qkTitle">' +
      '<button type="button" class="qk-close" data-qk-close data-i18n-aria="lightbox.close" aria-label="Close">' + svgClose + '</button>' +
      '<form class="qk-form" id="qkForm" novalidate>' +
        '<div class="qk-head">' +
          '<h2 class="qk-title" id="qkTitle" data-i18n="quick.title"></h2>' +
          '<p class="qk-sub" data-i18n="quick.sub"></p>' +
        '</div>' +
        '<fieldset class="qk-field">' +
          '<legend class="qk-label" data-i18n="quick.what"></legend>' +
          '<div class="qk-chips">' + chips + '</div>' +
        '</fieldset>' +
        '<div class="qk-row">' +
          '<div class="qk-field">' +
            '<label class="qk-label" for="qkName" data-i18n="contacts.form.name.label"></label>' +
            '<input class="qk-input" id="qkName" type="text" autocomplete="name" maxlength="100" data-i18n="quick.name.ph" placeholder="">' +
            '<div class="qk-error" id="qkNameErr" data-i18n="contacts.form.name.error"></div>' +
          '</div>' +
          '<div class="qk-field">' +
            '<label class="qk-label" for="qkDate"><span data-i18n="quick.date"></span> <span class="qk-opt">· <span data-i18n="quick.optional"></span></span></label>' +
            '<input class="qk-input" id="qkDate" type="text" inputmode="numeric" maxlength="10" autocomplete="off" data-i18n="quick.date.ph" placeholder="">' +
          '</div>' +
        '</div>' +
        '<div class="qk-field">' +
          '<label class="qk-label" for="qkPhone" data-i18n="contacts.form.phone.label"></label>' +
          '<div class="qk-phone">' +
            '<select class="qk-code" id="qkCode" aria-label="Country code">' +
              CODES.map(function (c) { return '<option>' + c + '</option>'; }).join('') +
            '</select>' +
            '<input class="qk-input" id="qkPhone" type="tel" autocomplete="tel-national" inputmode="tel" maxlength="20" placeholder="78 123 45 67">' +
          '</div>' +
          '<div class="qk-error" id="qkPhoneErr" data-i18n="contacts.form.phone.error"></div>' +
        '</div>' +
        '<label class="qk-consent"><input type="checkbox" id="qkConsent"><span data-i18n="contacts.form.consent"></span></label>' +
        '<div class="qk-error" id="qkConsentErr" data-i18n="contacts.form.consent.error"></div>' +
        '<button type="submit" class="btn btn-primary qk-send" data-i18n="quick.send"></button>' +
        '<p class="qk-alt"><span data-i18n="quick.or"></span> <a href="' + WA + '" target="_blank" rel="noopener" data-i18n="quick.wa"></a></p>' +
      '</form>' +
      '<div class="qk-done" hidden>' +
        '<span class="qk-done-icon">' + svgCheck + '</span>' +
        '<h2 class="qk-title" data-i18n="quick.done.title"></h2>' +
        '<p class="qk-sub qk-done-text"></p>' +
        '<div class="qk-done-actions">' +
          '<a href="gallery.html" class="btn btn-outline" data-i18n="quick.done.gallery"></a>' +
          '<button type="button" class="btn btn-primary" data-qk-close data-i18n="quick.done.close"></button>' +
        '</div>' +
      '</div>' +
    '</div>';

  var root = document.createElement('div');
  root.className = 'qk';
  root.id = 'quickSheet';
  root.hidden = true;
  root.innerHTML = html;
  document.body.appendChild(root);

  var isContacts = /contacts(\.html)?$/.test(location.pathname);
  var bar = null;
  if (!isContacts) {
    bar = document.createElement('div');
    bar.className = 'qk-bar';
    bar.innerHTML =
      '<a href="services.html#prices" class="qk-bar-prices" data-i18n="quick.bar.prices"></a>' +
      '<a href="contacts.html" class="qk-bar-order" data-quick data-i18n="quick.bar.order"></a>';
    document.body.appendChild(bar);
    document.body.classList.add('has-qk-bar');
  }
  translate(root);
  if (bar) translate(bar);
  // язык ссылок (?lang=) — как у остальных ссылок сайта
  if (typeof updateLinks === 'function' && typeof currentLang !== 'undefined') updateLinks(currentLang);

  var form = root.querySelector('#qkForm');
  var done = root.querySelector('.qk-done');
  var nameEl = root.querySelector('#qkName');
  var dateEl = root.querySelector('#qkDate');
  var codeEl = root.querySelector('#qkCode');
  var phoneEl = root.querySelector('#qkPhone');
  var consentEl = root.querySelector('#qkConsent');
  var sendBtn = root.querySelector('.qk-send');
  var lastFocus = null;
  var closeTimer = 0;

  // ── Открыть / закрыть ──
  function open(cat) {
    clearTimeout(closeTimer);
    translate(root);
    form.hidden = false;
    done.hidden = true;
    if (!cat) { // в галерее — категория, которую сейчас смотрят
      var fm = location.search.match(/[?&]filter=([a-z]+)/);
      if (fm && fm[1] !== 'all') cat = fm[1];
    }
    if (cat) {
      var r = form.querySelector('input[name="qkCat"][value="' + cat + '"]');
      if (r) r.checked = true;
    }
    lastFocus = document.activeElement;
    root.hidden = false;
    document.documentElement.classList.add('qk-lock');
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { root.classList.add('is-open'); });
    });
    setTimeout(function () {
      var first = form.querySelector('input[name="qkCat"]:checked') ? nameEl : form.querySelector('input[name="qkCat"]');
      if (window.matchMedia('(hover: hover)').matches && first) first.focus({ preventScroll: true });
      else root.querySelector('.qk-panel').focus({ preventScroll: true });
    }, 60);
  }
  function close() {
    root.classList.remove('is-open');
    document.documentElement.classList.remove('qk-lock');
    closeTimer = setTimeout(function () { root.hidden = true; }, 320);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  root.querySelector('.qk-panel').setAttribute('tabindex', '-1');

  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-quick]');
    if (a && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
      e.preventDefault();
      var m = (a.getAttribute('href') || '').match(/[?&]cat=([a-z]+)/);
      open(a.getAttribute('data-quick') || (m && m[1]) || '');
      return;
    }
    if (e.target.closest('[data-qk-close]')) close();
  });
  document.addEventListener('keydown', function (e) {
    if (root.hidden) return;
    if (e.key === 'Escape') { close(); return; }
    if (e.key === 'Tab') { // фокус не уходит из окна
      var f = Array.prototype.filter.call(
        root.querySelectorAll('button, a[href], input, select'),
        function (el) { return el.offsetParent !== null && !el.disabled; });
      if (!f.length) return;
      var i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });

  // ── Поля ──
  dateEl.addEventListener('input', function () {
    var d = dateEl.value.replace(/\D/g, '').slice(0, 8);
    var out = d.slice(0, 2);
    if (d.length > 2) out += '.' + d.slice(2, 4);
    if (d.length > 4) out += '.' + d.slice(4);
    dateEl.value = out;
  });
  phoneEl.addEventListener('input', function () {
    phoneEl.value = phoneEl.value.replace(/[^\d ()\-]/g, '');
    if (phoneEl.value) setErr('qkPhoneErr', phoneEl, false);
  });
  nameEl.addEventListener('input', function () {
    nameEl.value = nameEl.value.replace(/(^|\s)\S/g, function (l) { return l.toUpperCase(); });
    if (nameEl.value.trim()) setErr('qkNameErr', nameEl, false);
  });
  consentEl.addEventListener('change', function () { if (consentEl.checked) setErr('qkConsentErr', consentEl, false); });
  // ведущий 0 швейцарского номера (078…) — убираем, раз код уже выбран
  function phoneDigits() {
    var d = phoneEl.value.replace(/\D/g, '');
    if (codeEl.value !== '+' && d.charAt(0) === '0') d = d.slice(1);
    return d;
  }
  function isoDate() {
    var m = dateEl.value.match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
    if (!m) return '';
    var d = new Date(+m[3], +m[2] - 1, +m[1]);
    if (d.getDate() !== +m[1] || d.getMonth() !== +m[2] - 1) return '';
    return m[3] + '-' + m[2] + '-' + m[1];
  }
  function setErr(id, field, on) {
    var el = document.getElementById(id);
    el.classList.toggle('show', on);
    field.classList.toggle('is-error', on);
    if (on) field.setAttribute('aria-invalid', 'true'); else field.removeAttribute('aria-invalid');
  }

  // ── Отправка ──
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var okName = !!nameEl.value.trim();
    var digits = phoneDigits();
    var okPhone = digits.length >= 7 && digits.length <= 15;
    var okConsent = consentEl.checked;
    setErr('qkNameErr', nameEl, !okName);
    setErr('qkPhoneErr', phoneEl, !okPhone);
    setErr('qkConsentErr', consentEl, !okConsent);
    if (!okName || !okPhone || !okConsent) {
      (!okName ? nameEl : !okPhone ? phoneEl : consentEl).focus();
      return;
    }

    var picked = form.querySelector('input[name="qkCat"]:checked');
    var catId = picked ? picked.value : '';
    // Наталье в Telegram — по-русски, с ценой
    var catLabel = '';
    if (catId === 'other') catLabel = plain(tr('quick.other', 'ru'));
    else if (catId) {
      var c = CATS.filter(function (x) { return x.id === catId; })[0];
      catLabel = plain(tr('gallery.filter.' + catId, 'ru')) + (c && c.id !== 'newyear' ? ' (' + plain(tr(c.price, 'ru')) + ')' : '');
    }
    var phoneShown = phoneEl.value.trim().replace(/^0/, codeEl.value !== '+' ? '' : '0');
    var data = {
      name: nameEl.value.trim(),
      phone: phoneShown,
      country: codeEl.value === '+' ? '' : codeEl.value,
      event_type: 'Быстрая заявка' + (catLabel ? ': ' + catLabel : ''),
      event_date: isoDate(),
      comment: '',
      consent: true,
      page_url: location.href,
      language: typeof currentLang !== 'undefined' ? currentLang : 'de'
    };

    sendBtn.disabled = true;
    sendBtn.classList.add('is-loading');
    var url = (typeof BACKEND_URL !== 'undefined' ? BACKEND_URL : 'http://localhost:5000') + '/api/lead';
    var xhr = new XMLHttpRequest();
    xhr.open('POST', url, true);
    xhr.setRequestHeader('Content-Type', 'application/json');
    xhr.timeout = 20000;
    function fail() {
      sendBtn.disabled = false;
      sendBtn.classList.remove('is-loading');
      showError();
    }
    xhr.onload = function () {
      if (xhr.status < 200 || xhr.status >= 300) return fail();
      sendBtn.disabled = false;
      sendBtn.classList.remove('is-loading');
      var full = (data.country ? data.country + ' ' : '') + data.phone;
      root.querySelector('.qk-done-text').textContent = plain(tr('quick.done.text')).replace('{phone}', full);
      form.reset();
      form.hidden = true;
      done.hidden = false;
      done.querySelector('.btn-primary').focus({ preventScroll: true });
    };
    xhr.onerror = fail;
    xhr.ontimeout = fail;
    xhr.send(JSON.stringify(data));
  });

  function showError() {
    var toast = document.getElementById('toast');
    var msg = plain(tr('toast.error')) || 'Error';
    if (!toast) { alert(msg); return; }
    toast.querySelector('.toast-text').textContent = msg;
    toast.classList.add('show', 'toast-error');
    setTimeout(function () { toast.classList.remove('show', 'toast-error'); }, 4000);
  }

  // ── Нижняя панель на телефоне: появляется, когда первый экран пролистан ──
  if (bar) {
    var hero = document.querySelector('.hero, .page-hero');
    var footer = document.querySelector('footer');
    var pastHero = !hero, atFooter = false;
    var sync = function () { bar.classList.toggle('is-in', pastHero && !atFooter); };
    if ('IntersectionObserver' in window) {
      if (hero) new IntersectionObserver(function (en) { pastHero = !en[0].isIntersecting; sync(); }, { rootMargin: '-40% 0px 0px 0px' }).observe(hero);
      if (footer) new IntersectionObserver(function (en) { atFooter = en[0].isIntersecting; sync(); }).observe(footer);
    } else { pastHero = true; }
    sync();
  }
})();
