// Оболочка-симулятор iPhone Duo (страница с устройством). Внутри приложения подключайте ./client.js.
export { DUO_SPEC, ORIENTATIONS, outerSize } from './spec.js?v=d16fb4fcc835';
export { createDuoFrame } from './frame.js?v=d16fb4fcc835';
export { createStatusBar } from './status-bar.js?v=d16fb4fcc835';
export { animateRotation, createOrientationSwitch, ROTATE_MS } from './orientation.js?v=d16fb4fcc835';
export { createDuoDevice, mountDuoStage } from './device.js?v=d16fb4fcc835';
