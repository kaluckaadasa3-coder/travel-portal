// Плавное появление секций при прокрутке.
// Классы добавляются только скриптом, поэтому без JS контент остаётся видимым.
const SELECTOR = '.section, .hero';

let observer = null;

function register(el) {
  el.classList.add('reveal');
  observer.observe(el);
}

export function initReveal() {
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('reveal--shown');
        observer.unobserve(entry.target);
      }
    }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

  document.querySelectorAll(SELECTOR).forEach(register);

  // Секции, добавленные скриптами после загрузки, тоже подключаем.
  new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      for (const node of mutation.addedNodes) {
        if (node.nodeType !== 1) continue;
        if (node.matches(SELECTOR)) register(node);
        node.querySelectorAll(SELECTOR).forEach(register);
      }
    }
  }).observe(document.body, { childList: true, subtree: true });
}
