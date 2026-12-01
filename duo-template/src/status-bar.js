// Слой 2 — системная строка состояния (рисуется поверх приложения, касаний не перехватывает).
// Раскладка по ориентации — из spec.status: портрет в строку, альбомная столбиком в правом верхнем углу.
import { DUO_SPEC } from './spec.js?v=533f7c4f380a';

const SVG = 'http://www.w3.org/2000/svg';

// Точки сигнала продолжают окружность кольца в его нижнем разрыве (как на скриншоте Xcode), равномерно.
function dotAngles(spec) {
  const { dots, dotSpread } = spec.status.ring;
  return Array.from({ length: dots }, (_, i) => ((90 + (i - (dots - 1) / 2) * (dotSpread / (dots - 1))) * Math.PI) / 180);
}

function ringIcon(spec) {
  const { diameter: d, stroke, gapDegrees } = spec.status.ring;
  const r = (d - stroke) / 2;
  const c = d / 2;
  const a1 = ((90 + gapDegrees / 2) * Math.PI) / 180; // начало дуги — слева от разрыва внизу
  const a2 = ((90 - gapDegrees / 2) * Math.PI) / 180;
  const p = (a) => `${(c + r * Math.cos(a)).toFixed(2)} ${(c + r * Math.sin(a)).toFixed(2)}`;
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', `0 0 ${d} ${d}`);
  svg.setAttribute('width', d);
  svg.setAttribute('height', d);
  svg.classList.add('duo-status__ring');
  svg.innerHTML = `
    <path d="M ${p(a1)} A ${r} ${r} 0 1 1 ${p(a2)}" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round"/>
    <g transform="translate(${c} ${c + 0.6}) scale(1.28) translate(-7.5 -6.2)" fill="currentColor">
      <path d="M7.5 2.1c2.5 0 4.8 1 6.5 2.6l1-1A10.6 10.6 0 0 0 7.5.6 10.6 10.6 0 0 0 0 3.7l1 1a9.1 9.1 0 0 1 6.5-2.6Z"/>
      <path d="M7.5 5.5c1.6 0 3 .6 4.1 1.6l1-1a7.4 7.4 0 0 0-10.2 0l1 1c1.1-1 2.5-1.6 4.1-1.6Z"/>
      <path d="M7.5 8.8c.8 0 1.5.3 2 .8L7.5 11.7l-2-2.1c.5-.5 1.2-.8 2-.8Z"/>
    </g>
    <g class="duo-status__signal" fill="currentColor">
      ${dotAngles(spec).map((t) => `<circle cx="${(c + r * Math.cos(t)).toFixed(2)}" cy="${(c + r * Math.sin(t)).toFixed(2)}" r="1.1"/>`).join('')}
    </g>`;
  return svg;
}

const two = (n) => String(n).padStart(2, '0');

export function createStatusBar({ orientation = 'portrait', spec = DUO_SPEC, time } = {}) {
  const root = document.createElement('div');
  root.className = 'duo-status';
  root.setAttribute('aria-hidden', 'true');
  root.dataset.tone = 'dark';
  const timeEl = document.createElement('span');
  timeEl.className = 'duo-status__time';
  root.style.setProperty('--duo-status-time-size', `${spec.status.timeSize}px`);
  root.style.setProperty('--duo-status-gap', `${spec.status.gap}px`);
  root.append(timeEl, ringIcon(spec));

  // Время — текущее (как в симуляторе) или фиксированное (time: '9:41' для скриншотов).
  const tick = () => { const now = new Date(); timeEl.textContent = time ?? `${now.getHours()}:${two(now.getMinutes())}`; };
  tick();
  const timer = time ? 0 : setInterval(tick, 15000);

  function setOrientation(next) {
    const s = spec.status[next];
    root.dataset.layout = s.layout;
    root.style.setProperty('--duo-status-ring-top', `${s.ringTop}px`);
    root.style.setProperty('--duo-status-ring-right', `${s.ringRight}px`);
    root.style.setProperty('--duo-status-time-center', `${s.timeCenterY ?? 0}px`);
  }
  setOrientation(orientation);

  return {
    root,
    setOrientation,
    setTone: (tone) => { root.dataset.tone = tone === 'light' ? 'light' : 'dark'; },
    destroy: () => clearInterval(timer),
  };
}
