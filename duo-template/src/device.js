// Сборка устройства: корпус + экран с приложением + строка состояния + ориентация + масштаб «Fit».
// Приложение — любой экран: URL в iframe (рекомендуется: у приложения свой вьюпорт, медиазапросы и прокрутка)
// или готовый DOM-узел (content). Шаблон ничего не знает о данных и логике приложения.
//
// Протокол с приложением (window.postMessage, только тот же origin; клиентская часть — client.js):
//   устройство → приложение  { type: 'duo:prepare-rotate', to }   перед поворотом (приложение запоминает фокус)
//   приложение → устройство  { type: 'duo:ready-to-rotate' }       ответ (не дольше 200 мс, иначе поворот идёт сам)
//   приложение → устройство  { type: 'duo:status', tone }          'light' | 'dark' — цвет строки состояния
import { DUO_SPEC, outerSize } from './spec.js?v=5f226d15d85c';
import { createDuoFrame } from './frame.js?v=5f226d15d85c';
import { createStatusBar } from './status-bar.js?v=5f226d15d85c';
import { animateRotation } from './orientation.js?v=5f226d15d85c';

export function createDuoDevice({ src, content, title = 'Приложение на iPhone Duo', orientation = 'portrait', time, spec = DUO_SPEC, onOrientationChange } = {}) {
  let current = orientation;
  let busy = false;
  const frame = createDuoFrame({ orientation, spec });
  const status = createStatusBar({ orientation, spec, time });

  const app = document.createElement('div');
  app.className = 'duo-frame__app';
  let iframe = null;
  if (src) {
    iframe = document.createElement('iframe');
    iframe.className = 'duo-frame__iframe';
    iframe.title = title;
    iframe.src = src;
    app.append(iframe);
  } else if (content) {
    app.append(content);
  }
  frame.screen.append(app, status.root);

  const sizeApp = () => {
    const s = spec.screen[current];
    app.style.width = `${s.width}px`;
    app.style.height = `${s.height}px`;
    frame.root.dataset.orientation = current;
  };
  sizeApp();

  const onMessage = (event) => {
    if (!iframe || event.source !== iframe.contentWindow || event.origin !== window.location.origin) return;
    if (event.data?.type === 'duo:status') status.setTone(event.data.tone);
  };
  window.addEventListener('message', onMessage);

  function askApp(to) {
    const win = iframe?.contentWindow;
    if (!win) return Promise.resolve();
    return new Promise((resolve) => {
      const done = () => { clearTimeout(timer); window.removeEventListener('message', reply); resolve(); };
      const reply = (event) => { if (event.source === win && event.data?.type === 'duo:ready-to-rotate') done(); };
      const timer = setTimeout(done, 200);
      window.addEventListener('message', reply);
      win.postMessage({ type: 'duo:prepare-rotate', to }, window.location.origin);
    });
  }

  async function rotate(to) {
    if (busy || to === current || !spec.screen[to]) return false;
    busy = true;
    const from = current;
    await askApp(to);
    await animateRotation({
      body: frame.root,
      screen: frame.screen,
      from,
      to,
      apply: () => {
        current = to;
        frame.setOrientation(to);
        status.setOrientation(to);
        sizeApp();
        frame.root.dispatchEvent(new CustomEvent('duo:orientation', { detail: to }));
        onOrientationChange?.(to);
      },
      settle: () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 60)))),
    });
    busy = false;
    return true;
  }

  return {
    root: frame.root,
    screen: frame.screen,
    iframe,
    status,
    get orientation() { return current; },
    get busy() { return busy; },
    rotate,
    outerSize: (o = current) => outerSize(o, spec),
    destroy() { window.removeEventListener('message', onMessage); status.destroy(); frame.root.remove(); },
  };
}

/**
 * Сцена: размещает устройство по центру контейнера и масштабирует его целиком.
 * zoom 'fit' — один масштаб для обеих ориентаций (корпус не «прыгает» при повороте), не больше 100 %; '100' — 1:1.
 */
export function mountDuoStage(container, device, { zoom = 'fit', padding = 32, onScale } = {}) {
  const slot = document.createElement('div');
  slot.className = 'duo-stage__slot';
  const scaler = document.createElement('div');
  scaler.className = 'duo-stage__scaler';
  scaler.append(device.root);
  slot.append(scaler);
  container.classList.add('duo-stage');
  container.append(slot);
  let mode = zoom;
  let scale = 1;
  const layout = () => {
    const long = Math.max(device.outerSize('portrait').height, device.outerSize('portrait').width);
    const w = container.clientWidth - 2 * padding;
    const h = container.clientHeight - 2 * padding;
    scale = mode === 'fit' ? Math.max(0.3, Math.min(1, w / long, h / long)) : 1;
    const box = device.outerSize();
    slot.style.width = `${box.width * scale}px`;
    slot.style.height = `${box.height * scale}px`;
    scaler.style.transform = `scale(${scale})`;
    container.dataset.zoom = mode;
    onScale?.(scale);
  };
  const observer = new ResizeObserver(layout);
  observer.observe(container);
  device.root.addEventListener('duo:orientation', layout); // размер слота — под новую ориентацию
  layout();
  return {
    layout,
    setZoom(next) { mode = next; layout(); },
    get scale() { return scale; },
    destroy() { observer.disconnect(); device.root.removeEventListener('duo:orientation', layout); slot.remove(); container.classList.remove('duo-stage'); },
  };
}
