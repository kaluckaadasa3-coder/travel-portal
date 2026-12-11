import { updateCounter } from './favorites.js';
import { openModal } from './modal.js';
import { el } from './format.js';
import { initReveal } from './reveal.js';

export function initCommon() {
  document.documentElement.classList.add('js-ready');
  updateCounter();
  document.querySelectorAll('[data-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tpl = document.getElementById(btn.dataset.modal);
      if (!tpl) return;
      openModal({ title: tpl.dataset.title, content: tpl.content.cloneNode(true), trigger: btn });
    });
  });
  initReveal();
  initHeaderScroll();
  initMobileMenu();
  initToTop();
}

function initHeaderScroll() {
  const header = document.querySelector('.header');
  if (!header) return;
  const onScroll = () => header.classList.toggle('header--scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

function initMobileMenu() {
  const header = document.querySelector('.header');
  const nav = header && header.querySelector('.header__nav');
  if (!nav) return;
  nav.id = nav.id || 'main-nav';
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'header__toggle';
  btn.setAttribute('aria-controls', nav.id);
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-label', 'Открыть меню');
  btn.innerHTML = '<span class="header__burger" aria-hidden="true"></span>';
  nav.before(btn);
  header.classList.add('header--js');

  const setOpen = (open, returnFocus) => {
    header.classList.toggle('header--open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    if (!open && returnFocus) btn.focus();
  };
  btn.addEventListener('click', () => setOpen(!header.classList.contains('header--open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && header.classList.contains('header--open')) setOpen(false, true);
  });
  window.matchMedia('(min-width: 768px)').addEventListener('change', (e) => { if (e.matches) setOpen(false); });
}

function initToTop() {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'totop';
  btn.setAttribute('aria-label', 'Наверх');
  btn.title = 'Наверх';
  btn.hidden = true;
  btn.innerHTML = '<span class="totop__icon" aria-hidden="true"></span>';
  document.body.append(btn);
  const onScroll = () => {
    const show = window.scrollY > 600;
    btn.hidden = !show;
    btn.classList.toggle('totop--visible', show);
  };
  btn.addEventListener('click', () => {
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
    const skip = document.querySelector('.skip-link');
    if (skip) { skip.focus({ preventScroll: true }); skip.blur(); }
  });
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

export function showError(box, msg) { box.textContent = msg; box.hidden = false; }
export { el };
