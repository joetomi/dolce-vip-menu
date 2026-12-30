// الشريط العلوي: يتبع القسم الظاهر، والصف الثاني ينزلق مع التصنيفات
(() => {
  const bar = document.querySelector('.bar');
  const tabs = [...bar.querySelectorAll('[data-section]')];
  const line = bar.querySelector('.bar__line');
  const chips = bar.querySelector('.bar__chips');
  const sections = tabs.map(tab => document.getElementById(tab.dataset.section));
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let section, group, locked = null, unlock, queued = false;

  function moveLine() {
    const tab = tabs.find(t => t.hasAttribute('aria-current'));
    if (!tab) return;
    line.style.setProperty('--w', `${tab.offsetWidth}px`);
    line.style.setProperty('--x', `${tab.offsetLeft}px`);
  }

  function show(nextSection, nextGroup) {
    if (nextSection !== section) {
      section = nextSection;
      for (const tab of tabs) tab.toggleAttribute('aria-current', tab.dataset.section === section.id);
      tabs.find(t => t.hasAttribute('aria-current')).setAttribute('aria-current', 'true');
      chips.replaceChildren(...[...section.querySelectorAll('[data-chip]')].map(el => {
        const a = document.createElement('a');
        a.href = `#${el.id}`;
        a.textContent = el.dataset.chip;
        return a;
      }));
      group = null;
      moveLine();
    }
    if (nextGroup !== group) {
      group = nextGroup;
      for (const chip of chips.children) {
        const on = chip.hash === `#${group.id}`;
        if (on) {
          chip.setAttribute('aria-current', 'true');
          const c = chip.getBoundingClientRect(), b = chips.getBoundingClientRect();
          chips.scrollBy({ left: c.left + c.width / 2 - b.left - b.width / 2, behavior: still.matches ? 'auto' : 'smooth' });
        } else chip.removeAttribute('aria-current');
      }
    }
  }

  function follow() {
    queued = false;
    if (locked) return;
    const edge = bar.offsetHeight + innerHeight * .22;
    const current = sections.findLast(s => s.getBoundingClientRect().top <= edge) || sections[0];
    const groups = [...current.querySelectorAll('[data-chip]')];
    show(current, groups.findLast(g => g.getBoundingClientRect().top <= edge) || groups[0]);
  }

  function release() { clearTimeout(unlock); locked = null; follow(); }

  bar.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link) return;
    event.preventDefault();
    const target = document.querySelector(link.hash);
    const home = target.closest('.sheet');
    locked = target;
    show(home, target === home ? home.querySelector('[data-chip]') : target);
    history.replaceState(null, '', link.hash);
    target.scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth', block: 'start' });
    clearTimeout(unlock);
    unlock = setTimeout(release, 1600);
  });
  addEventListener('scrollend', () => { if (locked) { clearTimeout(unlock); locked = null; } });
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(follow); } }, { passive: true });
  new ResizeObserver(() => {
    document.documentElement.style.setProperty('--bar', `${bar.offsetHeight}px`);
    moveLine();
  }).observe(bar);
  addEventListener('dolce:lang', () => { section = null; chips.scrollLeft = 0; release(); }); // أسماء الأقسام بلغة الصفحة
  document.fonts?.ready.then(moveLine);
  follow();
})();

// منع النسخ والقائمة والسحب خارج خانات الكتابة
for (const type of ['contextmenu', 'copy', 'cut', 'dragstart', 'selectstart']) {
  document.addEventListener(type, event => {
    const el = event.target.nodeType === 1 ? event.target : event.target.parentElement;
    if (!el?.closest('input, textarea')) event.preventDefault();
  });
}
