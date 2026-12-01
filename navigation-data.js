// Scenario + product-state registry (data only, no DOM): shared by navigation.js and the iPhone Duo simulator (duo.html).
// Scenario registry: add a row here to list another scenario. `screen` is the screen it opens (only the PDP for now).
// `state` is the product state the shared PDP renders (PRODUCT_STATES below → html[data-availability] + html[data-price];
// see app.js renderAvailability() and the «Product state» rules in styles.css).
// `sections` lists optional PDP sections the scenario adds (html[data-sections], styles.css): 'similar' = similar products, 'support' = contact-support button + popup, 'cost-per-wear' = cost-per-wear row + calculator.
export const PRODUCT_STATES = {
  available: { availability: 'available', price: 'current' }, // price + Split, «В корзину» + wishlist
  sold: { availability: 'sold', price: 'at-sale' }, // price + «Цена на момент продажи», «Заказать», no wishlist/Split
  soldOverThreeMonths: { availability: 'sold', price: 'hidden' }, // as sold, but no price at all: «Нет в наличии»
};
export const SCENARIOS = [
  { id: 'product', title: 'Карточка товара', route: '#/product', screen: 'product', state: 'available', documentTitle: 'Loewe Puzzle — THE CULTT' },
  { id: 'product-sold', title: 'Карточка товара — продан', route: '#/product/sold', screen: 'product', state: 'sold', documentTitle: 'Loewe Puzzle, продан — THE CULTT' },
  { id: 'product-similar', title: 'Карточка товара — похожие товары', route: '#/product/similar', screen: 'product', state: 'available', sections: ['similar'], documentTitle: 'Loewe Puzzle — THE CULTT' },
  { id: 'product-sold-3m', title: 'Продан более 3 месяцев назад', route: '#/product/sold-3m', screen: 'product', state: 'soldOverThreeMonths', documentTitle: 'Loewe Puzzle, нет в наличии — THE CULTT' },
  // Standard available card + floating contact-support button and popup (support.js) + cost per wear (cost-per-wear.js);
  // no similar products.
  { id: 'product-support', title: 'Связаться с поддержкой', route: '#/product/support', screen: 'product', state: 'available', sections: ['support', 'cost-per-wear'], documentTitle: 'Loewe Puzzle — THE CULTT' },
  // Experiment: standard available card, but the city line + delivery options live in a collapsed «Доставка» accordion above
  // «Состояние» instead of the open delivery block and «Все способы доставки» (index.html .delivery-accordion).
  { id: 'product-delivery-accordion', title: 'Доставка — аккордеон', route: '#/product/delivery', screen: 'product', state: 'available', sections: ['delivery-accordion'], documentTitle: 'Loewe Puzzle — THE CULTT' },
];
