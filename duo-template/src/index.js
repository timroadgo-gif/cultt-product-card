// Оболочка-симулятор iPhone Duo (страница с устройством). Внутри приложения подключайте ./client.js.
export { DUO_SPEC, ORIENTATIONS, outerSize } from './spec.js?v=b7ff00738e8b';
export { createDuoFrame } from './frame.js?v=b7ff00738e8b';
export { createStatusBar } from './status-bar.js?v=b7ff00738e8b';
export { animateRotation, createOrientationSwitch, ROTATE_MS } from './orientation.js?v=b7ff00738e8b';
export { createDuoDevice, mountDuoStage } from './device.js?v=b7ff00738e8b';
