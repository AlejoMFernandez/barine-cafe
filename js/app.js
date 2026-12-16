(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const d = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const kit = () => window.kit;

  /* ---------- entradas: el esmalte se escurre ---------- */
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); }
  }), { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
  let observando = false;
  const observar = () => {
    if (observando) return; observando = true;
    const grupos = new Map();
    $$('.esm, .rv').forEach((el) => {
      const p = el.closest('section, header, footer') || document.body;
      const n = grupos.get(p) || 0; grupos.set(p, n + 1);
      el.style.setProperty('--d', Math.min(n, 5) * 70 + 'ms'); io.observe(el);
    });
  };

  /* ---------- intro: la gota cae, se abre el sello y viaja a la barra ---------- */
  const tope = $('.tope');
  let introHecha = false;
  function terminarIntro() {
    if (introHecha) return; introHecha = true;
    const intro = $('.intro');
    if (!d.classList.contains('con-intro') || !intro) { tope.classList.add('listo'); observar(); return; }
    const origen = $('.intro__sello', intro), destino = $('.tope__sello svg');
    const a = origen.getBoundingClientRect(), b = destino.getBoundingClientRect();
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2), k = b.width / a.width;
    intro.classList.add('sale');
    origen.animate([{ transform: 'none' }, { transform: `translate(${dx}px,${dy}px) scale(${k})` }], { duration: 560, easing: 'cubic-bezier(.6,0,.25,1)', fill: 'forwards' });
    setTimeout(observar, 100);
    setTimeout(() => { tope.classList.add('listo'); intro.classList.add('fin'); d.classList.remove('con-intro'); }, 570);
  }
  const fuentes = document.fonts ? document.fonts.ready : Promise.resolve();
  const foto = new Promise((r) => { const i = $('.casa__foto img'); if (!i || i.complete) r(); else { i.addEventListener('load', r, { once: true }); i.addEventListener('error', r, { once: true }); } });
  Promise.race([Promise.all([fuentes, foto, new Promise((r) => setTimeout(r, 1180))]), new Promise((r) => setTimeout(r, 2200))]).then(terminarIntro);

  /* ---------- la píldora del panel no tapa el hero ni el WOW en el celu ---------- */
  const zonas = new Set();
  const ioPill = new IntersectionObserver((es) => {
    es.forEach((e) => e.isIntersecting ? zonas.add(e.target) : zonas.delete(e.target));
    document.body.classList.toggle('ocultar-pill', innerWidth < 768 && zonas.size > 0);
  }, { threshold: 0.25 });
  ['#inicio', '.mesa'].forEach((s) => { const el = $(s); el && ioPill.observe(el); });
  const ioHojas = new IntersectionObserver((es) => es.forEach((e) => document.body.classList.toggle('ocultar-solo-pill', innerWidth < 768 && e.isIntersecting)), { threshold: 0.1 });
  const hojasEl = $('.hojas'); hojasEl && ioHojas.observe(hojasEl);
  // en el pie (crédito) se esconde siempre; después del hero queda chica (solo el punto)
  const ioPie = new IntersectionObserver((es) => es.forEach((e) => document.body.classList.toggle('ocultar-pill-siempre', e.isIntersecting)), { threshold: 0 });
  const pie = $('.pie'); pie && ioPie.observe(pie);
  const achicarPill = () => { const p = $('.kit-demo-pill'); if (p) p.classList.toggle('mini', scrollY > innerHeight * 0.6); };
  addEventListener('scroll', () => requestAnimationFrame(achicarPill), { passive: true });

  /* ---------- barra ---------- */
  const pintarTope = () => tope.classList.toggle('solida', scrollY > 40);
  addEventListener('scroll', () => requestAnimationFrame(pintarTope), { passive: true }); pintarTope();

  /* ---------- menú ---------- */
  const menu = $('#menu'), abrirBtn = $('[data-menu-abrir]');
  let yMenu = 0;
  const bloquear = (on) => {
    if (on) { yMenu = scrollY; document.body.style.position = 'fixed'; document.body.style.top = -yMenu + 'px'; document.body.style.left = '0'; document.body.style.right = '0'; }
    else { document.body.style.position = ''; document.body.style.top = ''; document.body.style.left = ''; document.body.style.right = ''; scrollTo({ top: yMenu, behavior: 'instant' }); }
  };
  function abrirMenu() {
    document.documentElement.classList.add('menu-on'); menu.hidden = false; menu.classList.remove('cierra'); abrirBtn.setAttribute('aria-expanded', 'true');
    $$('.menu__links a', menu).forEach((a, i) => a.style.setProperty('--i', i));
    bloquear(true); setTimeout(() => $('[data-menu-cerrar]', menu).focus(), 60);
  }
  function cerrarMenu(destino) {
    if (menu.hidden) return;
    abrirBtn.setAttribute('aria-expanded', 'false');
    const fin = () => { menu.hidden = true; document.documentElement.classList.remove('menu-on'); bloquear(false); if (destino) { const t = $(destino); t && t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); } else abrirBtn.focus(); };
    if (reduce) return fin();
    menu.classList.add('cierra'); setTimeout(fin, 430);
  }
  abrirBtn.addEventListener('click', abrirMenu);
  $('[data-menu-cerrar]', menu).addEventListener('click', () => cerrarMenu());
  $$('.menu__links a', menu).forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); cerrarMenu(a.getAttribute('href')); }));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') { cerrarMenu(); cerrarVisor(); } });

  /* ---------- horario en vivo (hora de Buenos Aires) ---------- */
  const dias = ['dom', 'lun', 'mar', 'mie', 'jue', 'vie', 'sab'];
  const nombreDia = { lun: 'el lunes', mar: 'el martes', mie: 'el miércoles', jue: 'el jueves', vie: 'el viernes', sab: 'el sábado', dom: 'el domingo' };
  const ahoraBA = () => {
    const p = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Argentina/Buenos_Aires', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
    const g = (t) => p.find((x) => x.type === t)?.value;
    const wd = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[g('weekday')];
    return { dia: wd, min: (+g('hour') % 24) * 60 + +g('minute') };
  };
  const aMin = (s) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
  function textoEstado(h, corto) {
    const { dia, min } = ahoraBA(); const hoy = h[dias[dia]];
    if (hoy) {
      const [a, b] = hoy.split('-');
      if (min >= aMin(a) && min < aMin(b)) return [true, corto ? `Abierto · hasta las ${b} hs` : `Abierto ahora · hasta las ${b} hs`];
      if (min < aMin(a)) return [false, `Abre hoy a las ${a} hs`];
    }
    for (let i = 1; i <= 7; i++) { const dd = dias[(dia + i) % 7]; if (h[dd]) return [false, `Cerrado · abre ${i === 1 ? 'mañana' : nombreDia[dd]} a las ${h[dd].split('-')[0]} hs`]; }
    return [false, 'Cerrado'];
  }
  function pintarEstados() {
    $$('[data-horarios]').forEach((c) => {
      const h = JSON.parse(c.dataset.horarios); const [ab, txt] = textoEstado(h, c.classList.contains('casa'));
      $$('[data-estado]', c).forEach((el) => { el.classList.toggle('abierto', ab); const s = $('span', el); if (s) s.textContent = txt; });
      const hoy = dias[ahoraBA().dia];
      $$('tr[data-dia]', c).forEach((tr) => tr.classList.toggle('hoy', tr.dataset.dia === hoy));
    });
  }
  pintarEstados(); setInterval(pintarEstados, 60000);

  /* ---------- casas: elegir sede en el mapa ---------- */
  let mapaApi = null, sedePendiente = null;
  document.addEventListener('kit:mapa', (e) => { mapaApi = e.detail?.api || e.detail || $('[data-kit-mapa]').__kitMapa; if (sedePendiente) irASede(sedePendiente); });
  function irASede(id) {
    const card = $(`[data-sede-card="${id}"]`); if (!card) return;
    $$('.sede').forEach((s) => s.classList.toggle('is-on', s === card));
    const api = mapaApi || $('[data-kit-mapa]')?.__kitMapa;
    if (api?.irA) { api.irA({ lat: +card.dataset.lat, lng: +card.dataset.lng, nombre: card.dataset.nombre, direccion: card.dataset.direccion }); sedePendiente = null; }
    else sedePendiente = id;
  }
  $$('[data-sede-ver]').forEach((b) => b.addEventListener('click', () => { irASede(b.dataset.sedeVer); if (innerWidth < 900) $('.llegar__mapa').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); }));
  $$('.casa[data-sede]').forEach((a) => a.addEventListener('click', () => irASede(a.dataset.sede)));

  /* ---------- carta: hojas (celu, una por vez) y pliegos (desktop, de a dos) ---------- */
  const tabs = $$('[data-hoja]'), ptabs = $$('[data-pliego]'), hojas = $$('.hoja'); let hojaN = 0, pliegoN = 0;
  function verHoja(n, enfocar) {
    hojaN = (n + hojas.length) % hojas.length;
    tabs.forEach((t, i) => { t.classList.toggle('is-on', i === hojaN); t.setAttribute('aria-selected', i === hojaN); });
    hojas.forEach((h, i) => h.classList.toggle('is-on', i === hojaN));
    $('[data-hoja-cuenta]').textContent = `${hojaN + 1} / ${hojas.length}`;
    const tb = tabs[hojaN], bar = tb.parentElement; bar.scrollTo({ left: tb.offsetLeft - bar.clientWidth / 2 + tb.offsetWidth / 2, behavior: 'smooth' });
    if (enfocar) { const top = $('.hojas-tabs--celu').getBoundingClientRect().top; if (top < 0) $('.hojas-tabs--celu').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function verPliego(n) {
    pliegoN = n;
    ptabs.forEach((t, i) => { t.classList.toggle('is-on', i === n); t.setAttribute('aria-selected', i === n); });
    hojas.forEach((h) => h.classList.toggle('en-pliego', +h.dataset.pliegoDe === n));
  }
  tabs.forEach((t, i) => t.addEventListener('click', () => verHoja(i)));
  ptabs.forEach((t, i) => t.addEventListener('click', () => verPliego(i)));
  $$('[data-hoja-paso]').forEach((b) => b.addEventListener('click', () => verHoja(hojaN + +b.dataset.hojaPaso, true)));
  verPliego(0);
  // títulos de sección dentro de cada hoja (la carta la arma el kit, el dueño la edita en /admin)
  document.addEventListener('kit:carta', (e) => {
    const el = e.detail.el; const cats = e.detail.categorias || [];
    $$('.kit-carta__panel', el).forEach((p) => {
      if ($('.cat-t', p)) return;
      const id = $('.kit-item', p)?.dataset.cat; const c = cats.find((x) => x.id === id);
      if (c) p.insertAdjacentHTML('afterbegin', `<p class="cat-t">${c.nombre.replace(/[<>&]/g, '')}</p>`);
    });
  });

  /* ---------- arrastrar con el mouse las filas deslizables ---------- */
  function arrastrable(el) {
    let x0 = 0, s0 = 0, on = false, movio = false;
    el.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0 || getComputedStyle(el).overflowX === 'visible') return;
      on = true; movio = false; x0 = e.clientX; s0 = el.scrollLeft;
    });
    addEventListener('pointermove', (e) => {
      if (!on) return; const dx = e.clientX - x0;
      if (!movio && Math.abs(dx) > 6) { movio = true; el.classList.add('arrastra'); }
      if (movio) { el.scrollLeft = s0 - dx; e.preventDefault(); }
    });
    addEventListener('pointerup', () => {
      if (!on) return; on = false;
      if (movio) { el.classList.remove('arrastra'); const bloq = (ev) => { ev.stopPropagation(); ev.preventDefault(); }; el.addEventListener('click', bloq, { capture: true, once: true }); setTimeout(() => el.removeEventListener('click', bloq, true), 50); }
    });
    el.addEventListener('dragstart', (e) => e.preventDefault());
  }
  $$('.galeria, .resenas__fila').forEach(arrastrable);

  /* ---------- visor de fotos ---------- */
  const visor = $('[data-visor]'), vImg = $('[data-visor-img]'), vFig = $('.visor__fig'); let lista = [], vi = 0, yVisor = 0;
  function verFoto(i) {
    vi = (i + lista.length) % lista.length; vFig.classList.remove('zoom');
    const b = lista[vi]; vImg.src = b.dataset.visorSrc; vImg.alt = $('img', b).alt;
    $('[data-visor-cuenta]').textContent = `${vi + 1} / ${lista.length}`;
  }
  $$('[data-visor-src]').forEach((b) => b.addEventListener('click', () => {
    lista = $$('[data-visor-src]', b.closest('[data-galeria]')); verFoto(lista.indexOf(b));
    visor.hidden = false; yVisor = scrollY; document.body.style.overflow = 'hidden'; $('[data-visor-cerrar]').focus();
  }));
  function cerrarVisor() { if (visor.hidden) return; visor.hidden = true; document.body.style.overflow = ''; }
  $('[data-visor-cerrar]').addEventListener('click', cerrarVisor);
  $$('[data-visor-paso]').forEach((b) => b.addEventListener('click', () => verFoto(vi + +b.dataset.visorPaso)));
  visor.addEventListener('click', (e) => { if (e.target === visor || e.target === vFig) cerrarVisor(); });
  vImg.addEventListener('click', (e) => { const r = vImg.getBoundingClientRect(); vImg.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`; vFig.classList.toggle('zoom'); });
  addEventListener('keydown', (e) => { if (visor.hidden) return; if (e.key === 'ArrowRight') verFoto(vi + 1); if (e.key === 'ArrowLeft') verFoto(vi - 1); });
  let tx = null;
  visor.addEventListener('touchstart', (e) => { tx = e.touches[0].clientX; }, { passive: true });
  visor.addEventListener('touchend', (e) => { if (tx == null) return; const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) verFoto(vi + (dx < 0 ? 1 : -1)); tx = null; });

  /* ---------- WOW: ¿Qué mojás hoy? ---------- */
  const mesa = $('[data-mesa]');
  if (mesa) {
    const taza = $('[data-taza]', mesa), bocadoCapa = $('[data-bocado]', mesa), salp = $('[data-salpicon]', mesa);
    const ficha = $('[data-ficha]', mesa), pista = $('[data-pista]', mesa), mas = $('[data-f-mas]', ficha);
    let ocupado = false, actual = null;
    const cantidad = (id) => (kit()?.carrito?.lineas || []).filter((l) => l.id === id).reduce((a, l) => a + l.cant, 0);
    const pintarMas = () => { const n = actual ? cantidad(actual) : 0; n ? mas.dataset.n = n : delete mas.dataset.n; };
    document.addEventListener('kit:carrito', pintarMas);
    const mostrarFicha = (li) => {
      actual = li.dataset.id;
      $('[data-f-foto]', ficha).src = $('img', li).src;
      $('[data-f-nombre]', ficha).textContent = li.dataset.nombre;
      $('[data-f-desc]', ficha).textContent = li.dataset.desc;
      const pr = document.querySelector(`[data-kit-qty="${actual}"]`)?.closest('.it')?.querySelector('.it__p')?.textContent || 'A confirmar';
      $('[data-f-precio]', ficha).textContent = pr;
      $('[data-f-donde]', ficha).textContent = innerWidth < 768 ? `${pr} · ${li.dataset.donde}` : li.dataset.donde;
      ficha.style.top = (taza.offsetTop + taza.offsetHeight * (innerWidth < 768 ? 0.7 : 0.74)) + 'px';
      ficha.hidden = false; pista.style.visibility = 'hidden'; pintarMas();
      ficha.style.animation = 'none'; void ficha.offsetWidth; ficha.style.animation = '';
    };
    $('[data-f-cerrar]', ficha).addEventListener('click', () => { ficha.hidden = true; pista.style.visibility = ''; });
    mas.addEventListener('click', () => {
      mas.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 320 });
      if (actual && kit()?.carrito) { kit().carrito.agregar(actual, 1, { origen: mas }); setTimeout(pintarMas, 60); }
    });

    function salpicar() {
      salp.innerHTML = '';
      for (let i = 0; i < 9; i++) {
        const g = document.createElement('span'); g.className = 'gotita' + (i % 3 === 0 ? ' leche' : '');
        const s = 0.5 + Math.random() * 0.8; g.style.width = g.style.height = 12 * s + 'px'; salp.appendChild(g);
        const ang = -Math.PI / 2 + (Math.random() - 0.5) * 1.9, v = taza.offsetWidth * (0.16 + Math.random() * 0.14);
        const x = Math.cos(ang) * v, y = Math.sin(ang) * v;
        g.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${x}px,${y}px)`, opacity: 1, offset: 0.5 }, { transform: `translate(${x * 1.3}px,${y * 0.2 + taza.offsetWidth * 0.12}px)`, opacity: 0 }],
          { duration: 700 + Math.random() * 250, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' });
      }
      taza.classList.remove('onda'); void taza.offsetWidth; taza.classList.add('onda');
    }
    async function mojar(li, desde) {
      if (ocupado) return; ocupado = true;
      $$('.bocado', mesa).forEach((x) => x.classList.toggle('usado', x === li));
      ficha.hidden = true;
      if (reduce) { mostrarFicha(li); ocupado = false; return; }
      const img = document.createElement('img'); img.src = $('img', li).src; img.alt = '';
      bocadoCapa.innerHTML = ''; bocadoCapa.appendChild(img);
      const tb = taza.getBoundingClientRect(), ib = img.getBoundingClientRect();
      const o = desde || $('.bocado__btn', li).getBoundingClientRect();
      const dx = o.left + o.width / 2 - (ib.left + ib.width / 2), dy = o.top + o.height / 2 - (ib.top + ib.height / 2), k = o.width / ib.width;
      const baja = tb.height * 0.3;
      try {
        await img.animate([{ transform: `translate(${dx}px,${dy}px) scale(${k}) rotate(-10deg)` }, { transform: 'translate(0,0) scale(1) rotate(-18deg)' }], { duration: 520, easing: 'cubic-bezier(.3,.6,.3,1)', fill: 'forwards' }).finished;
        await img.animate([{ transform: 'rotate(-18deg)' }, { transform: `translate(0,${baja}px) rotate(-8deg)` }], { duration: 300, easing: 'cubic-bezier(.6,0,.9,.6)', fill: 'forwards' }).finished;
        salpicar(); mostrarFicha(li);
        await new Promise((r) => setTimeout(r, 360));
        await img.animate([{ transform: `translate(0,${baja}px) rotate(-8deg)` }, { transform: `translate(0,${-tb.height * 0.06}px) rotate(4deg)`, offset: 0.7 }, { transform: `translate(0,${-tb.height * 0.04}px) rotate(0deg)` }], { duration: 520, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' }).finished;
        await img.animate([{ opacity: 1 }, { opacity: 0, transform: `translate(0,${-tb.height * 0.04}px) scale(.85)` }], { duration: 260, fill: 'forwards' }).finished;
      } catch (_) { mostrarFicha(li); }
      bocadoCapa.innerHTML = ''; ocupado = false;
    }
    $$('.bocado', mesa).forEach((li) => {
      const btn = $('.bocado__btn', li);
      let ini = null, fant = null, movido = false;
      btn.addEventListener('pointerdown', (e) => {
        if (e.button > 0) return;
        ini = { x: e.clientX, y: e.clientY, r: btn.getBoundingClientRect() }; movido = false;
        try { btn.setPointerCapture(e.pointerId); } catch (_) {}
      });
      btn.addEventListener('pointermove', (e) => {
        if (!ini) return;
        const dx = e.clientX - ini.x, dy = e.clientY - ini.y;
        if (!movido && Math.hypot(dx, dy) > 10) {
          if (e.pointerType === 'touch' && Math.abs(dx) > Math.abs(dy)) { ini = null; return; }
          movido = true; fant = document.createElement('div'); fant.className = 'fantasma';
          fant.style.width = fant.style.height = ini.r.width + 'px';
          fant.innerHTML = `<img src="${$('img', li).src}" alt="">`; document.body.appendChild(fant); li.style.opacity = '.35';
        }
        if (movido) {
          fant.style.left = ini.r.left + dx + 'px'; fant.style.top = ini.r.top + dy + 'px';
          const t = taza.getBoundingClientRect();
          taza.classList.toggle('apunta', e.clientX > t.left && e.clientX < t.right && e.clientY > t.top - 30 && e.clientY < t.bottom);
        }
      });
      const soltar = (e) => {
        if (!ini) return;
        if (movido) {
          const r = fant.getBoundingClientRect(); fant.remove(); fant = null; li.style.opacity = '';
          const adentro = taza.classList.contains('apunta'); taza.classList.remove('apunta');
          if (adentro) mojar(li, r);
          else btn.animate([{ transform: `translate(${r.left - ini.r.left}px,${r.top - ini.r.top}px)` }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.3,1.4,.5,1)' });
        } else if (e.type === 'pointerup') mojar(li);
        ini = null;
      };
      btn.addEventListener('pointerup', soltar);
      btn.addEventListener('pointercancel', () => { if (fant) { fant.remove(); fant = null; li.style.opacity = ''; } taza.classList.remove('apunta'); ini = null; });
      btn.addEventListener('click', (e) => { if (e.detail === 0) mojar(li); });
    });
  }
})();
