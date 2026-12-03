// «Карточка товара — iPhone Duo»: this page running inside the iPhone Duo frame (duo.html loads it with ?device=duo).
// Frame, status bar, orientation, safe areas — the reusable template `duo-template` (symlink → Desktop/Проект/
// iphone-duo-template, README there; the template itself is not modified). Here only what belongs to the product card:
//   • html[data-device="duo"] (set before paint by the inline script in index.html) + html[data-duo-orientation] →
//     the portrait / landscape layouts in styles.css («iPhone Duo» section);
//   • rotation keeps the reading position: the share of the page already scrolled is restored after the re-layout
//     (the iframe is resized, never reloaded, so photo, product state, popups and inputs are kept as they are).
import { setupDuoScreen } from './duo-template/src/client.js?v=569dd0db607c';

export const isDuo = () => document.documentElement.dataset.device === 'duo';

export function setupDuoClient() {
  if (!isDuo()) return;
  const sheet = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: new URL('./duo-template/src/duo-screen.css', import.meta.url).href });
  document.head.append(sheet);
  let share = null;
  const scrollable = () => Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  setupDuoScreen({
    onPrepareRotate: () => { share = window.scrollY / scrollable(); },
    onRotated: () => {
      if (share === null) return;
      window.scrollTo({ top: Math.round(share * scrollable()), behavior: 'instant' });
      share = null;
    },
  });
}
