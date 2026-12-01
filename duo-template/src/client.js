// Клиентская часть — подключается ВНУТРИ приложения, открытого на экране устройства (в iframe).
// Слои 4 и 5: safe area и адаптивная навигация. Приложение получает:
//   • html[data-duo-orientation="portrait|landscape"] — по собственному вьюпорту (рамка меняет размер iframe);
//   • html[data-duo-nav="bar|rail"]                      — где должна стоять навигация приложения;
//   • CSS-переменные: --duo-safe-top/right/bottom/left, --duo-nav-rail-width/-item/-right/-bottom.
// env(safe-area-inset-*) внутри iframe всегда 0 — используйте эти переменные.
import { DUO_SPEC } from './spec.js?v=b7ff00738e8b';

const px = (v) => `${v}px`;

/**
 * @param {object} [options]
 * @param {() => any} [options.onPrepareRotate] — перед поворотом (например, запомнить элемент в фокусе прокрутки).
 * @param {(orientation: string) => void} [options.onRotated] — после перестройки под новую ориентацию.
 */
export function setupDuoScreen({ onPrepareRotate, onRotated, spec = DUO_SPEC } = {}) {
  const root = document.documentElement;
  root.dataset.duo = '';
  let pendingRotate = false;

  const apply = () => {
    const orientation = window.innerWidth > window.innerHeight ? 'landscape' : 'portrait';
    const changed = root.dataset.duoOrientation !== orientation;
    root.dataset.duoOrientation = orientation;
    const safe = spec.safeArea[orientation];
    for (const side of ['top', 'right', 'bottom', 'left']) root.style.setProperty(`--duo-safe-${side}`, px(safe[side]));
    const nav = spec.navigation[orientation];
    root.dataset.duoNav = nav.placement;
    if (nav.placement === 'rail') {
      root.style.setProperty('--duo-nav-rail-width', px(nav.width));
      root.style.setProperty('--duo-nav-rail-item', px(nav.item));
      root.style.setProperty('--duo-nav-rail-right', px(nav.right));
      root.style.setProperty('--duo-nav-rail-bottom', px(nav.bottom));
    }
    return changed;
  };
  apply();

  window.addEventListener('resize', () => {
    if (!apply() || !pendingRotate) return;
    pendingRotate = false;
    requestAnimationFrame(() => requestAnimationFrame(() => onRotated?.(root.dataset.duoOrientation)));
  });

  window.addEventListener('message', async (event) => {
    if (event.origin !== window.location.origin || event.data?.type !== 'duo:prepare-rotate') return;
    pendingRotate = true;
    try { await onPrepareRotate?.(event.data.to); } catch { /* поворот не должен зависеть от приложения */ }
    event.source?.postMessage({ type: 'duo:ready-to-rotate' }, event.origin);
  });

  return { orientation: () => root.dataset.duoOrientation };
}

/** Цвет строки состояния, которую рисует рамка: 'light' над тёмным контентом, 'dark' над светлым. */
let lastTone = '';
export function reportStatusTone(tone) {
  if (tone === lastTone || window.parent === window) return;
  lastTone = tone;
  window.parent.postMessage({ type: 'duo:status', tone }, window.location.origin);
}

/**
 * Адаптивная навигация: элемент(ы) по селектору получают класс .duo-nav (стили — duo.css). В портрете навигация
 * приложения остаётся как есть (таб-бар снизу), в альбомной становится вертикальной капсулой в правом столбце.
 * Элемент может появиться позже (React и т. п.) — селектор отслеживается.
 */
export function adaptNavigation(selector) {
  const mark = () => document.querySelectorAll(selector).forEach((el) => el.classList.add('duo-nav'));
  mark();
  const observer = new MutationObserver(mark);
  observer.observe(document.body, { childList: true, subtree: true });
  return () => observer.disconnect();
}
