// سلة الطلبات: تجمع اختيارات الضيف على جهازه، وتُرسل فقط مع طلب الحجز (booking.js)
(() => {
  const STORE = 'dolce-cart-ramadan-booking', KEEP = 4 * 60 * 60 * 1000, MAX = 20;
  const $ = s => document.querySelector(s), t = dolceLang.t;
  const bar = $('.bar'), basket = $('.basket'), icon = $('.basket__icon'), handle = $('.basket__handle'), badge = $('.basket__count'), ring = $('.basket__ring');
  const cart = $('.cart'), sheet = $('.cart__sheet'), list = $('.cart__list'), total = $('.cart__total bdi'), clear = $('.cart__clear'), wipe = $('.wipe'), status = $('#cart-status');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const items = new Map([...document.querySelectorAll('[data-item]')].map(el => [el.dataset.item, el]));
  // الإضافة لا تُطلب وحدها: تُحفظ مع الحلو بالشكل  cake_opera+add_nutella
  const extras = [...document.querySelectorAll('#g-additions [data-item]')].map(el => el.dataset.item);
  const sweet = id => items.has(id) && !extras.includes(id) && Boolean(items.get(id).closest('#dessert'));
  const valid = key => { if (key.includes('~')) return kinds(baseOf(key)).includes(kindOf(key)); if (kinds(key).length) return false; const [id, extra] = key.split('+'); return extra ? sweet(id) && extras.includes(extra) : items.has(id) && !extras.includes(id); };
  // صنف له أنواع (إفطار سكاي): يُحفظ مع نوعه بالشكل  sky_breakfast~أومليت عيون
  const baseOf = key => key.split('~')[0], kindOf = key => key.split('~')[1] || '';
  const kinds = id => items.get(id)?.dataset.options?.split('|') || [];
  const priceOf = key => Number(items.get(baseOf(key.split('+').pop())).dataset.price);
  let picks = new Map(), peek;

  try {
    const saved = JSON.parse(localStorage.getItem(STORE));
    if (saved && Date.now() - saved.at < KEEP) picks = new Map(saved.picks.filter(([key, n], _, all) => valid(key) && n > 0 && n <= MAX && (!key.includes('+') || all.some(([id, q]) => id === key.split('+')[0] && q >= n))));
  } catch { /* التخزين غير متاح: السلة تعمل حتى إغلاق الصفحة */ }

  // المشروبات نص فقط: بلا صور في السلة
  const photo = id => items.get(id).querySelector('.plate__photo img');
  const count = () => [...picks.values()].reduce((a, b) => a + b, 0);

  function sync() {
    try { localStorage.setItem(STORE, JSON.stringify({ at: Date.now(), picks: [...picks] })); } catch { /* كما سبق */ }
    for (const [id, el] of items) {
      const n = extras.includes(id) ? [...picks].reduce((sum, [key, q]) => sum + (key.endsWith(`+${id}`) ? q : 0), 0) : [...picks].reduce((sum, [key, q]) => sum + (baseOf(key) === id ? q : 0), 0);
      el.classList.toggle('is-picked', n > 0);
      el.querySelector('.add b').textContent = n || '';
    }
    const n = count();
    if (n) badge.textContent = n;
    basket.classList.toggle('has-items', n > 0);
    basket.setAttribute('aria-label', n ? t(`سلة دولتشي سكاي، العدد ${n}`, `Your basket, ${n} ${n === 1 ? 'item' : 'items'}`) : t('سلة دولتشي سكاي', 'Your basket'));
    cart.classList.toggle('is-empty', !n);
    total.textContent = [...picks].reduce((sum, [key, q]) => sum + q * priceOf(key), 0);
    $('#g-additions')?.classList.toggle('is-ready', [...picks.keys()].some(sweet));
    if (!n) tuck();
  }

  /* ---- «أكمل الحجز» يخرج من السلة بعد كل إضافة ثم يعود إليها، ويبقى ظاهرًا في آخر الصفحة ---- */
  const nudge = $('.nudge');
  let out;
  function tuck() { clearTimeout(out); out = 0; nudge.classList.remove('is-out'); nudge.tabIndex = -1; }
  function invite(stay = 7000) {
    if (!count()) return;
    nudge.classList.add('is-out'); nudge.tabIndex = 0;
    clearTimeout(out); out = stay ? setTimeout(() => { out = 0; if (!ended) tuck(); }, stay) : 0;
  }
  let ended = false;
  new IntersectionObserver(([entry]) => { ended = entry.isIntersecting; if (ended) invite(0); else if (!out) tuck(); }).observe($('.feedback-card') || $('.page').lastElementChild);
  window.dolceCart = {
    items: () => [...picks], total: () => [...picks].reduce((sum, [key, q]) => sum + q * priceOf(key), 0),
    open: () => open(), close: () => close(), clear: () => { picks.clear(); sync(); list.replaceChildren(); },
  };

  function set(id, n) {
    if (n > 0) picks.set(id, Math.min(n, MAX)); else picks.delete(id);
    if (!id.includes('+')) for (const extra of extras) { // الإضافات لا تزيد على عدد الحلو
      const key = `${id}+${extra}`;
      if (picks.has(key)) { if (n > 0) picks.set(key, Math.min(picks.get(key), n)); else picks.delete(key); }
    }
    sync();
  }

  /* ---- ظهور الزر: بعد ما يثبت شريط الأقسام ---- */
  function place() {
    const up = bar.getBoundingClientRect().top <= 1 || Boolean(peek);
    basket.classList.toggle('is-up', up);
    basket.tabIndex = up ? 0 : -1;
  }
  let queued = false;
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; place(); }); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);

  /* ---- الحركة ---- */
  function land() {
    if (still.matches) return;
    icon.animate([{ transform: 'none' }, { transform: 'scale(1.2, .8) translateY(5px)', offset: .22 }, { transform: 'scale(.92, 1.14) translateY(-5px)', offset: .5 }, { transform: 'scale(1.05, .96)', offset: .75 }, { transform: 'none' }], { duration: 520, easing: 'ease-out' });
    handle.animate([{ transform: 'none' }, { transform: 'rotate(-17deg)', offset: .3 }, { transform: 'rotate(11deg)', offset: .6 }, { transform: 'none' }], { duration: 560, easing: 'ease-out' });
    ring.animate([{ transform: 'none', opacity: .9 }, { transform: 'scale(1.38)', opacity: 0 }], { duration: 620, easing: 'cubic-bezier(.2, .6, .4, 1)' });
    badge.animate([{ transform: 'scale(.4)' }, { transform: 'scale(1.35)', offset: .5 }, { transform: 'scale(1)' }], { duration: 420, easing: 'ease-out' });
  }

  function fly(id, from) {
    const img = photo(id), el = items.get(id);
    const plate = el.querySelector('.plate__photo img');
    const start = (from || plate || el.querySelector('.add')).getBoundingClientRect();
    const size = plate ? Math.min(start.height, start.width, 170) : 20;
    const x0 = start.left + start.width / 2, y0 = start.top + start.height / 2;
    // موضع السلة النهائي، حتى وهي ما زالت تصعد
    const css = getComputedStyle(basket);
    const x1 = parseFloat(css.left) + basket.offsetWidth / 2, y1 = innerHeight - parseFloat(css.bottom) - basket.offsetHeight / 2;
    const x = document.createElement('div'), y = document.createElement('div'), item = document.createElement('div');
    x.className = 'fly'; y.className = 'fly__y'; item.className = `fly__item${img ? '' : ' fly__item--dot'}`;
    item.style.cssText = `width:${size}px;height:${size}px;margin:${-size / 2}px 0 0 ${-size / 2}px`;
    if (img) { const copy = new Image(); copy.src = img.currentSrc || img.src; copy.alt = ''; item.append(copy); }
    y.append(item); x.append(y); document.body.append(x);
    const big = size > 60, duration = Math.min(980, 640 + Math.hypot(x1 - x0, y1 - y0) * .35), hold = big ? .26 : .08;
    const lift = Math.min(70, Math.max(26, y0 - 60)), mid = big ? 62 / size : 1, end = (big ? 22 : size > 30 ? 20 : 12) / size;
    x.animate([{ transform: `translateX(${x0}px)` }, { transform: `translateX(${x0}px)`, offset: hold, easing: 'cubic-bezier(.45, .05, .55, .95)' }, { transform: `translateX(${x1}px)` }], { duration, fill: 'forwards' });
    y.animate([{ transform: `translateY(${y0}px)`, easing: 'ease-out' }, { transform: `translateY(${y0 - lift * .55}px)`, offset: hold, easing: 'cubic-bezier(.3, 0, .5, 1)' }, { transform: `translateY(${y0 - lift}px)`, offset: hold + .16, easing: 'cubic-bezier(.55, 0, .9, .6)' }, { transform: `translateY(${y1}px)` }], { duration, fill: 'forwards' });
    return item.animate([{ transform: 'scale(1)', borderRadius: big ? '22%' : '50%', opacity: big ? .2 : 1, easing: 'cubic-bezier(.3, 1.3, .5, 1)' }, { transform: `scale(${mid})`, borderRadius: '50%', opacity: 1, offset: hold, easing: 'ease-in' }, { transform: `scale(${end})`, borderRadius: '50%', opacity: 1, offset: .96 }, { transform: `scale(${end * .4})`, borderRadius: '50%', opacity: 0 }], { duration, fill: 'forwards' }).finished.catch(() => {}).then(() => x.remove());
  }

  function add(id, from) {
    if (extras.includes(id)) return setTimeout(choose, 0, id);
    if (kinds(id).length) return setTimeout(chooseKind, 0, id, from);
    if ((picks.get(id) || 0) >= MAX) return;
    set(id, (picks.get(id) || 0) + 1);
    celebrate(id, from, t(`أضيف ${items.get(id).dataset.name} إلى السلة`, `${items.get(id).dataset.name} added to basket`));
  }

  function celebrate(id, from, message) {
    status.textContent = message;
    clearTimeout(peek);
    peek = setTimeout(() => { peek = 0; place(); }, 2600);
    place();
    if (still.matches) return invite();
    fly(id, from).then(() => { land(); setTimeout(invite, 260); });
  }

  // الضغط المطوّل ليس نقرة: لا يضيف شيئًا
  let pressed = 0;
  document.addEventListener('pointerdown', event => { pressed = event.timeStamp; }, true);
  $('.page').addEventListener('click', event => {
    if (event.detail && event.timeStamp - pressed > 500) return;
    const glass = event.target.closest('[data-for]');
    if (glass) return add(glass.dataset.for, glass.querySelector('img'));
    const el = event.target.closest('[data-item]');
    if (el && (el.classList.contains('plate') || event.target.closest('.add'))) add(el.dataset.item);
  });

  /* ---- نافذة السلة ---- */
  function row(id) {
    const { name: title, price, sub: en } = items.get(baseOf(id)).dataset, kind = kindOf(id), sub = kind || t(en, ''), name = kind ? `${title}${t('،', ',')} ${kind}` : title, img = photo(baseOf(id)), li = document.createElement('li');
    li.className = `cart__row${img ? '' : ' cart__row--text'}`; li.dataset.id = id;
    li.innerHTML = `${img ? '<span class="cart__thumb"><img alt=""></span>' : ''}<div><h4></h4><p class="cart__sub"></p><p class="price"><bdi></bdi> <span>${t('د.ل', 'LYD')}</span></p></div><div class="step"><button type="button" data-step="1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v12M6 12h12"/></svg></button><output></output><button type="button" data-step="-1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12"/></svg></button></div>`;
    if (img) li.querySelector('img').src = img.currentSrc || img.src;
    li.querySelector('h4').textContent = title;
    const s = li.querySelector('.cart__sub'); s.textContent = sub || ''; s.hidden = !sub; if (sub && /^[\x00-ɏ’]+$/.test(sub)) { s.lang = 'en'; s.dir = 'ltr'; s.style.textAlign = 'right'; }
    if (kind) { // اختيار الضيف وليس محتويات الطبق:  الأومليت: شوفان وموز
      const label = items.get(baseOf(id)).dataset.choose.replace(/^اختر نوع /, ''), value = document.createElement('b');
      value.textContent = kind.replace(/^أومليت /, '');
      s.className = 'cart__sub cart__kind'; s.replaceChildren(`${label}: `, value);
    }
    li.querySelector('.price bdi').textContent = price;
    li.querySelector('output').textContent = picks.get(id);
    li.querySelector('[data-step="1"]').setAttribute('aria-label', t(`زيادة ${name}`, `Add one ${name}`));
    li.querySelector('[data-step="-1"]').setAttribute('aria-label', t(`إنقاص ${name}`, `Remove one ${name}`));
    if (sweet(id)) { const box = document.createElement('div'); box.className = 'extras'; li.append(box); fillExtras(box, id); }
    return li;
  }

  const plus = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v12M6 12h12"/></svg>', minus = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12"/></svg>';
  function fillExtras(box, id) {
    const chosen = extras.filter(x => picks.has(`${id}+${x}`)), rest = extras.filter(x => !picks.has(`${id}+${x}`));
    box.replaceChildren(...chosen.map(x => {
      const { name, price } = items.get(x).dataset, n = picks.get(`${id}+${x}`), line = document.createElement('div');
      line.className = 'extra';
      line.innerHTML = `<p><span></span> <bdi>${price}</bdi> <small>${t('د.ل', 'LYD')}</small></p><div class="step step--small"><button type="button" data-extra="${x}" data-by="1" aria-label="${t('زيادة', 'Add one')} ${name}">${plus}</button><output>${n}</output><button type="button" data-extra="${x}" data-by="-1" aria-label="${t('إنقاص', 'Remove one')} ${name}">${minus}</button></div>`;
      line.querySelector('span').textContent = t(`مع ${name}`, `With ${name}`);
      line.querySelector('[data-by="1"]').disabled = n >= picks.get(id);
      return line;
    }));
    if (!rest.length) return;
    const offer = document.createElement('div'); offer.className = 'offer';
    offer.innerHTML = `<span>${t('أضف عليها', 'Add a topping')}</span>` + rest.map(x => `<button type="button" data-extra="${x}" data-by="1">${plus}${items.get(x).dataset.name} <bdi>${items.get(x).dataset.price}</bdi></button>`).join('');
    box.append(offer);
  }

  // كل قسم بكلمة قصيرة وخط فاصل، ولا يظهر إلا إذا فيه طلب
  const parts = [...bar.querySelectorAll('[data-section]')].map(tab => [tab.dataset.section, () => tab.textContent]);
  function build() {
    list.replaceChildren(...parts.flatMap(([section, label]) => {
      const ids = [...picks.keys()].filter(id => !id.includes('+') && items.get(baseOf(id)).closest('.sheet').id === section);
      if (!ids.length) return [];
      const part = document.createElement('section'), title = document.createElement('h3'), ul = document.createElement('ul');
      part.className = 'cart__part'; title.className = 'cart__title'; title.textContent = label();
      ul.append(...ids.map(row)); part.append(title, ul);
      return [part];
    }));
  }

  let closing;
  function open() {
    if (cart.open) return;
    build(); ask(false);
    cart.style.removeProperty('--drag');
    cart.showModal();
    cart.focus({ preventScroll: true });
    cart.scrollTop = 0; list.parentElement.scrollTop = 0;
    void sheet.offsetHeight; // يبدأ الانزلاق من تحت الشاشة دائمًا
    cart.classList.add('is-in');
  }
  function close() {
    if (!cart.classList.contains('is-in')) return;
    cart.classList.remove('is-in', 'is-dragging');
    ask(false);
    clearTimeout(closing);
    closing = setTimeout(() => { cart.close(); place(); }, still.matches ? 0 : 310);
  }
  // الصفحة خلف السلة لا تتحرك، بدون تغيير تخطيطها
  const hold = event => {
    const body = event.target.closest?.('.cart__body');
    if (!body || body.scrollHeight <= body.clientHeight) event.preventDefault();
  };
  cart.addEventListener('touchmove', hold, { passive: false });
  cart.addEventListener('wheel', hold, { passive: false });
  // تأكيد الإفراغ: دائرة في وسط الشاشة، والسلة خلفها لا تستجيب حتى يختار الضيف
  // بعد التأكيد: يتلاشى الكلام، تظهر في الطبق سلة تميل فتفرغ ثم تعتدل، يتلاشى الطبق، ثم تظهر السلة الفارغة. خط زمني واحد بلا قطع
  let pouring = false;
  function empty() { picks.clear(); sync(); list.replaceChildren(); status.textContent = t('أُفرغت السلة', 'Basket cleared'); }
  function pour() {
    pouring = true;
    const soft = 'cubic-bezier(.45, 0, .55, 1)', plate = $('.wipe__circle');
    const play = (el, frames, delay, duration, easing = soft) => el.animate(frames, { delay, duration, easing, fill: 'both' });
    const fade = (el, from, to, delay, duration) => play(el, [{ opacity: from }, { opacity: to }], delay, duration, 'ease-in-out');
    const run = [...plate.children].filter(el => !el.matches('.plate-art, .pour')).map(el => fade(el, 1, 0, 0, 380));
    run.push(fade($('.pour'), 0, 1, 320, 480));
    run.push(play($('.pour__basket'), [{ transform: 'rotate(0deg)' }, { transform: 'translate(3px, -4px) rotate(-128deg)', offset: .42 }, { transform: 'translate(3px, -4px) rotate(-128deg)', offset: .72 }, { transform: 'rotate(0deg)' }], 850, 1900));
    document.querySelectorAll('.pour__item').forEach((el, i) => run.push(play(el, [{ transform: 'none', opacity: 1 }, { opacity: 1, offset: .55 }, { transform: `translate(${[-5, 1, 6][i]}px, -21px)`, opacity: 0 }], 1300 + [1, 2, 0][i] * 130, 620, 'cubic-bezier(.5, 0, .8, .7)')));
    run.push(fade(wipe, 1, 0, 2800, 600));
    const last = play(sheet, [{ opacity: 1 }, { opacity: 0, offset: .1 }, { opacity: 0, offset: .8 }, { opacity: 1 }], 0, 3800, 'linear');
    run.push(last); setTimeout(empty, 420); // تتغير المحتويات وهي مخفية
    last.finished.catch(() => {}).then(() => {
      wipe.style.transition = 'none'; ask(false); void wipe.offsetHeight;
      run.forEach(a => a.cancel());
      wipe.style.transition = ''; pouring = false; cart.focus({ preventScroll: true });
    });
  }
  function ask(on) { wipe.classList.toggle('is-on', on); wipe.inert = !on; sheet.inert = on; }

  basket.addEventListener('click', open);
  $('.cart__close').addEventListener('click', close);
  cart.addEventListener('cancel', event => { event.preventDefault(); if (pouring) return; if (wipe.inert) close(); else ask(false); });
  cart.addEventListener('click', event => { if (event.target === cart || event.target.className === 'cart__shade') close(); });

  list.addEventListener('click', event => {
    const pick = event.target.closest('[data-extra]');
    if (pick) {
      const li = pick.closest('.cart__row'), key = `${li.dataset.id}+${pick.dataset.extra}`;
      set(key, Math.min((picks.get(key) || 0) + Number(pick.dataset.by), picks.get(li.dataset.id)));
      setTimeout(fillExtras, 0, li.querySelector('.extras'), li.dataset.id); // بعد اللمسة: الزر يبقى مكانه حتى ينقر الآيفون
      return;
    }
    const button = event.target.closest('[data-step]');
    if (!button) return;
    const li = button.closest('.cart__row'), id = li.dataset.id;
    if (!picks.has(id)) return;
    set(id, picks.get(id) + Number(button.dataset.step));
    if (picks.has(id)) { li.querySelector('output').textContent = picks.get(id); const box = li.querySelector('.extras'); if (box) fillExtras(box, id); return; }
    const h = li.offsetHeight, done = () => { const part = li.closest('.cart__part'); li.remove(); if (part && !part.querySelector('.cart__row')) part.remove(); };
    cart.focus({ preventScroll: true });
    if (still.matches) done();
    else li.animate([{ height: `${h}px`, opacity: 1 }, { height: '0px', paddingBlock: '0px', opacity: 0 }], { duration: 240, easing: 'ease-in-out' }).finished.then(done, done);
  });

  clear.addEventListener('click', () => {
    setTimeout(() => { ask(true); $('.wipe__no').focus({ preventScroll: true }); }); // بعد اللمسة: الزر يبقى مكانه حتى ينقر الآيفون
  });
  wipe.addEventListener('click', event => {
    if (pouring) return;
    if (event.target.closest('.wipe__yes')) { if (!still.matches) return pour(); empty(); }
    else if (event.target !== wipe && !event.target.closest('.wipe__no')) return;
    ask(false); cart.focus({ preventScroll: true });
  });

  /* ---- اختيار الحلو الذي توضع عليه الإضافة ---- */
  const chooser = $('.choose'), options = $('.choose__list');
  function choose(extra) {
    plainChooser();
    const sweets = [...picks.keys()].filter(sweet);
    if (!sweets.length || chooser.open) return;
    const name = items.get(extra).dataset.name;
    $('#choose-title').textContent = t(`${name} على أي حلو؟`, `Add ${name} to which dessert?`);
    options.replaceChildren(...sweets.map(id => {
      const li = document.createElement('li'), button = document.createElement('button'), n = picks.get(`${id}+${extra}`) || 0;
      button.type = 'button'; button.disabled = n >= picks.get(id);
      button.innerHTML = `<span class="cart__thumb"><img alt=""></span><b></b><i>${button.disabled ? t('مضافة', 'Added') : plus}</i>`;
      button.querySelector('img').src = photo(id).currentSrc || photo(id).src;
      button.querySelector('b').textContent = items.get(id).dataset.name;
      button.addEventListener('click', () => {
        if (!chooser.classList.contains('is-in')) return;
        set(`${id}+${extra}`, n + 1);
        shut();
        setTimeout(() => celebrate(extra, null, t(`أضيف ${name} على ${items.get(id).dataset.name}`, `${name} added to ${items.get(id).dataset.name}`)), still.matches ? 0 : 260);
      });
      li.append(button); return li;
    }));
    present();
  }
  const panel = chooser.querySelector('.cart__sheet');
  function plainChooser() { panel.querySelectorAll('.choose__pan, .choose__foot, .egg').forEach(el => el.remove()); options.removeAttribute('role'); options.removeAttribute('aria-labelledby'); }
  // اختيار نوع واحد (أومليت إفطار سكاي): بيضة واحدة في المقلاة، تقفز إلى صحن النوع المختار، وتنتقل معه إن غيّر الضيف رأيه
  function chooseKind(id, from) {
    if (chooser.open) return;
    plainChooser();
    const { name, choose: title } = items.get(id).dataset;
    const make = (tag, className, parent, html = '') => { const el = document.createElement(tag); el.className = className; el.innerHTML = html; parent.append(el); return el; };
    $('#choose-title').textContent = title;
    options.replaceChildren(); options.setAttribute('role', 'radiogroup'); options.setAttribute('aria-labelledby', 'choose-title');
    const pan = make('span', 'choose__pan', panel.querySelector('.cart__head'), '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M43 43l14 14" stroke="#6b4a2c" stroke-width="6.500" stroke-linecap="round"/><circle cx="27" cy="27" r="25" fill="#4a3a2c"/><circle cx="27" cy="27" r="20.500" fill="#61503f"/><path d="M12 22a16 16 0 0 1 10-10" fill="none" stroke="#ffffff40" stroke-width="2" stroke-linecap="round"/></svg>');
    const egg = make('span', 'egg', pan, '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4.500c5-1.600 9.500 1 11 5.200 1.200 3.300 4.800 5 4.700 9.800-.1 4.200-3.200 5.400-4.400 9-1.500 4.600-5.800 7.400-10.600 6.500-3.500-.7-5.600.6-9.200-1.300-4-2.100-3.700-5.700-5.600-8.900-2.200-3.700-1.900-8 1-11.200 2.300-2.500 2.700-4.600 5.800-6.600 2.700-1.700 4.700-1.600 7.300-2.500z" fill="#fffefa" stroke="#e2d3b4" stroke-width="1.200"/><circle cx="20.500" cy="19.500" r="7.600" fill="#f0a62c"/><circle cx="20.500" cy="19" r="6.400" fill="#f8bd45"/><path d="M16.800 17.200a4.600 4.600 0 0 1 3-2.500" fill="none" stroke="#fff3cf" stroke-width="1.700" stroke-linecap="round"/></svg>');
    const glide = make('li', 'choose__glide', options); glide.setAttribute('role', 'presentation');
    const foot = make('div', 'choose__foot', panel), go = make('button', 'choose__go', foot, `<span>${t('أضف إلى السلة', 'Add to basket')}</span><span class="choose__price"><bdi></bdi> ${t('د.ل', 'LYD')}</span>`);
    go.type = 'button'; go.disabled = true; go.querySelector('bdi').textContent = priceOf(id);
    let chosen = '', hop;
    const radios = kinds(id).map(kind => {
      const li = make('li', '', options), button = make('button', 'choose__kind', li, '<b></b><span class="choose__plate" aria-hidden="true"><svg class="choose__tick" viewBox="0 0 24 24"><path d="M6.500 12.500l3.800 3.800 7.200-8"/></svg></span>');
      li.setAttribute('role', 'presentation');
      button.type = 'button'; button.setAttribute('role', 'radio'); button.setAttribute('aria-checked', 'false');
      button.disabled = (picks.get(`${id}~${kind}`) || 0) >= MAX;
      button.querySelector('b').textContent = kind;
      button.addEventListener('click', () => pick(button, kind));
      return button;
    });
    function pick(button, kind) {
      if (chosen === kind || !chooser.classList.contains('is-in')) return;
      const first = !chosen, li = button.parentElement; chosen = kind;
      radios.forEach(el => el.setAttribute('aria-checked', String(el === button)));
      // الخلفية تنزلق مع الاختيار مثل المفتاح
      if (first) glide.style.transition = 'opacity .3s';
      glide.style.transform = `translateY(${li.offsetTop}px)`; glide.style.height = `${li.offsetHeight}px`;
      if (first) void glide.offsetHeight;
      glide.style.transition = ''; glide.classList.add('is-on');
      options.classList.add('has-choice'); pan.classList.add('is-empty'); go.disabled = false;
      go.classList.remove('is-ready'); void go.offsetWidth; go.classList.add('is-ready'); // النبض يبدأ بعد أن تستقر البيضة
      leap(button.querySelector('.choose__plate'));
    }
    function leap(plate) {
      const a = egg.getBoundingClientRect(); // موضعها الآن، حتى لو كانت في منتصف قفزة
      hop = null; egg.getAnimations().forEach(motion => motion.cancel());
      egg.style.cssText = ''; // بلا هذا يبقى موضع القفزة السابقة، فتسقط البيضة في غير صحنها
      plate.append(egg);
      if (still.matches) return;
      const b = egg.getBoundingClientRect(), base = panel.getBoundingClientRect(), dx = a.left + a.width / 2 - b.left - b.width / 2, dy = a.top + a.height / 2 - b.top - b.height / 2;
      panel.append(egg); egg.style.cssText = `left:${b.left - base.left + b.width / 2}px;top:${b.top - base.top + b.height / 2}px`;
      const high = 26 + Math.min(26, Math.abs(dy) * .16), size = a.width / b.width, frames = [];
      for (let i = 0; i <= 16; i++) { const t = i / 16, e = t * t * (3 - 2 * t); frames.push({ transform: `translate(${dx * (1 - e)}px, ${dy * (1 - e) - high * 4 * t * (1 - t)}px) rotate(${Math.sin(t * Math.PI) * -14}deg) scale(${size + (1 - size) * e + .16 * Math.sin(t * Math.PI)})`, offset: t * .74 }); }
      frames.push({ transform: 'scale(1.16, .84)', offset: .83 }, { transform: 'scale(.95, 1.06)', offset: .92 }, { transform: 'none', offset: 1 });
      const mine = hop = egg.animate(frames, { duration: 620 });
      mine.finished.then(() => { if (hop === mine) { egg.style.cssText = ''; plate.append(egg); hop = null; } }).catch(() => {});
    }
    options.onkeydown = event => {
      const step = { ArrowDown: 1, ArrowLeft: 1, ArrowUp: -1, ArrowRight: -1 }[event.key], at = radios.indexOf(document.activeElement);
      if (!step || at < 0) return;
      event.preventDefault(); const next = radios[(at + step + radios.length) % radios.length]; next.focus(); next.click();
    };
    go.addEventListener('click', () => {
      if (!chosen || !chooser.classList.contains('is-in')) return;
      const kind = chosen, key = `${id}~${kind}`;
      set(key, (picks.get(key) || 0) + 1);
      shut();
      setTimeout(() => celebrate(id, from, t(`أضيف ${name}، ${kind} إلى السلة`, `${name}, ${kind} added to basket`)), still.matches ? 0 : 260);
    });
    present();
    // هزّة خفيفة واحدة تلفت النظر إلى البيضة
    if (!still.matches) egg.animate([{ transform: 'none' }, { transform: 'translateY(-5px) rotate(-7deg)', offset: .35 }, { transform: 'scale(1.09, .92)', offset: .65 }, { transform: 'none' }], { duration: 560, delay: 620, easing: 'ease-in-out' });
  }
  function present() {
    chooser.showModal(); chooser.focus({ preventScroll: true }); chooser.scrollTop = 0;
    void chooser.querySelector('.cart__sheet').offsetHeight;
    chooser.classList.add('is-in');
  }
  function shut() {
    if (!chooser.classList.contains('is-in')) return;
    chooser.classList.remove('is-in');
    setTimeout(() => chooser.close(), still.matches ? 0 : 310);
  }
  chooser.addEventListener('cancel', event => { event.preventDefault(); shut(); });
  chooser.addEventListener('click', event => { if (event.target === chooser || event.target.className === 'cart__shade' || event.target.closest('.cart__close')) shut(); });
  chooser.addEventListener('touchmove', hold, { passive: false });
  chooser.addEventListener('wheel', hold, { passive: false });

  /* سحب النافذة لأسفل لإغلاقها */
  const head = $('.cart__head');
  let from = null;
  head.addEventListener('pointerdown', event => { if (event.target.closest('button') || innerWidth >= 700) return; from = event.clientY; head.setPointerCapture(event.pointerId); cart.classList.add('is-dragging'); });
  head.addEventListener('pointermove', event => { if (from !== null) cart.style.setProperty('--drag', `${Math.max(0, event.clientY - from)}px`); });
  const drop = event => {
    if (from === null) return;
    const far = event.type === 'pointerup' && event.clientY - from > 90; from = null;
    cart.classList.remove('is-dragging');
    if (far) close(); else cart.style.removeProperty('--drag');
  };
  head.addEventListener('pointerup', drop); head.addEventListener('pointercancel', drop);

  /* ---- نقرة خفيفة في اليد: إضافة، زيادة، إنقاص، إفراغ ----
     أندرويد: اهتزاز قصير. آيفون: لا اهتزاز للمواقع، لكن مفتاح النظام ينقر إذا لمسه الإصبع،
     فنضع فوق الزر غطاءً شفافًا مربوطًا بمفتاح مخفي. إن أوقفته أبل يبقى كل شيء يعمل بلا نقرة. */
  const TICK = 25, touch = '#g-additions.is-ready .plate, .sheet:not(#dessert) .plate, #dessert .group:not(#g-additions) .plate, .glasses figure, .add, .step button, .offer button, .choose__list button, .cart__clear, .choose__go, .wipe button';
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (ios) {
    const cover = root => {
      for (const el of root.querySelectorAll('.plate, .glasses figure, .add, .step button, .offer button, .choose__list button, .cart__clear, .choose__go, .wipe button')) {
        if (el.querySelector(':scope > .tick')) continue;
        const label = document.createElement('label'), key = document.createElement('input');
        label.className = 'tick'; label.setAttribute('aria-hidden', 'true');
        key.type = 'checkbox'; key.setAttribute('switch', '');
        key.addEventListener('click', event => event.stopPropagation()); // نسخة ثانية من نفس اللمسة
        label.append(key); el.append(label);
      }
    };
    cover(document);
    for (const root of [list, chooser]) new MutationObserver(() => cover(root)).observe(root, { childList: true, subtree: true });
    // الضغط المطوّل لا ينقر
    document.addEventListener('click', event => { if (event.target.className === 'tick' && event.timeStamp - pressed > 500) event.preventDefault(); }, true);
  } else if (navigator.vibrate) {
    document.addEventListener('click', event => {
      const el = event.target.closest(touch);
      if (el && !el.disabled && event.timeStamp - pressed <= 500) navigator.vibrate(TICK);
    }, true);
  }

  addEventListener('dolce:lang', sync);
  sync(); place();
})();
