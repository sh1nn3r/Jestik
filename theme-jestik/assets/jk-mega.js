/* Jestik mega menu: open/close, category rail switching, keyboard support. */
(() => {
  const OPEN_DELAY = 80;
  document.querySelectorAll('[data-jk-mega-trigger]').forEach((btn) => {
    const panel = document.getElementById(btn.getAttribute('aria-controls'));
    if (!panel) return;
    const item = btn.closest('[data-jk-mega-item]') || btn.parentElement;
    let t;
    const open = () => { clearTimeout(t); panel.hidden = false; btn.setAttribute('aria-expanded', 'true'); };
    const close = () => { clearTimeout(t); panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
    btn.addEventListener('click', (e) => { e.preventDefault(); panel.hidden ? open() : close(); });
    if (window.matchMedia('(hover: hover)').matches) {
      item.addEventListener('mouseenter', () => { t = setTimeout(open, OPEN_DELAY); });
      item.addEventListener('mouseleave', () => { t = setTimeout(close, 180); });
    }
    item.addEventListener('keydown', (e) => { if (e.key === 'Escape') { close(); btn.focus(); } });
    document.addEventListener('click', (e) => { if (!item.contains(e.target)) close(); });
    const show = (rail) => {
      const id = rail.dataset.jkRail;
      panel.querySelectorAll('[data-jk-rail]').forEach((r) => {
        const on = r === rail; r.classList.toggle('is-active', on);
        on ? r.setAttribute('aria-current', 'true') : r.removeAttribute('aria-current');
      });
      panel.querySelectorAll('.jk-mega__panel').forEach((p) => {
        const on = p.id === id; p.hidden = !on; p.classList.toggle('is-active', on);
      });
    };
    panel.querySelectorAll('[data-jk-rail]').forEach((rail) => {
      rail.addEventListener('mouseenter', () => show(rail));
      rail.addEventListener('focus', () => show(rail));
    });
  });
})();
