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
}

function initHeaderScroll() {
  const header = document.querySelector('.header');
  if (!header) return;
  const onScroll = () => header.classList.toggle('header--scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

export function showError(box, msg) { box.textContent = msg; box.hidden = false; }
export { el };
