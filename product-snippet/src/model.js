// Логика сниппета без интерфейса: какое состояние показать и какие строки цены. Не зависит от React, DOM и
// данных каталога — это правила из SPEC.md в виде кода (на iOS повторяются один в один).
//
// Входные данные — SnippetProduct:
//   brand: string, name: string, condition?: string
//   price: number            — текущая цена в рублях (целое)
//   originalPrice?: number   — цена до скидки; скидка показывается, только если originalPrice > price
//   availability: 'available' | 'sold_with_price' | 'sold_price_hidden'
//   installment?: number     — платёж Яндекс Сплит (если есть)
//   favorites?: number       — сколько раз добавлен в избранное

export const SNIPPET_STATES = Object.freeze({ REGULAR: 'regular', DISCOUNT: 'discount', SOLD: 'sold' });
export const SOLD_VARIANTS = Object.freeze({ WITH_PRICE: 'with-price', PRICE_HIDDEN: 'price-hidden' });

// Тексты состояний (утверждённые подписи каталога и карточки товара THE CULTT).
export const SNIPPET_COPY = Object.freeze({
  soldHistoricalNote: 'Цена на момент продажи',
  soldUnavailable: 'Нет в наличии',
  srDiscountCurrent: 'Цена со скидкой',
  srDiscountOriginal: 'Старая цена',
});

const PRICE_FORMAT = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 });
/** «292 000 ₽» — группы разрядов неразрывным пробелом (ru-RU), пробел и знак рубля после суммы. */
export const formatPrice = (amount) => `${PRICE_FORMAT.format(amount)} ₽`;

/** Состояние сниппета. Продажа сильнее скидки: проданный товар никогда не показывает скидку. */
export function snippetState(product) {
  if (product.availability === 'sold_with_price' || product.availability === 'sold_price_hidden') return SNIPPET_STATES.SOLD;
  if (hasDiscount(product)) return SNIPPET_STATES.DISCOUNT;
  return SNIPPET_STATES.REGULAR;
}

export function hasDiscount(product) {
  return Number.isFinite(product.originalPrice) && Number.isFinite(product.price) && product.originalPrice > product.price;
}

/**
 * Всё, что нужно для отрисовки подписи и доступного имени, на любой платформе.
 * @returns {{ state: string, soldVariant: string|null, price: string|null, originalPrice: string|null,
 *             note: string|null, status: string|null, showSoldMark: boolean, showSplit: boolean, ariaLabel: string }}
 */
export function describeSnippet(product) {
  const state = snippetState(product);
  const title = `${product.brand} ${product.name}`;
  if (state === SNIPPET_STATES.SOLD) {
    const hidden = product.availability === 'sold_price_hidden';
    return {
      state,
      soldVariant: hidden ? SOLD_VARIANTS.PRICE_HIDDEN : SOLD_VARIANTS.WITH_PRICE,
      price: hidden ? null : formatPrice(product.price),
      originalPrice: null,
      note: hidden ? null : SNIPPET_COPY.soldHistoricalNote,
      status: hidden ? SNIPPET_COPY.soldUnavailable : null,
      showSoldMark: true,
      showSplit: false,
      ariaLabel: hidden ? `${title}, нет в наличии` : `${title}, продан, цена на момент продажи ${formatPrice(product.price)}`,
    };
  }
  const discount = state === SNIPPET_STATES.DISCOUNT;
  return {
    state,
    soldVariant: null,
    price: formatPrice(product.price),
    originalPrice: discount ? formatPrice(product.originalPrice) : null,
    note: null,
    status: null,
    showSoldMark: false,
    showSplit: Boolean(product.installment),
    ariaLabel: discount
      ? `${title}, цена со скидкой ${formatPrice(product.price)}, старая цена ${formatPrice(product.originalPrice)}`
      : `${title}, ${formatPrice(product.price)}`,
  };
}
