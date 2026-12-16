/* cultt-nav — общая конвенция навигации «Пространство дизайна» ↔ прототипы THE CULTT.
   Канон: cultt-design-hub/shared/cultt-nav.js. В прототипах — ТОЧНАЯ копия, встроенная классическим <script> в <head>
   (до любых модулей): npm test хаба сверяет копии. Не рантайм и не роутер — ~2 КБ поверх History API.

   Подключение: <script src=".../cultt-nav.js"> первым в <head> + cultt-nav.css; страница, которая рисует экран
   скриптом, добавляет <meta name="cultt-nav-ready" content="<CSS-селектор готового экрана>"> и по возможности
   blocking="render" на свой модульный скрипт в <head> (Chrome: первый кадр ждёт готовый экран).
   При загрузке:  • если документ открыт из хаба (та же вкладка), первая запись истории получает флаг culttHubEntry;
                  • межстраничный View Transition получает направление: тип cultt-forward или cultt-back (CSS — cultt-nav.css).
   API (window.culttNav):
     backToHub()     — «Назад» с корневого экрана прототипа: шаг назад, если хаб прямо позади (bfcache: прокрутка
                       и состояние хаба целы); иначе переход к записи хаба (Navigation API); иначе — адрес хаба.
     withHubMark(s)  — state для replaceState на текущей записи с сохранением флага.
     isHubEntry()    — текущая запись открыта из хаба.
     hubUrl()        — адрес хаба (/cultt-design-hub/ того же origin). */
(function () {
  if (window.culttNav) return;
  var HUB_PATH = '/cultt-design-hub/';
  var MARK = 'culttHubEntry';
  var DIR_KEY = 'cultt-nav:direction';
  function hubUrl() { return new URL(HUB_PATH, location.origin).href; }
  function isHub(url) { try { var u = new URL(url); return u.origin === location.origin && u.pathname.indexOf(HUB_PATH) === 0; } catch (e) { return false; } }
  function asObject(s) { return s && typeof s === 'object' ? s : {}; }
  function isHubEntry() { return !!(history.state && history.state[MARK]); }
  function withHubMark(state) {
    if (arguments.length === 0) state = history.state;
    if (!isHubEntry()) return state;
    var next = Object.assign({}, asObject(state)); next[MARK] = true; return next;
  }
  function hint(dir) { try { sessionStorage.setItem(DIR_KEY, dir); } catch (e) {} }
  function backToHub() {
    hint('back');
    if (isHubEntry()) { history.back(); return; }
    var nav = window.navigation;
    if (nav && nav.entries && nav.currentEntry) {
      var before = nav.entries().slice(0, nav.currentEntry.index);
      for (var i = before.length - 1; i >= 0; i--) if (isHub(before[i].url)) { nav.traverseTo(before[i].key); return; }
    }
    location.assign(hubUrl());
  }

  // Флаг входа из хаба: только для нового документа (reload / back_forward сохраняют свой history.state).
  var entry = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
  if ((!entry || entry.type === 'navigate') && isHub(document.referrer) && !isHub(location.href)) {
    var marked = Object.assign({}, asObject(history.state)); marked[MARK] = true;
    history.replaceState(marked, '');
  }

  // Без Navigation API (Safari < 26.2): возврат из bfcache = «назад» (pageshow приходит раньше pagereveal).
  var restored = false;
  addEventListener('pageshow', function (event) { restored = event.persisted; });

  // Направление перехода. Назад = явный backToHub() или обход истории к более ранней записи; иначе вперёд.
  addEventListener('pagereveal', function (event) {
    var hinted = null;
    try { hinted = sessionStorage.getItem(DIR_KEY); sessionStorage.removeItem(DIR_KEY); } catch (e) {}
    var transition = event.viewTransition;
    if (!transition || !transition.types) return;
    // Страница, которая рисует экран скриптом, называет признак готовности: <meta name="cultt-nav-ready" content="CSS">.
    // Не готова к первому кадру (браузер без blocking="render") — переход пропускаем: лучше без анимации, чем въезд
    // пустого экрана; старую страницу браузер держит до первой отрисовки новой.
    var ready = document.querySelector('meta[name="cultt-nav-ready"]');
    if (ready && ready.content && !document.querySelector(ready.content)) { transition.skipTransition(); return; }
    var activation = window.navigation && window.navigation.activation;
    var back;
    if (hinted === 'back') back = true;
    else if (activation && activation.navigationType === 'traverse' && activation.from && activation.entry) back = activation.entry.index < activation.from.index;
    else if (activation) back = false;
    else { var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0]; back = restored || !!(nav && nav.type === 'back_forward'); }
    transition.types.add(back ? 'cultt-back' : 'cultt-forward');
  });

  window.culttNav = { backToHub: backToHub, withHubMark: withHubMark, isHubEntry: isHubEntry, hubUrl: hubUrl };
})();
