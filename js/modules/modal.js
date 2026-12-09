// Доступные модальные окна: role="dialog", aria-modal, aria-labelledby, закрытие по Esc и клику на фон,
// возврат фокуса на кнопку, вызвавшую окно.
let counter = 0;

export function openModal({ title, content, trigger }) {
  const opener = trigger || document.activeElement;
  const id = `modal-title-${++counter}`;
  const root = document.createElement('div');
  root.className = 'modal';

  const backdrop = document.createElement('div');
  backdrop.className = 'modal__backdrop';

  const dialog = document.createElement('div');
  dialog.className = 'modal__dialog';
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');
  dialog.setAttribute('aria-labelledby', id);

  const h = document.createElement('h2');
  h.className = 'modal__title'; h.id = id; h.textContent = title;
  const close = document.createElement('button');
  close.className = 'modal__close'; close.type = 'button'; close.setAttribute('aria-label', 'Закрыть окно'); close.textContent = '×';

  dialog.append(close, h);
  if (typeof content === 'string') { const p = document.createElement('p'); p.textContent = content; dialog.append(p); }
  else if (content) dialog.append(content);
  root.append(backdrop, dialog);
  document.body.append(root);
  document.body.style.overflow = 'hidden';

  function shut() {
    document.removeEventListener('keydown', onKey);
    root.remove();
    document.body.style.overflow = '';
    if (opener && opener.focus) opener.focus();
  }
  function onKey(e) {
    if (e.key === 'Escape') { shut(); return; }
    if (e.key === 'Tab') { // ловушка фокуса внутри окна
      const f = dialog.querySelectorAll('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])');
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }
  close.addEventListener('click', shut);
  backdrop.addEventListener('click', shut);
  document.addEventListener('keydown', onKey);
  close.focus();
  return { close: shut, dialog };
}
