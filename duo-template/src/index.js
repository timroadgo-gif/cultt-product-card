// Оболочка-симулятор iPhone Duo (страница с устройством). Внутри приложения подключайте ./client.js.
export { DUO_SPEC, ORIENTATIONS, outerSize } from './spec.js?v=5f226d15d85c';
export { createDuoFrame } from './frame.js?v=5f226d15d85c';
export { createStatusBar } from './status-bar.js?v=5f226d15d85c';
export { animateRotation, createOrientationSwitch, ROTATE_MS } from './orientation.js?v=5f226d15d85c';
export { createDuoDevice, mountDuoStage } from './device.js?v=5f226d15d85c';
