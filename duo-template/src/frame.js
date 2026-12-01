// Слой 1 — корпус устройства: рамка, экран (слот под приложение), физические детали.
// Ничего не знает о приложении: в .duo-frame__screen кладут что угодно (iframe, DOM-узел).
import { DUO_SPEC, outerSize } from './spec.js?v=5f226d15d85c';

export function createDuoFrame({ orientation = 'portrait', spec = DUO_SPEC } = {}) {
  const root = document.createElement('div');
  root.className = 'duo-frame';
  root.style.setProperty('--duo-bezel', `${spec.bezel}px`);
  root.style.setProperty('--duo-screen-radius', `${spec.screenRadius}px`);
  root.style.setProperty('--duo-outer-radius', `${spec.outerRadius}px`);

  // Детали — в координатах альбомной ориентации; в портрете слой повёрнут на 90° по часовой.
  const land = outerSize('landscape', spec);
  const hardware = document.createElement('div');
  hardware.className = 'duo-frame__hardware';
  hardware.setAttribute('aria-hidden', 'true');
  hardware.style.width = `${land.width}px`;
  hardware.style.height = `${land.height}px`;
  const t = spec.hardware.thickness;
  for (const b of spec.hardware.buttons) {
    const el = document.createElement('span');
    el.className = `duo-frame__button duo-frame__button--${b.edge}`;
    el.dataset.button = b.id;
    if (b.edge === 'top' || b.edge === 'bottom') Object.assign(el.style, { left: `${b.from}px`, width: `${b.length}px`, height: `${t + 2}px`, [b.edge]: `${-t}px` });
    else Object.assign(el.style, { top: `${b.from}px`, height: `${b.length}px`, width: `${t + 2}px`, [b.edge]: `${-t}px` });
    hardware.append(el);
  }
  for (const edge of spec.hardware.hinge.edges) {
    const el = document.createElement('span');
    el.className = `duo-frame__hinge duo-frame__hinge--${edge}`;
    el.style.left = `calc(${spec.hardware.hinge.at * 100}% - 1px)`;
    hardware.append(el);
  }

  const screen = document.createElement('div');
  screen.className = 'duo-frame__screen';

  root.append(hardware, screen);

  function setOrientation(next) {
    const outer = outerSize(next, spec);
    const s = spec.screen[next];
    root.dataset.orientation = next;
    root.style.width = `${outer.width}px`;
    root.style.height = `${outer.height}px`;
    screen.style.width = `${s.width}px`;
    screen.style.height = `${s.height}px`;
    // Слой деталей центрирован в корпусе; в портрете повёрнут по часовой (см. spec.js).
    hardware.style.left = `${(outer.width - land.width) / 2}px`;
    hardware.style.top = `${(outer.height - land.height) / 2}px`;
    hardware.style.transform = next === 'portrait' ? 'rotate(90deg)' : 'none';
  }
  setOrientation(orientation);

  return { root, screen, setOrientation };
}
