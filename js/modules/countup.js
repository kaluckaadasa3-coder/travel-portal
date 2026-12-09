// Плавный «набор» числа от 0 до значения — для показателей статистики.
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// countUp(узел, целевое значение, формат значения, длительность в мс)
export function countUp(node, to, format = (v) => String(Math.round(v)), duration = 900) {
  if (!node) return;
  if (reduced() || !Number.isFinite(to)) { node.textContent = format(to); return; }
  const start = performance.now();
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const tick = (now) => {
    const p = Math.min(1, (now - start) / duration);
    node.textContent = format(to * ease(p));
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
