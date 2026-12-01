// Слой 3 — ориентация: анимация поворота корпуса и переключатель (кнопки вне экрана устройства).
//
// Поворот: корпус поворачивается на 90° вместе с прежним кадром, кадр к концу гаснет; затем корпус и экран
// получают размеры новой ориентации (поворот снят в том же кадре), приложение перестраивается под новый вьюпорт
// и проявляется. Картинка приложения никогда не масштабируется и не остаётся повёрнутой.

export const ROTATE_MS = 420;

export async function animateRotation({ body, screen, from, to, apply, settle }) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduced && body && screen) {
    // Портрет → альбомная: против часовой (портрет — это альбомная, повёрнутая по часовой, см. spec.js).
    const angle = from === 'portrait' && to === 'landscape' ? -90 : 90;
    const turn = body.animate([{ transform: 'rotate(0deg)' }, { transform: `rotate(${angle}deg)` }], { duration: ROTATE_MS, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', fill: 'forwards' });
    screen.animate([{ opacity: 1 }, { opacity: 1, offset: 0.55 }, { opacity: 0 }], { duration: ROTATE_MS, fill: 'forwards' });
    await turn.finished.catch(() => {});
  }
  apply(); // новые размеры — синхронно
  body?.getAnimations().forEach((a) => a.cancel());
  await (settle ? settle() : new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  if (screen) {
    screen.getAnimations().forEach((a) => a.cancel());
    if (!reduced) screen.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
  }
}

/**
 * Переключатель ориентации — сегменты «Портрет | Альбомная». Ставится вне устройства (панель симулятора).
 * @returns {{ root: HTMLElement, set(value: string): void, setBusy(busy: boolean): void }}
 */
export function createOrientationSwitch({ value = 'portrait', onChange, labels = { portrait: 'Портрет', landscape: 'Альбомная' } } = {}) {
  const root = document.createElement('div');
  root.className = 'duo-orientation-switch';
  root.setAttribute('role', 'group');
  root.setAttribute('aria-label', 'Ориентация устройства');
  const buttons = ['portrait', 'landscape'].map((id) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'duo-orientation-switch__btn';
    b.dataset.orientation = id;
    b.innerHTML = `<span class="duo-orientation-switch__glyph duo-orientation-switch__glyph--${id}" aria-hidden="true"></span>`;
    b.append(labels[id]);
    b.addEventListener('click', () => onChange?.(id));
    root.append(b);
    return b;
  });
  const set = (v) => buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.orientation === v)));
  set(value);
  return { root, set, setBusy: (busy) => buttons.forEach((b) => { b.disabled = busy; }) };
}
