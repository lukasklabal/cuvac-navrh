/* Společný skript podstránek: menu, vstup úvodu, lišta oddílů, filtry. */
(function () {
  var root = document.documentElement;

  /* menu na mobilu */
  var btn = document.querySelector('.menu-btn'), nav = document.getElementById('nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var o = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', o); btn.textContent = o ? 'Zavřít' : 'Menu';
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) { nav.classList.remove('open'); btn.setAttribute('aria-expanded', false); btn.textContent = 'Menu'; }
    });
  }

  /* vstup úvodu: slova nadpisu vyjedou po řádcích, pak zbytek */
  var hero = document.querySelector('[data-enter]');
  if (hero && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var h1 = hero.querySelector('h1');
    root.classList.add('enter-wait');
    h1.innerHTML = h1.innerHTML.split(/\s+|&nbsp;/).filter(Boolean).map(function (w) { return '<span class="w"><span>' + w + '</span></span>'; }).join(' ');
    var done = false;
    var go = function () {
      if (done) return; done = true;
      var tops = [], words = h1.querySelectorAll('.w');
      words.forEach(function (w) { var t = Math.round(w.offsetTop), i = tops.indexOf(t); if (i < 0) { tops.push(t); i = tops.length - 1; } w.firstChild.style.setProperty('--d', Math.min(i * 80, 240) + 'ms'); });
      var base = Math.min((tops.length - 1) * 80, 240) + 350;
      hero.querySelectorAll('[data-enter-after]').forEach(function (el, i) { el.style.setProperty('--d', (base + i * 60) + 'ms'); });
      requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add('enter-run'); }); });
      setTimeout(function () { root.classList.remove('enter-wait'); }, 1700);
    };
    Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise(function (r) { setTimeout(r, 500); })]).then(go);
  }

  /* lišta oddílů: zvýrazní oddíl, který je právě na obrazovce */
  var links = [].slice.call(document.querySelectorAll('.subnav a[href^="#"]'));
  if (links.length && 'IntersectionObserver' in window) {
    var map = {};
    links.forEach(function (a) { var s = document.querySelector(a.getAttribute('href')); if (s) map[s.id] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.removeAttribute('aria-current'); });
        var a = map[e.target.id]; if (!a) return;
        a.setAttribute('aria-current', 'true');
        var ul = a.closest('ul'); if (ul) ul.scrollTo({ left: a.offsetLeft - 24, behavior: 'smooth' });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) { io.observe(document.getElementById(id)); });
  }

  /* filtry: <div class="chips" data-filter="ID"> + položky [data-type] uvnitř #ID */
  document.querySelectorAll('.chips[data-filter]').forEach(function (group) {
    var box = document.getElementById(group.dataset.filter); if (!box) return;
    var items = [].slice.call(box.querySelectorAll('[data-type]'));
    var empty = box.querySelector('.empty-state');
    group.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () {
        var f = b.dataset.f, shown = 0;
        group.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        items.forEach(function (it) { var ok = f === 'vse' || it.dataset.type === f; it.hidden = !ok; if (ok) shown++; });
        if (empty) empty.hidden = shown > 0;
      });
    });
  });
})();
