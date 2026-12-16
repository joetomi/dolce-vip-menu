// سلة الطلبات: تجمع اختيارات الضيف على جهازه فقط، ولا ترسل أي شيء
(() => {
  const STORE = 'dolce-cart', KEEP = 4 * 60 * 60 * 1000, MAX = 20;
  const $ = s => document.querySelector(s);
  const bar = $('.bar'), basket = $('.basket'), icon = $('.basket__icon'), handle = $('.basket__handle'), badge = $('.basket__count'), ring = $('.basket__ring');
  const cart = $('.cart'), sheet = $('.cart__sheet'), list = $('.cart__list'), total = $('.cart__total bdi'), clear = $('.cart__clear'), clearText = $('.cart__clear span'), status = $('#cart-status');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const items = new Map([...document.querySelectorAll('[data-item]')].map(el => [el.dataset.item, el]));
  let picks = new Map(), peek, sure;

  try {
    const saved = JSON.parse(localStorage.getItem(STORE));
    if (saved && Date.now() - saved.at < KEEP) picks = new Map(saved.picks.filter(([id, n]) => items.has(id) && n > 0 && n <= MAX));
  } catch { /* التخزين غير متاح: السلة تعمل حتى إغلاق الصفحة */ }

  // المشروبات نص فقط: بلا صور في السلة
  const photo = id => items.get(id).querySelector('.plate__photo img');
  const count = () => [...picks.values()].reduce((a, b) => a + b, 0);

  function sync() {
    try { localStorage.setItem(STORE, JSON.stringify({ at: Date.now(), picks: [...picks] })); } catch { /* كما سبق */ }
    for (const [id, el] of items) {
      const n = picks.get(id) || 0;
      el.classList.toggle('is-picked', n > 0);
      el.querySelector('.add b').textContent = n || '';
    }
    const n = count();
    if (n) badge.textContent = n;
    basket.classList.toggle('has-items', n > 0);
    basket.setAttribute('aria-label', n ? `سلة دولتشي سكاي، العدد ${n}` : 'سلة دولتشي سكاي');
    cart.classList.toggle('is-empty', !n);
    total.textContent = [...picks].reduce((sum, [id, q]) => sum + q * items.get(id).dataset.price, 0);
  }

  function set(id, n) {
    if (n > 0) picks.set(id, Math.min(n, MAX)); else picks.delete(id);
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
    if ((picks.get(id) || 0) >= MAX) return;
    set(id, (picks.get(id) || 0) + 1);
    status.textContent = `أضيف ${items.get(id).dataset.name} إلى السلة`;
    clearTimeout(peek);
    peek = setTimeout(() => { peek = 0; place(); }, 2600);
    place();
    if (still.matches) return;
    fly(id, from).then(land);
  }

  $('.page').addEventListener('click', event => {
    const glass = event.target.closest('[data-for]');
    if (glass) return add(glass.dataset.for, glass.querySelector('img'));
    const el = event.target.closest('[data-item]');
    if (el && (el.classList.contains('plate') || event.target.closest('.add'))) add(el.dataset.item);
  });

  /* ---- نافذة السلة ---- */
  function row(id) {
    const { name, price, sub } = items.get(id).dataset, img = photo(id), li = document.createElement('li');
    li.className = `cart__row${img ? '' : ' cart__row--text'}`; li.dataset.id = id;
    li.innerHTML = `${img ? '<span class="cart__thumb"><img alt=""></span>' : ''}<div><h4></h4><p class="cart__sub"></p><p class="price"><bdi></bdi> <span>د.ل</span></p></div><div class="step"><button type="button" data-step="1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v12M6 12h12"/></svg></button><output></output><button type="button" data-step="-1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12"/></svg></button></div>`;
    if (img) li.querySelector('img').src = img.currentSrc || img.src;
    li.querySelector('h4').textContent = name;
    const s = li.querySelector('.cart__sub'); s.textContent = sub || ''; s.hidden = !sub; if (sub && /^[\x00-ɏ’]+$/.test(sub)) { s.lang = 'en'; s.dir = 'ltr'; s.style.textAlign = 'right'; }
    li.querySelector('.price bdi').textContent = price;
    li.querySelector('output').textContent = picks.get(id);
    li.querySelector('[data-step="1"]').setAttribute('aria-label', `زيادة ${name}`);
    li.querySelector('[data-step="-1"]').setAttribute('aria-label', `إنقاص ${name}`);
    return li;
  }

  // كل قسم بكلمة قصيرة وخط فاصل، ولا يظهر إلا إذا فيه طلب
  const parts = [...bar.querySelectorAll('[data-section]')].map(tab => [tab.dataset.section, tab.textContent]);
  function build() {
    list.replaceChildren(...parts.flatMap(([section, label]) => {
      const ids = [...picks.keys()].filter(id => items.get(id).closest('.sheet').id === section);
      if (!ids.length) return [];
      const part = document.createElement('section'), title = document.createElement('h3'), ul = document.createElement('ul');
      part.className = 'cart__part'; title.className = 'cart__title'; title.textContent = label;
      ul.append(...ids.map(row)); part.append(title, ul);
      return [part];
    }));
  }

  let closing;
  function open() {
    if (cart.open) return;
    build(); unsure();
    cart.style.removeProperty('--drag');
    cart.showModal();
    cart.focus({ preventScroll: true });
    cart.scrollTop = 0; $('.cart__body').scrollTop = 0;
    void sheet.offsetHeight; // يبدأ الانزلاق من تحت الشاشة دائمًا
    cart.classList.add('is-in');
  }
  function close() {
    if (!cart.classList.contains('is-in')) return;
    cart.classList.remove('is-in', 'is-dragging');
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
  function unsure() { clearTimeout(sure); sure = 0; clear.classList.remove('is-sure'); clearText.textContent = 'إفراغ السلة'; }

  basket.addEventListener('click', open);
  $('.cart__close').addEventListener('click', close);
  cart.addEventListener('cancel', event => { event.preventDefault(); close(); });
  cart.addEventListener('click', event => { if (event.target === cart || event.target.className === 'cart__shade') close(); });

  list.addEventListener('click', event => {
    const button = event.target.closest('[data-step]');
    if (!button) return;
    const li = button.closest('.cart__row'), id = li.dataset.id;
    if (!picks.has(id)) return;
    set(id, picks.get(id) + Number(button.dataset.step));
    if (picks.has(id)) { li.querySelector('output').textContent = picks.get(id); return; }
    const h = li.offsetHeight, done = () => { const part = li.closest('.cart__part'); li.remove(); if (part && !part.querySelector('.cart__row')) part.remove(); };
    cart.focus({ preventScroll: true });
    if (still.matches) done();
    else li.animate([{ height: `${h}px`, opacity: 1 }, { height: '0px', paddingBlock: '0px', opacity: 0 }], { duration: 240, easing: 'ease-in-out' }).finished.then(done, done);
  });

  clear.addEventListener('click', () => {
    if (!sure) { clear.classList.add('is-sure'); clearText.textContent = 'تأكيد الإفراغ'; sure = setTimeout(unsure, 3500); return; }
    unsure(); picks.clear(); sync(); list.replaceChildren();
  });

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

  sync(); place();
})();
