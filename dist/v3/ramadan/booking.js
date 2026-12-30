// حجز بالأصناف: يبدأ من السلة، ثم يجمع الموعد وبيانات الزبون في خطوتين ويرسله إلى /api/booking الذي يوصله إلى تيليجرام
import { IFTAR, SOON, SOON_EN } from './times.js';
(() => {
  const book = document.querySelector('.book'), root = document.documentElement;
  const $ = s => book.querySelector(s), t = dolceLang.t;
  const form = $('.book__form'), field = name => form.elements[name];
  const send = $('.book__send'), alertBox = $('.book__alert');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const MAX_GUESTS = 99, MAX_DAYS = 180, OFFSET = 2 * 60 * 60 * 1000; // توقيت ليبيا ثابت: +2
  let id = '', sending = false, done = false, closing;

  /* ---- الصياغة ---- */
  const digits = text => String(text).replace(/[٠-٩]/g, d => d.charCodeAt(0) - 0x660).replace(/[۰-۹]/g, d => d.charCodeAt(0) - 0x6f0);
  const today = (days = 0) => new Date(Date.now() + OFFSET + days * 864e5).toISOString().slice(0, 10);
  const dayText = (date, options) => new Date(`${date}T00:00:00Z`).toLocaleDateString(t('ar-LY', 'en-GB'), { timeZone: 'UTC', numberingSystem: 'latn', ...options });
  const longDay = date => `${dayText(date, { weekday: 'long' })} ${dayText(date, { day: 'numeric', month: 'long' })}`;
  const people = n => dolceLang.en ? `${n} ${n === 1 ? 'guest' : 'guests'}` : n === 1 ? 'ضيف واحد' : n === 2 ? 'ضيفان' : n <= 10 ? `${n} ضيوف` : `${n} ضيفًا`;
  const phoneText = value => digits(value).replace(/[\s().-]/g, '');

  const read = () => ({
    date: field('date').value,
    guests: Number(digits(field('guests').value).trim() || NaN),
    name: field('name').value.replace(/\s+/g, ' ').trim(), phone: phoneText(field('phone').value), note: field('note').value.trim(),
  });
  const iftar = () => t(IFTAR, IFTAR.replace('مساءً', 'PM').replace('صباحًا', 'AM'));
  const recap = v => [t('إفطار', 'Iftar'), longDay(v.date), iftar(), people(v.guests)].filter(Boolean).join(t('، ', ', '));

  // الأصناف من السلة: الإضافة على الحلو لا تُحسب صنفًا
  const basket = window.dolceCart, order = () => basket.items().filter(([key]) => !key.includes('+')).length;
  const dishes = n => dolceLang.en ? `${n} ${n === 1 ? 'item' : 'items'}` : n === 1 ? 'صنف واحد' : n === 2 ? 'صنفان' : n <= 10 ? `${n} أصناف` : `${n} صنفًا`;
  const orderText = () => t(`طلبك: ${dishes(order())}، ${basket.total()} د.ل`, `Your order: ${dishes(order())}, ${basket.total()}\u00a0LYD`);

  /* ---- التحقق (والخادم يعيد نفس التحقق) ---- */
  const rules = {
    date: v => !v.date ? t('اختر اليوم', 'Choose a date') : v.date < today() ? t('هذا اليوم مضى، اختر يومًا قادمًا', 'That date has passed. Choose an upcoming date') : v.date > today(MAX_DAYS) ? t('اختر يومًا أقرب', 'Choose an earlier date') : '',
    guests: v => Number.isInteger(v.guests) && v.guests >= 1 && v.guests <= MAX_GUESTS ? '' : t('اكتب عدد الضيوف', 'Enter the number of guests'),
    name: v => v.name.length >= 2 ? '' : t('اكتب اسمك', 'Enter your name'),
    phone: v => /^(09\d{8}|(\+|00)2189\d{8}|0[1-8]\d{7,8}|(\+|00)(?!218)[1-9]\d{7,13})$/.test(v.phone) ? '' : t('اكتب رقم واتساب صحيح، مثل 0912345678', 'Enter a valid WhatsApp number, e.g. 0912345678'),
    note: v => v.note.length <= 300 ? '' : t('اختصر الملاحظة قليلًا', 'Please shorten your note'),
  };
  const steps = { 1: ['date', 'guests'], 2: ['name', 'phone', 'note'] };
  function mark(name, message) {
    $(`#err-${name}`).textContent = message;
    message ? field(name).setAttribute('aria-invalid', 'true') : field(name).removeAttribute('aria-invalid');
  }
  function check(step) {
    const values = read(), bad = steps[step].filter(name => { const message = rules[name](values); mark(name, message); return message; });
    if (!bad.length) return true;
    const first = field(bad[0]);
    first.focus({ preventScroll: true });
    first.closest('[data-field]').scrollIntoView({ block: 'nearest' });
    return false;
  }

  /* ---- العرض ---- */
  function show(step, focus = true) {
    for (const el of form.querySelectorAll('.book__step')) el.hidden = el.dataset.step !== String(step);
    book.classList.toggle('is-done', step === 3);
    form.scrollTop = 0;
    if (step === 2) $('.book__recap:not(.book__order) p').textContent = recap(read());
    if (focus) (step === 3 ? $('.book__done h3') : $('#book-title')).focus({ preventScroll: true });
  }
  function paint() {
    const v = read(), put = (name, text, empty) => { form.querySelector(`[data-field=${name}] .book__value`).textContent = text || empty; };
    put('date', v.date && longDay(v.date), t('اختر اليوم', 'Choose a date'));
    $('.book__order p').textContent = order() ? orderText() : t('السلة فارغة', 'Your basket is empty');
    $('.book__time').textContent = iftar() || t(SOON, SOON_EN);
    for (const button of form.querySelectorAll('[data-guests]')) { const next = (v.guests || 0) + Number(button.dataset.guests); button.disabled = next < 1 || next > MAX_GUESTS; }
  }
  function limits() { field('date').min = today(); field('date').max = today(MAX_DAYS); }
  function reset() {
    form.reset(); id = ''; done = false; alertBox.textContent = ''; send.textContent = t('إرسال طلب الحجز', 'Send booking request');
    for (const name of Object.keys(rules)) mark(name, '');
    paint(); show(1, false);
  }

  form.addEventListener('input', event => {
    paint();
    const name = event.target.name;
    // الخطأ يختفي فور تصحيحه، ولا يظهر خطأ جديد أثناء الكتابة
    if ($(`#err-${name}`).textContent) mark(name, rules[name](read()));
  });
  field('date').addEventListener('click', event => {
    if (matchMedia('(pointer: fine)').matches) try { event.target.showPicker(); } catch { /* المتصفح يفتح الاختيار بطريقته */ }
  });
  form.addEventListener('click', event => {
    const button = event.target.closest('[data-guests]');
    if (!button) return;
    const now = Number(digits(field('guests').value)) || 0;
    field('guests').value = Math.min(MAX_GUESTS, Math.max(1, now + Number(button.dataset.guests)));
    mark('guests', ''); paint();
  });
  const next = () => { if (check(1)) show(2); };
  $('.book__next').addEventListener('click', next);
  $('.book__edit').addEventListener('click', () => { if (!sending) show(1); });

  /* ---- الإرسال ---- */
  // أخطاء الخادم تصل بالعربية، وهذه مقابلاتها
  const refused = (status, name, values) => rules[name] ? rules[name](values) || 'Please check this field'
    : status === 503 ? 'Online booking isn’t available right now, and your request was not sent.'
    : status === 502 ? 'We couldn’t confirm that your request reached the restaurant. Please send it again.'
    : status === 400 ? 'We couldn’t read your order. Check your basket, refresh the page and try again.' : '';
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending || done) return;
    if (!$('[data-step="1"]').hidden) return next();
    if (!steps[1].every(name => !rules[name](read()))) { show(1, false); check(1); return; } // مضى اليوم والنموذج مفتوح
    if (!check(2)) return;
    if (!order()) { alertBox.textContent = t('السلة فارغة. اختر أصنافك أولًا.', 'Your basket is empty. Choose your dishes first.'); return; }
    const values = read();
    // نفس الرقم عند إعادة المحاولة، فلا يتكرر الطلب
    id ||= Array.from(crypto.getRandomValues(new Uint8Array(8)), b => b.toString(16).padStart(2, '0')).join('');
    sending = true; send.disabled = true; send.textContent = t('جارٍ الإرسال', 'Sending'); alertBox.textContent = '';
    for (const el of form.querySelectorAll('[data-step="2"] input, [data-step="2"] textarea')) el.readOnly = true;
    const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 20000);
    let data = {}, sent = false, problem = t('لم يصل الطلب إلى المطعم. تأكد من الإنترنت ثم أعد الإرسال.', 'Your request didn’t reach the restaurant. Check your internet connection and try again.');
    try {
      const response = await fetch('/api/booking', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, ...values, items: basket.items() }), signal: stop.signal });
      data = await response.json().catch(() => ({}));
      sent = response.ok && data.ok === true;
      if (!sent) problem = t(data.error, refused(response.status, data.field, values)) || t('تعذر إرسال الطلب الآن. أعد المحاولة بعد قليل.', 'We couldn’t send your request. Please try again shortly.');
    } catch { /* انقطع الاتصال: تبقى رسالة الإنترنت */ }
    clearTimeout(timer);
    sending = false; send.disabled = false;
    for (const el of form.querySelectorAll('[data-step="2"] input, [data-step="2"] textarea')) el.readOnly = false;
    if (sent) {
      done = true;
      $('.book__recap-end').textContent = recap(values);
      $('.book__order-end').textContent = orderText();
      basket.clear();
      $('.book__tel').textContent = values.phone;
      $('.book__code bdi').textContent = data.code;
      $('.book__preview').hidden = !data.preview;
      return show(3, book.open);
    }
    send.textContent = t('إعادة الإرسال', 'Send again');
    if (rules[data.field]) { // رفض الخادم خانة محددة
      const step = steps[1].includes(data.field) ? 1 : 2;
      show(step, false); mark(data.field, problem); field(data.field).focus();
    } else { alertBox.textContent = problem; alertBox.scrollIntoView({ block: 'nearest' }); }
  });

  /* ---- الفتح والإغلاق، وزر الرجوع يغلق النموذج ---- */
  function reveal() {
    clearTimeout(closing);
    limits(); paint();
    if (!book.open) book.showModal();
    root.classList.add('is-booking');
    book.focus({ preventScroll: true });
    book.scrollTop = 0;
    void book.offsetHeight;
    book.classList.add('is-in');
    fit();
  }
  function hide() {
    if (!book.classList.contains('is-in')) return;
    book.classList.remove('is-in');
    root.classList.remove('is-booking');
    const seen = done;
    clearTimeout(closing);
    closing = setTimeout(() => { book.close(); if (seen) reset(); }, still.matches ? 0 : 240);
  }
  function open() {
    if (book.classList.contains('is-in')) return;
    history.pushState({ booking: true }, '');
    reveal();
  }
  function close() { if (history.state?.booking) history.back(); else hide(); }
  addEventListener('popstate', event => { if (event.state?.booking) reveal(); else hide(); });

  for (const button of document.querySelectorAll('[data-book]')) button.addEventListener('click', () => { if (!order()) return; open(); basket.close(); });
  $('.book__basket').addEventListener('click', () => { if (sending) return; close(); setTimeout(basket.open, still.matches ? 0 : 250); });
  $('.cart__close').addEventListener('click', close);
  $('.book__finish').addEventListener('click', close);
  $('.cart__shade').addEventListener('click', close);
  book.addEventListener('cancel', event => { event.preventDefault(); close(); });
  book.addEventListener('close', () => { if (!book.open && book.classList.contains('is-in')) close(); });

  // الصفحة خلف النموذج لا تتحرك
  const hold = event => { const body = event.target.closest?.('.cart__body'); if (!body || body.scrollHeight <= body.clientHeight) event.preventDefault(); };
  let from = 0;
  book.addEventListener('touchstart', event => { from = event.touches[0].clientY; }, { passive: true });
  book.addEventListener('touchmove', event => {
    if (event.touches.length > 1 || !event.cancelable) return;
    const box = event.target.closest?.('textarea');
    if (box && box.scrollHeight > box.clientHeight) return;
    const by = event.touches[0].clientY - from, most = form.scrollHeight - form.clientHeight; // وعند حدّي النموذج يتوقف السحب
    if (!form.contains(event.target) || most <= 1 || (by > 0 && form.scrollTop <= 0) || (by < 0 && form.scrollTop >= most - 1)) event.preventDefault();
  }, { passive: false });
  book.addEventListener('wheel', hold, { passive: false });

  // لوحة المفاتيح في الهاتف لا تغطي الخانات
  const view = window.visualViewport;
  function fit() {
    if (!view || !book.open || view.scale > 1.01) return;
    const covered = Math.max(0, innerHeight - view.height - view.offsetTop);
    book.style.setProperty('--kb', `${covered > 60 ? covered : 0}px`);
    book.style.setProperty('--vh', `${view.height}px`);
  }
  view?.addEventListener('resize', fit);
  view?.addEventListener('scroll', fit);

  /* ---- تحديث الصفحة لا يضيّع ما كتبه الزبون، ويبقى في نفس الخطوة. يُحفظ في هذا التبويب فقط ويُمسح بعد الإرسال ---- */
  const KEY = 'dolce-booking', NAMES = ['date', 'guests', 'name', 'phone', 'note'];
  addEventListener('pagehide', () => {
    try {
      if (done || !book.classList.contains('is-in')) return sessionStorage.removeItem(KEY);
      sessionStorage.setItem(KEY, JSON.stringify({ id, step: $('[data-step="2"]').hidden ? 1 : 2, values: Object.fromEntries(NAMES.map(name => [name, field(name).value])) }));
    } catch { /* التخزين مغلق: يبدأ النموذج من جديد */ }
  });
  let draft = null;
  try { draft = JSON.parse(sessionStorage.getItem(KEY)); sessionStorage.removeItem(KEY); } catch { /* لا يوجد */ }
  if (draft && order() && history.state?.booking && performance.getEntriesByType('navigation')[0]?.type === 'reload') {
    for (const name of NAMES) field(name).value = draft.values[name] ?? '';
    id = draft.id || '';
    show(draft.step === 2 && steps[1].every(name => !rules[name](read())) ? 2 : 1, false);
    reveal();
  } else if (history.state?.booking) history.replaceState(null, '');

  // اللغة تتغير والنموذج مغلق: تُمسح رسائل اللغة السابقة
  addEventListener('dolce:lang', () => { for (const name of Object.keys(rules)) mark(name, ''); alertBox.textContent = ''; paint(); });
  paint();
})();
