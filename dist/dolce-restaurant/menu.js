// الصفحة: واجهة الأقسام، أو قسم واحد مفتوح، أو نتائج البحث
(() => {
  const $ = s => document.querySelector(s), body = document.body;
  const bar = $('.bar'), strip = $('.bar__sub'), start = $('.start'), input = $('#q'), none = $('.none');
  const contents = $('.contents'), rows = [...contents.querySelectorAll('a')];
  const mains = [...$('.bar__main').children], subs = [...strip.children], sheets = [...document.querySelectorAll('.sheet')];
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const glide = () => still.matches ? 'auto' : 'smooth';
  let open = null, group = null, locked = false, unlock, queued = false, homeY = 0;
  history.scrollRestoration = 'manual';

  function centre(row, el, behavior) {
    const a = el.getBoundingClientRect(), b = row.getBoundingClientRect();
    row.scrollBy({ left: a.left + a.width / 2 - b.left - b.width / 2, behavior });
  }
  // يضيء رابط الشريط الفرعي المطابق إن وُجد
  function light(hash, behavior) {
    const link = subs.find(a => a.hash === hash);
    if (!link) return;
    for (const a of subs) if (a !== link) a.removeAttribute('aria-current');
    link.setAttribute('aria-current', 'true');
    centre(strip, link, behavior);
  }
  /* ---- أسهم الشريط: تظهر في الجهة التي فيها أقسام أخرى ---- */
  const back = $('.bar__go--back'), on = $('.bar__go--on');
  const rest = () => strip.scrollWidth - strip.clientWidth, at = () => Math.abs(strip.scrollLeft);
  function arrows() {
    back.hidden = at() < 12; on.hidden = at() > rest() - 12;
    strip.classList.toggle('has-back', !back.hidden); strip.classList.toggle('has-on', !on.hidden);
  }
  const side = () => document.documentElement.dir === 'rtl' ? 1 : -1; // الشريط يمشي يسارًا بالعربي ويمينًا بالإنجليزي
  const slide = way => strip.scrollBy({ left: way * side() * strip.clientWidth * .75, behavior: glide() });
  on.addEventListener('click', () => slide(-1));
  back.addEventListener('click', () => slide(1));
  strip.addEventListener('scroll', arrows, { passive: true });
  // تلميح لمرة واحدة: الشريط يتحرك قليلًا ثم يعود
  let hinted = false, touched = false;
  bar.addEventListener('pointerdown', () => { touched = true; });
  function hint() {
    if (hinted || still.matches || rest() < 40) return;
    hinted = true;
    setTimeout(() => {
      if (touched || !open) return;
      const way = (at() < rest() - 70 ? -1 : 1) * side();
      strip.scrollBy({ left: way * 64, behavior: 'smooth' });
      setTimeout(() => { if (!touched) strip.scrollBy({ left: way * -64, behavior: 'smooth' }); }, 620);
    }, 650);
  }
  function mark(next) {
    if (!next || next === group) return;
    group = next;
    light(`#${group.id}`, glide());
  }
  const groupsOf = sheet => [...sheet.querySelectorAll('.group')];
  function follow() {
    queued = false;
    if (!open || locked) return;
    const edge = bar.offsetHeight + innerHeight * .22, all = groupsOf(open);
    mark(all.findLast(g => g.getBoundingClientRect().top <= edge) || all[0]);
  }
  function jump(target, behavior) {
    locked = true; clearTimeout(unlock); unlock = setTimeout(() => { locked = false; if (scrollY < 90) fold(false); follow(); }, 1400);
    mark(target); fold(true);
    target.scrollIntoView({ block: 'start', behavior });
  }

  /* ---- انتقال ناعم وسريع: الظاهر على الشاشة فقط يدخل بتلاشٍ وارتفاع بسيط ---- */
  let ready = false, quiet = false;
  function ease(els, rise = 4) {
    if (!ready || quiet || still.matches) return;
    const seen = els.filter(el => { const b = el.getBoundingClientRect(); return b.height && b.bottom > 0 && b.top < innerHeight; });
    for (const el of seen) el.animate([{ opacity: 0, transform: `translateY(${rise}px)` }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.22, .8, .36, 1)' });
  }
  /* القديم يذوب في الجديد بلا لحظة فارغة، وصور القسم الأولى تُجهّز قبل التبديل */
  let turn = 0;
  const sheetNow = () => (location.hash.length > 1 && document.getElementById(location.hash.slice(1))?.closest('.sheet')) || null;
  function warm(sheet) {
    const first = sheet ? [...sheet.querySelectorAll('.plate__photo img')].slice(0, 6) : [];
    return Promise.all(first.map(img => { img.loading = 'eager'; return img.decode().catch(() => {}); }));
  }
  async function swap(focus) {
    const id = ++turn, next = sheetNow();
    if (!ready || quiet || still.matches || (next === open && body.dataset.view !== 'find')) return render(focus);
    await Promise.race([warm(next), new Promise(done => setTimeout(done, 160))]);
    if (id !== turn) return;
    if (document.startViewTransition) {
      const move = document.startViewTransition(() => { quiet = true; render(focus); quiet = false; });
      move.ready.catch(() => {}); move.finished.catch(() => {});
      return;
    }
    // الأجهزة الأقدم: نسخة من الظاهر تبقى فوق الجديد وتذوب
    const ghost = document.createElement('div');
    ghost.className = 'ghost'; ghost.inert = true; ghost.setAttribute('aria-hidden', 'true');
    for (const el of open ? parts(open) : [$('.intro'), $('.search'), ...start.children]) {
      const b = el.getBoundingClientRect();
      if (!b.height || b.bottom <= 0 || b.top >= innerHeight) continue;
      const copy = el.cloneNode(true);
      for (const x of [copy, ...copy.querySelectorAll('[id]')]) x.removeAttribute('id');
      copy.style.cssText = `position:absolute;margin:0;left:${b.left}px;top:${b.top}px;width:${b.width}px;height:${b.height}px`;
      ghost.append(copy);
    }
    render(focus);
    $('.page').append(ghost);
    ghost.animate({ opacity: [1, 0] }, { duration: 280, easing: 'ease-in-out', fill: 'forwards' }).finished.finally(() => ghost.remove());
  }
  document.addEventListener('pointerdown', event => { const a = event.target.closest('a[href^="#"]'); if (a?.hash.length > 1) warm(document.getElementById(a.hash.slice(1))?.closest('.sheet')); }, { passive: true });
  const parts = root => [...root.querySelectorAll('.sheet__head, .group h3, .plate, .next')];

  /* ---- العرض حسب الرابط: #pizza أو #g-mojito أو بلا شيء ---- */
  function render(focus) {
    const target = location.hash.length > 1 ? document.getElementById(location.hash.slice(1)) : null;
    const sheet = target?.closest('.sheet') || null;
    if (sheet && !open && body.dataset.view !== 'find') homeY = scrollY;
    if (sheet && input.value) { input.value = ''; filter([]); }
    if (sheet !== open || body.dataset.view === 'find') {
      const from = open, was = mains.find(a => a.hasAttribute('aria-current'));
      open = sheet; group = null;
      body.dataset.view = sheet ? 'section' : 'home';
      start.hidden = Boolean(sheet); bar.hidden = !sheet; none.hidden = true;
      for (const s of sheets) s.hidden = s !== sheet;
      if (sheet) {
        const all = groupsOf(sheet), main = mains.find(a => a.dataset.family.split(' ').includes(sheet.id)), family = main.dataset.family.split(' ')[0];
        for (const a of mains) { if (a === main) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }
        for (const a of subs) { a.hidden = a.dataset.of !== family; a.removeAttribute('aria-current'); }
        light(`#${sheet.id}`, from ? glide() : 'auto');
        fold(false);
        measure(); arrows(); hint();
        scrollTo({ top: 0, behavior: 'instant' });
        mark(all[0]);
        if (!from) ease([bar], 0); else if (was !== main) ease(subs.filter(a => !a.hidden), 0);
        if (focus) sheet.querySelector('h2').focus({ preventScroll: true });
      } else scrollTo({ top: homeY, behavior: 'instant' });
      if (sheet && target !== sheet) jump(target, 'instant');
      ease(sheet ? parts(sheet) : [$('.intro'), $('.search'), ...start.children, $('.info')]);
    } else if (sheet && target !== sheet) jump(target, 'instant');
  }
  function go(hash, now) {
    if (hash === location.hash) return;
    history.pushState(null, '', hash || location.pathname + location.search);
    if (now) { turn++; render(true); } else swap(true);
  }
  /* ---- نافذة الأقسام: تُغلق بالزر أو الظل أو السحب أو زر الرجوع ---- */
  const panel = $('.contents__sheet'), head = panel.querySelector('header');
  let closing = 0;
  $('.bar__index').addEventListener('click', () => {
    if (contents.open) return;
    for (const row of rows) { if (row.hash === `#${open?.id}`) row.setAttribute('aria-current', 'true'); else row.removeAttribute('aria-current'); }
    history.pushState({ sections: true }, '');
    show();
  });
  function show() {
    document.documentElement.classList.add('is-held');
    contents.showModal();
    contents.offsetWidth;
    contents.classList.add('is-open');
  }
  function shut() {
    contents.classList.remove('is-open'); panel.style.transform = '';
    clearTimeout(closing);
    closing = setTimeout(() => contents.close(), still.matches ? 0 : 260);
  }
  const leave = () => { if (contents.classList.contains('is-open')) history.back(); };
  contents.addEventListener('cancel', event => { event.preventDefault(); leave(); });
  $('.contents__shade').addEventListener('click', leave);
  $('.contents__close').addEventListener('click', leave);
  /* الخلفية ثابتة ما دامت النافذة مفتوحة: السحب يحرّك قائمة الأقسام فقط، وعند حدودها يتوقف */
  contents.addEventListener('close', () => document.documentElement.classList.remove('is-held'));
  const list = $('.contents__body');
  let from = 0;
  contents.addEventListener('touchstart', event => { from = event.touches[0].clientY; }, { passive: true });
  contents.addEventListener('touchmove', event => {
    const by = event.touches[0].clientY - from, most = list.scrollHeight - list.clientHeight;
    const free = list.contains(event.target) && most > 1 && !(by > 0 && list.scrollTop <= 0) && !(by < 0 && list.scrollTop >= most - 1);
    if (!free && event.cancelable) event.preventDefault();
  }, { passive: false });
  contents.addEventListener('wheel', event => { if (!list.contains(event.target) || list.scrollHeight <= list.clientHeight) event.preventDefault(); }, { passive: false });
  let y0 = null;
  head.addEventListener('pointerdown', event => { if (!event.target.closest('button')) { y0 = event.clientY; head.setPointerCapture(event.pointerId); panel.style.transition = 'none'; } });
  head.addEventListener('pointermove', event => { if (y0 !== null) panel.style.transform = `translate3d(0, ${Math.max(0, event.clientY - y0)}px, 0)`; });
  for (const type of ['pointerup', 'pointercancel']) head.addEventListener(type, event => { if (y0 === null) return; const far = event.clientY - y0 > 70 && type === 'pointerup'; y0 = null; panel.style.transition = ''; if (far) leave(); else panel.style.transform = ''; });

  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    if (link.hash.startsWith('#g-')) { jump(document.querySelector(link.hash), glide()); return; }
    if (contents.contains(link)) {
      shut();
      history.replaceState(null, '', link.hash);
      if (link.hash === `#${open.id}`) scrollTo({ top: 0, behavior: 'instant' }); else swap(true);
      return;
    }
    if (link.classList.contains('bar__home')) homeY = 0;
    if (open && link.hash === `#${open.id}`) { scrollTo({ top: 0, behavior: glide() }); return; }
    go(link.hash);
  });
  addEventListener('popstate', event => { if (contents.classList.contains('is-open')) return shut(); quiet = Boolean(event.hasUAVisualTransition); swap(); quiet = false; });
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(follow); } }, { passive: true });
  /* ---- صف الأدوات يختفي مع النزول ويرجع مع أول صعود ---- */
  const tools = $('.bar__tools');
  let lastY = 0;
  function fold(on) { bar.classList.toggle('is-folded', on); }
  addEventListener('scroll', () => {
    const y = Math.max(0, Math.min(scrollY, document.documentElement.scrollHeight - innerHeight)), by = y - lastY;
    if (!locked) { if (y < 90) fold(false); else if (Math.abs(by) > 5) fold(by > 0); }
    lastY = y;
  }, { passive: true });
  function measure() { document.documentElement.style.setProperty('--bar', `${bar.offsetHeight - tools.offsetHeight}px`); document.documentElement.style.setProperty('--tools', `${tools.offsetHeight}px`); }
  new ResizeObserver(() => { measure(); arrows(); }).observe(bar);
  document.fonts?.ready.then(arrows);

  /* ---- البحث بالعربي أو الإنجليزي في كل الأقسام ---- */
  const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u0653-\u0655]/g, '').replace(/[\u064b-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ق(?=مبري)/g, 'ج').trim();
  const index = sheets.map(el => ({ el, groups: groupsOf(el).map(g => ({ el: g, name: plain(g.dataset.find), items: [...g.querySelectorAll('[data-item]')].map(i => ({ el: i, text: plain(i.dataset.find) })) })) }));
  function filter(words) {
    let any = false;
    for (const sheet of index) {
      let inSheet = false;
      for (const g of sheet.groups) {
        const whole = words.every(w => g.name.includes(w));
        let inGroup = false;
        for (const item of g.items) { const on = whole || words.every(w => item.text.includes(w)); item.el.hidden = !on; inGroup ||= on; }
        g.el.hidden = !inGroup; inSheet ||= inGroup;
      }
      sheet.el.hidden = !words.length || !inSheet; any ||= inSheet;
    }
    return any;
  }
  let wait;
  function find() {
    if (open) return;
    const words = plain(input.value).split(/\s+/).filter(Boolean), any = filter(words);
    const view = words.length ? 'find' : 'home', turned = view !== body.dataset.view;
    body.dataset.view = view;
    start.hidden = words.length > 0; none.hidden = !words.length || any;
    if (words.length && input.getBoundingClientRect().top < 8) scrollTo({ top: 0, behavior: 'instant' }); // خانة البحث لا تختفي فوق الشاشة
    if (turned) ease(words.length ? sheets.filter(s => !s.hidden).flatMap(parts) : [$('.intro'), ...start.children, $('.info')]);
  }
  input.addEventListener('input', () => { clearTimeout(wait); wait = setTimeout(find, 120); });
  input.addEventListener('keydown', event => { if (event.key === 'Enter') input.blur(); });
  // ✕: إفراغ فوري، والخانة تبقى مكانها تحت الإصبع ولوحة المفاتيح كما هي
  const wipe = $('.search__x');
  wipe.addEventListener('pointerdown', event => event.preventDefault());
  wipe.addEventListener('mousedown', event => event.preventDefault());
  wipe.addEventListener('click', () => {
    const top = input.getBoundingClientRect().top;
    clearTimeout(wait); input.value = ''; find();
    scrollBy({ top: input.getBoundingClientRect().top - top, behavior: 'instant' });
    input.focus({ preventScroll: true });
  });
  $('.bar__find').addEventListener('click', () => { homeY = 0; go('', true); input.focus({ preventScroll: true }); input.closest('.search').scrollIntoView({ block: 'center', behavior: 'instant' }); });
  /* ---- التحديث يرجع لنفس المكان: القسم والنزول والبحث ونافذة الأقسام ---- */
  const KEY = 'dolce-place';
  const keep = () => { try { sessionStorage.setItem(KEY, JSON.stringify({ hash: location.hash, y: Math.round(scrollY), homeY, q: input.value, fold: bar.classList.contains('is-folded') })); } catch {} };
  addEventListener('pagehide', keep);
  document.addEventListener('visibilitychange', () => { if (document.hidden) keep(); });
  let past = null;
  try { if (performance.getEntriesByType('navigation')[0]?.type !== 'navigate') past = JSON.parse(sessionStorage.getItem(KEY)); } catch {}
  if (past?.hash !== location.hash) past = null;
  body.dataset.view = 'home';
  input.value = '';
  if (past) hinted = true;
  render();
  if (past) {
    clearTimeout(unlock); locked = false; homeY = past.homeY;
    if (!open && past.q) { input.value = past.q; find(); }
    let moved = false;
    for (const type of ['touchstart', 'wheel', 'keydown', 'pointerdown']) addEventListener(type, () => { moved = true; }, { passive: true, once: true });
    const put = () => { if (moved) return; lastY = past.y; scrollTo({ top: past.y, behavior: 'instant' }); fold(past.fold); follow(); };
    put();
    document.fonts?.ready.then(put);
    addEventListener('load', put, { once: true });
  }
  if (open && history.state?.sections) show();
  document.documentElement.classList.remove('is-returning');
  ready = true;
})();

// منع النسخ والقائمة والسحب خارج خانات الكتابة
for (const type of ['contextmenu', 'copy', 'cut', 'dragstart', 'selectstart']) {
  document.addEventListener(type, event => {
    const el = event.target.nodeType === 1 ? event.target : event.target.parentElement;
    if (!el?.closest('input, textarea')) event.preventDefault();
  });
}
