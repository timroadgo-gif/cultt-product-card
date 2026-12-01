// «Вы недавно смотрели» — iPhone Duo product card only (html[data-device="duo"]). Cards = the catalogue's product
// snippet (UI Kit package «Сниппет товара», copy in product-snippet/): its documented non-React markup and classes,
// state/price text from its model.js, heart path from its component — no new card design. Grid «grid» layout: 3:4
// photo, condition, brand + model, price, favourite counter (toggles locally; the catalogue persists it, here there is
// no account). Cards have no destination in this prototype, so they are not links (same as «Похожие товары»).
// Landscape: the section is a full-width white sheet after the two panes; it slides up over the fixed photo column
// (the phone's own overlap pattern), the pinned purchase bar steps aside while the shelf is under it and comes back
// on the way up. Cards rise in once when the shelf first appears. All driven by native scrolling — no snapping.
import { describeSnippet } from './product-snippet/src/model.js?v=7a9bda06694e';
import { RECENT_PRODUCTS } from './recent-products.data.js?v=7a9bda06694e';

const HEART_PATH = 'M13.1076 4.16667C11.755 4.16667 10.587 4.69028 10 5.90278C9.41301 4.69028 8.245 4.16667 6.89235 4.16667C4.95338 4.16667 3.38235 5.87292 3.38235 7.97292C3.38235 10.0729 4.58478 11.9979 6.1386 13.5792C7.69243 15.1604 10 16.6667 10 16.6667C10 16.6667 12.2328 15.1854 13.8614 13.5792C15.5985 11.8667 16.6176 10.0792 16.6176 7.97292C16.6176 5.86667 15.0466 4.16667 13.1076 4.16667Z';
const SVG_NS = 'http://www.w3.org/2000/svg';
const el = (tag, className, text) => { const n = document.createElement(tag); if (className) n.className = className; if (text != null) n.textContent = text; return n; };

function heart() {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('width', '20'); svg.setAttribute('height', '20'); svg.setAttribute('viewBox', '0 0 20 20'); svg.setAttribute('fill', 'none'); svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', HEART_PATH); path.setAttribute('stroke-linecap', 'round'); path.setAttribute('stroke-linejoin', 'round');
  svg.append(path);
  return svg;
}

function snippet(product) {
  const model = describeSnippet(product);
  const card = el('article', 'collection-product');
  Object.assign(card.dataset, { layout: 'grid', state: model.state, recentId: product.id });
  card.setAttribute('aria-label', model.ariaLabel);
  const media = el('div', 'collection-product-media');
  const track = el('div', 'collection-product-track');
  const slide = el('div', 'collection-product-slide');
  const img = Object.assign(new Image(960, 1280), { className: 'collection-product-image', src: product.image, alt: '', loading: 'lazy', decoding: 'async', draggable: false });
  slide.append(img); track.append(slide); media.append(track);
  let active = false;
  const fav = el('button', 'collection-favorite collection-favorite-button');
  fav.type = 'button';
  const count = el('span', '', String(product.favorites ?? 0));
  const sync = () => {
    fav.classList.toggle('is-active', active);
    fav.setAttribute('aria-pressed', String(active));
    fav.setAttribute('aria-label', `${active ? 'Убрать' : 'Добавить'} ${product.brand} ${product.name} ${active ? 'из избранного' : 'в избранное'}`);
    count.textContent = String((product.favorites ?? 0) + (active ? 1 : 0));
  };
  fav.append(heart(), count);
  fav.addEventListener('click', (event) => { event.stopPropagation(); active = !active; sync(); });
  sync();
  media.append(fav);
  const details = el('div', 'collection-product-details');
  if (product.condition) details.append(el('p', 'collection-product-condition', product.condition));
  const name = el('p', 'collection-product-name');
  name.append(el('span', 'collection-product-brand', product.brand), ` ${product.name}`);
  details.append(name, el('p', 'collection-price', model.price));
  card.append(media, details);
  return card;
}

export function initRecentShelf() {
  const root = document.documentElement;
  const section = document.getElementById('recentShelf');
  if (!section || root.dataset.device !== 'duo') return;
  const grid = section.querySelector('.recent__grid');
  grid.replaceChildren(...RECENT_PRODUCTS.map(snippet));
  section.hidden = false;

  // Rise in once, the first time the shelf comes into view (reduced motion: opacity only, styles.css).
  new IntersectionObserver((entries, io) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    section.classList.add('is-revealed');
    io.disconnect();
  }, { threshold: 0.12 }).observe(section);

  // Landscape: the purchase bar (and the support button) stay in the information pane; once the full-width shelf
  // reaches the bar they step aside, and return when scrolling back up into the product information.
  const bar = document.querySelector('.bottom-bar');
  let frame = 0;
  const update = () => {
    frame = 0;
    const reached = root.dataset.duoOrientation === 'landscape' && section.getBoundingClientRect().top < window.innerHeight - bar.offsetHeight;
    root.classList.toggle('is-recent-reached', reached);
  };
  const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  update();
}
