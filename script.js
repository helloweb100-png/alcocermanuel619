/* ==========================================================
   Rio Lagartos Boat Tours — script.js
   Motor de scroll propio, reveals a prueba de fallos, ruta,
   galería con lightbox, formulario a WhatsApp.
   ========================================================== */

/* Único lugar donde vive el número de WhatsApp (formato 52 + 10 dígitos). */
const WHATSAPP_NUMBER = "529861054458";

(() => {
  'use strict';

  const root = document.documentElement;
  root.classList.add('js-ok');

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  let vh = innerHeight, vw = innerWidth;

  /* ---------- WhatsApp ---------- */
  const waLink = (texto) => WHATSAPP_NUMBER ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(texto)}` : null;
  const MSG = {
    info: 'Hola Rio Lagartos Boat Tours, quiero información para reservar un recorrido en lancha.',
    header: 'Hola Rio Lagartos Boat Tours, quiero mi lugar en un recorrido en lancha. ¿Me ayudan con disponibilidad?',
    hero: 'Hola Rio Lagartos Boat Tours, quiero mi lugar en la lancha para ver los flamencos. ¿Qué disponibilidad tienen?',
    ruta: 'Hola Rio Lagartos Boat Tours, quiero vivir el recorrido completo en lancha. ¿Me pasan disponibilidad?',
    fauna: 'Hola Rio Lagartos Boat Tours, quiero ver la fauna de Río Lagartos en persona. ¿Cómo reservo?',
    flamencos: 'Hola Rio Lagartos Boat Tours, quiero ver los flamencos. ¿Qué fechas tienen disponibles?',
    bano: 'Hola Rio Lagartos Boat Tours, quiero reservar el recorrido con Baño Maya. ¿Me dan precio y disponibilidad?',
    bento: 'Hola Rio Lagartos Boat Tours, quiero mi recorrido en lancha. ¿Cómo reservo?',
    listo: 'Hola Rio Lagartos Boat Tours, estoy listo para reservar mi recorrido en lancha.',
    precio: 'Hola Rio Lagartos Boat Tours, quiero conocer el precio y la disponibilidad del recorrido en lancha.',
    faq: 'Hola Rio Lagartos Boat Tours, tengo una duda sobre el recorrido en lancha.',
    cierre: 'Hola Rio Lagartos Boat Tours, quiero reservar mi recorrido en lancha ahora.',
    capitan: 'Hola capitán Manuel, quiero hacer una reservación para un recorrido en lancha.'
  };
  const waEls = $$('[data-wa]');
  if (WHATSAPP_NUMBER) {
    waEls.forEach((a) => {
      a.href = waLink(MSG[a.dataset.wa] || MSG.info);
      a.target = '_blank';
      a.rel = 'noopener';
    });
  } else {
    waEls.forEach((a) => a.classList.add('is-hidden'));
  }

  /* ---------- Cargador ---------- */
  const loader = $('#loader');
  const pctEl = $('#ld-pct');
  const barEl = $('#ld-bar');
  const t0 = performance.now();
  let loaderClosed = false, pageLoaded = document.readyState === 'complete';

  function loaderTick() {
    if (loaderClosed) return;
    const e = performance.now() - t0;
    const v = Math.min(99, Math.round((e / 1500) * 100));
    if (pctEl) pctEl.textContent = v;
    if (barEl) barEl.style.width = v + '%';
    if (pageLoaded && e >= 1400) return closeLoader();
    requestAnimationFrame(loaderTick);
  }
  function closeLoader() {
    if (loaderClosed) return;
    loaderClosed = true;
    if (pctEl) pctEl.textContent = '100';
    if (barEl) barEl.style.width = '100%';
    if (loader) loader.classList.add('is-out');
    setTimeout(() => { root.classList.remove('is-loading'); }, 450);
    setTimeout(() => { if (loader) loader.style.display = 'none'; }, 700);
    heroGo();
  }
  let heroStarted = false;
  function heroGo() {
    if (heroStarted) return;
    heroStarted = true;
    root.classList.add('is-ready');
    $$('[data-hold]').forEach((el) => el.classList.add('in'));
  }
  addEventListener('load', () => { pageLoaded = true; });
  setTimeout(closeLoader, reduce ? 500 : 1900);
  setTimeout(() => root.classList.remove('is-loading'), 2400);
  requestAnimationFrame(loaderTick);

  /* ---------- Partir textos en palabras ---------- */
  function splitEl(el) {
    let i = 0;
    (function walk(node) {
      Array.from(node.childNodes).forEach((ch) => {
        if (ch.nodeType === 3) {
          const frag = document.createDocumentFragment();
          ch.textContent.split(/(\s+)/).forEach((p) => {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.append(document.createTextNode(' ')); return; }
            const w = document.createElement('span'); w.className = 'w';
            const s = document.createElement('span'); s.textContent = p; s.style.setProperty('--i', i++);
            w.append(s); frag.append(w);
          });
          ch.replaceWith(frag);
        } else if (ch.nodeType === 1 && ch.tagName.toLowerCase() !== 'svg' && !ch.classList.contains('sr-only')) {
          walk(ch);
        }
      });
    })(el);
  }
  $$('[data-split]').forEach(splitEl);

  // Manifiesto: palabras que se encienden con el scroll
  $$('[data-words]').forEach((el) => {
    let i = 0;
    Array.from(el.childNodes).forEach((ch) => {
      if (ch.nodeType !== 3) return;
      const frag = document.createDocumentFragment();
      ch.textContent.split(/(\s+)/).forEach((p) => {
        if (!p) return;
        if (/^\s+$/.test(p)) { frag.append(document.createTextNode(' ')); return; }
        const s = document.createElement('span'); s.className = 'mw'; s.textContent = p; s.style.setProperty('--i', i++);
        frag.append(s);
      });
      ch.replaceWith(frag);
    });
    el.style.setProperty('--n', i);
  });

  /* ---------- Reveals con respaldo por geometría ---------- */
  const revealEls = $$('[data-reveal],[data-split]:not([data-hold])');
  function revealVisible() {
    revealEls.forEach((el) => {
      if (el.classList.contains('in')) return;
      const r = el.getBoundingClientRect();
      if (r.top < vh * .94 && r.bottom > 0) el.classList.add('in');
    });
  }
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '-8% 0px' });
    revealEls.forEach((el) => io.observe(el));
  }
  // Contadores (geometría)
  const countEls = $$('[data-count]');
  countEls.forEach((el) => { el.dataset.done = ''; });
  function countUp(el) {
    const to = +el.dataset.count;
    if (reduce) { el.textContent = to; return; }
    const o = { v: 0 };
    el.textContent = '0';
    if (window.anime) {
      window.anime({ targets: o, v: to, round: 1, duration: 1500, easing: 'easeOutExpo', update: () => { el.textContent = o.v; } });
    } else {
      const s = performance.now();
      (function step(t) {
        const k = clamp((t - s) / 1500);
        el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(step);
      })(s);
    }
  }
  function checkCounts() {
    countEls.forEach((el) => {
      if (el.dataset.done) return;
      const r = el.getBoundingClientRect();
      if (r.top < vh * .92 && r.bottom > 0) { el.dataset.done = '1'; countUp(el); }
    });
  }

  /* ---------- Motor de scroll (--p) ---------- */
  const pitems = reduce ? [] : $$('[data-p]').map((el) => ({ el, mode: el.dataset.p || 'through', cur: null, id: el.id }));
  const hooks = {};
  function calcP(it, r) {
    switch (it.mode) {
      case 'pin': { const d = r.height - vh; return d > 1 ? clamp(-r.top / d) : 0; }
      case 'out': return clamp(-r.top / Math.max(1, r.height));
      case 'in': return clamp((vh - r.top) / Math.max(1, r.height));
      default: return clamp((vh - r.top) / (vh + r.height));
    }
  }

  /* Ruta */
  const ruta = $('#ruta');
  const rs = $$('.rs', ruta);
  const path = $('#rt-path');
  const prog = $('#rt-prog');
  const boat = $('#rt-boat');
  const dotsG = $('#rt-dots');
  let pathLen = 0, rsIdx = 0;
  const dotT = [.06, .35, .65, .94];
  const dots = [];
  if (path && dotsG) {
    pathLen = path.getTotalLength();
    dotT.forEach((t) => {
      const pt = path.getPointAtLength(pathLen * t);
      const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      c.setAttribute('cx', pt.x); c.setAttribute('cy', pt.y); c.setAttribute('r', 8);
      dotsG.appendChild(c); dots.push(c);
    });
  }
  hooks.ruta = (p) => {
    const idx = Math.min(3, Math.floor(p * 4));
    if (idx !== rsIdx) { rsIdx = idx; rs.forEach((s, i) => s.classList.toggle('is-on', i === idx)); }
    if (!path) return;
    const t = .03 + .94 * p;
    const pt = path.getPointAtLength(pathLen * t);
    const pt2 = path.getPointAtLength(pathLen * Math.min(1, t + .012));
    const ang = clamp(Math.atan2(pt2.y - pt.y, pt2.x - pt.x) * 180 / Math.PI, -28, 28);
    boat.style.left = (pt.x / 10) + '%';
    boat.style.top = (pt.y / 120 * 100) + '%';
    boat.style.transform = `rotate(${ang.toFixed(1)}deg)`;
    prog.style.strokeDashoffset = (1 - t).toFixed(4);
    dots.forEach((c, i) => c.classList.toggle('on', t >= dotT[i] - .02));
  };

  /* Fauna: recorrido horizontal */
  const fauna = $('#fauna');
  function measureFauna() {
    const track = $('.fauna-track', fauna), view = $('.fauna-viewport', fauna);
    if (!track || !view) return;
    const pad = parseFloat(getComputedStyle(view).paddingLeft) || 0;
    const dx = Math.max(0, track.scrollWidth - view.clientWidth + pad);
    fauna.style.setProperty('--dx', dx + 'px');
  }

  /* Pasos apilados */
  const pasos = $$('.paso');
  function updatePasos() {
    pasos.forEach((el, i) => {
      const nx = pasos[i + 1];
      if (!nx) return;
      const top = nx.getBoundingClientRect().top;
      const stick = 84 + (i + 1) * 20;
      el.style.setProperty('--sp', clamp((vh * .85 - top) / (vh * .85 - stick)).toFixed(3));
    });
  }

  /* Cinta */
  const filas = $$('.fila').map((f) => ({ f, tr: f.firstElementChild, dir: +f.dataset.dir || -1, x: 0, w: 0 }));
  const cintaIn = $('.cinta-in');
  function measureCinta() {
    filas.forEach((o) => { o.w = o.tr.scrollWidth / 2; if (o.dir > 0 && o.x === 0) o.x = -o.w; });
  }

  /* Header, progreso y navegación activa */
  const hdr = $('#hdr');
  const progLinks = $$('.nav a, .menu nav a');
  const secs = progLinks.map((a) => $(a.getAttribute('href'))).filter(Boolean);
  function updateNav(y) {
    hdr.classList.toggle('is-compact', y > 80);
    let act = null;
    secs.forEach((s) => { if (s.getBoundingClientRect().top <= vh * .35) act = s.id; });
    progLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === '#' + act));
  }

  /* Puntero: parallax del hero y cursor */
  const hero = $('#inicio');
  let ptx = 0, pty = 0, hpx = 0, hpy = 0;
  const cursor = $('#cursor');
  let cx = 0, cy = 0, cTx = 0, cTy = 0;
  if (fine && !reduce) {
    hero.addEventListener('pointermove', (e) => { ptx = (e.clientX / vw - .5) * 2; pty = (e.clientY / vh - .5) * 2; });
    hero.addEventListener('pointerleave', () => { ptx = 0; pty = 0; });
    root.classList.add('has-cursor');
    addEventListener('pointermove', (e) => { cTx = e.clientX; cTy = e.clientY; cursor.classList.add('on'); }, { passive: true });
    document.addEventListener('pointerleave', () => cursor.classList.remove('on'));
  }

  let lastY = scrollY, vel = 0;
  function frame() {
    const y = scrollY;
    vel += ((y - lastY) - vel) * .2; lastY = y;

    if (pitems.length) {
      const rects = pitems.map((it) => it.el.getBoundingClientRect());
      pitems.forEach((it, i) => {
        const t = calcP(it, rects[i]);
        let changed = false;
        if (it.cur === null) { it.cur = t; changed = true; }
        else if (it.cur !== t) {
          const d = t - it.cur;
          it.cur = Math.abs(d) < .0004 ? t : it.cur + d * .12;
          changed = true;
        }
        if (changed) {
          it.el.style.setProperty('--p', it.cur.toFixed(4));
          if (it.id && hooks[it.id]) hooks[it.id](it.cur);
        }
      });
      if (pasos.length) updatePasos();
    }

    // progreso de página
    const maxS = document.documentElement.scrollHeight - vh;
    root.style.setProperty('--pg', (maxS > 0 ? clamp(y / maxS) : 0).toFixed(4));

    // cinta
    if (!reduce) {
      const sp = .7 + Math.min(14, Math.abs(vel) * .8);
      filas.forEach((o) => {
        if (!o.w) return;
        o.x += o.dir < 0 ? -sp : sp;
        if (o.dir < 0 && o.x <= -o.w) o.x += o.w;
        if (o.dir > 0 && o.x >= 0) o.x -= o.w;
        o.tr.style.transform = `translate3d(${o.x.toFixed(1)}px,0,0)`;
      });
      if (cintaIn) cintaIn.style.setProperty('--sk', clamp(vel * .22, -7, 7).toFixed(2) + 'deg');
    }

    // parallax del puntero
    hpx += (ptx - hpx) * .06; hpy += (pty - hpy) * .06;
    if (Math.abs(hpx) > .001 || Math.abs(hpy) > .001 || ptx || pty) {
      hero.style.setProperty('--px', hpx.toFixed(3));
      hero.style.setProperty('--py', hpy.toFixed(3));
    }
    // cursor
    if (cursor && root.classList.contains('has-cursor')) {
      cx += (cTx - cx) * .2; cy += (cTy - cy) * .2;
      cursor.style.transform = `translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0)`;
    }
    requestAnimationFrame(frame);
  }
  if (!reduce) requestAnimationFrame(frame);

  /* Scroll / resize con respaldo */
  let ticking = false;
  function onScrollWork() {
    ticking = false;
    revealVisible();
    checkCounts();
    updateNav(scrollY);
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(onScrollWork); } }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => {
    vh = innerHeight; vw = innerWidth;
    measureFauna(); measureCinta(); onScroll();
  });
  addEventListener('load', () => { measureFauna(); measureCinta(); onScroll(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measureFauna(); measureCinta(); });
  [600, 2000, 4000].forEach((ms) => setTimeout(() => { measureFauna(); measureCinta(); onScrollWork(); }, ms));
  measureFauna(); measureCinta(); onScrollWork();
  if (!reduce && ruta) hooks.ruta(0);

  /* ---------- Menú móvil ---------- */
  const burger = $('#burger'), menu = $('#menu');
  function setMenu(open) {
    menu.classList.toggle('is-open', open);
    root.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    menu.setAttribute('aria-hidden', String(!open));
  }
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
  $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('is-open')) setMenu(false); });
  matchMedia('(min-width:900px)').addEventListener('change', (m) => { if (m.matches) setMenu(false); });

  /* ---------- Botones magnéticos, tilt y resplandor ---------- */
  if (fine && !reduce) {
    $$('[data-mag]').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        const dx = clamp((e.clientX - (r.left + r.width / 2)) / r.width * 16, -8, 8);
        const dy = clamp((e.clientY - (r.top + r.height / 2)) / r.height * 16, -8, 8);
        b.style.translate = `${dx}px ${dy}px`;
      });
      b.addEventListener('pointerleave', () => { b.style.translate = ''; });
    });
    $$('[data-tilt]').forEach((c) => {
      c.addEventListener('pointermove', (e) => {
        const r = c.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.setProperty('--ry', ((x - .5) * 16).toFixed(2));
        c.style.setProperty('--rx', ((.5 - y) * 16).toFixed(2));
        c.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
        c.style.setProperty('--my', (y * 100).toFixed(1) + '%');
        c.style.setProperty('--tx', ((x - .5) * 2).toFixed(2));
        c.style.setProperty('--ty', ((y - .5) * 2).toFixed(2));
      });
      c.addEventListener('pointerleave', () => ['--rx', '--ry', '--tx', '--ty'].forEach((k) => c.style.setProperty(k, '0')));
    });
    $$('[data-glow]').forEach((c) => {
      c.addEventListener('pointermove', (e) => {
        const r = c.getBoundingClientRect();
        c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        c.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  /* ---------- Partículas del hero ---------- */
  (function particles() {
    const cv = $('#particulas');
    if (!cv || reduce || !cv.getContext) return;
    const ctx = cv.getContext('2d');
    const cols = ['#FF8FB1', '#D6336C', '#8FE3B5', '#FF9A62', '#1F7A55'];
    const N = innerWidth < 700 ? 24 : 40;
    let W = 0, H = 0, run = false, mx = -999, my = -999;
    const ps = [];
    function size() {
      const r = cv.getBoundingClientRect();
      const dpr = Math.min(2, devicePixelRatio || 1);
      W = r.width; H = r.height;
      cv.width = Math.max(1, W * dpr); cv.height = Math.max(1, H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function mk(init) {
      return { x: Math.random() * W, y: init ? Math.random() * H : H + 20, r: 3 + Math.random() * 6, vy: .25 + Math.random() * .6,
        ph: Math.random() * 6.28, amp: 10 + Math.random() * 24, sp: .4 + Math.random() * .8, rot: Math.random() * 6.28,
        c: cols[Math.floor(Math.random() * cols.length)], a: .35 + Math.random() * .4, off: 0 };
    }
    size();
    for (let i = 0; i < N; i++) ps.push(mk(true));
    hero.addEventListener('pointermove', (e) => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
    hero.addEventListener('pointerleave', () => { mx = my = -999; });
    addEventListener('resize', size);
    let t = 0;
    function draw() {
      if (!run) return;
      t += .016;
      ctx.clearRect(0, 0, W, H);
      ps.forEach((p, i) => {
        p.y -= p.vy; p.rot += .012;
        const dx = p.x + p.off - mx, dy = p.y - my, d = Math.hypot(dx, dy);
        if (d < 110) p.off += (dx / (d || 1)) * (110 - d) * .04;
        p.off *= .97;
        const x = p.x + p.off + Math.sin(t * p.sp + p.ph) * p.amp;
        if (p.y < -20) ps[i] = mk(false);
        ctx.save();
        ctx.translate(x, p.y); ctx.rotate(p.rot);
        ctx.globalAlpha = p.a; ctx.fillStyle = p.c;
        ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * .55, 0, 0, 6.2832); ctx.fill();
        ctx.restore();
      });
      requestAnimationFrame(draw);
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((en) => {
        const vis = en[0].isIntersecting;
        if (vis && !run) { run = true; requestAnimationFrame(draw); } else if (!vis) run = false;
      }).observe(hero);
    } else { run = true; requestAnimationFrame(draw); }
  })();

  /* ---------- Interruptor Baño Maya + formulario ---------- */
  const sw = $('#sw-bano'), swMsg = $('#sw-msg');
  const segSi = $('#seg-si'), segNo = $('#seg-no'), segRec = $('#seg-rec');
  function setBano(val, from) {
    const on = val === 'si';
    sw.setAttribute('aria-checked', String(on));
    swMsg.textContent = on ? 'Perfecto, lo anotamos en tu mensaje de reserva.'
      : (val === 'rec' ? 'Con gusto te recomendamos por WhatsApp.' : 'Sin problema: solo el recorrido.');
    if (from !== 'seg') { (on ? segSi : segNo).checked = true; }
  }
  sw.addEventListener('click', () => setBano(sw.getAttribute('aria-checked') === 'true' ? 'no' : 'si'));
  [segSi, segNo, segRec].forEach((r) => r.addEventListener('change', () => setBano(r.id === 'seg-si' ? 'si' : r.id === 'seg-no' ? 'no' : 'rec', 'seg')));
  setBano('no', 'init'); segRec.checked = true; swMsg.textContent = 'Sin problema: solo el recorrido.';
  $('#cta-bano').addEventListener('click', (e) => {
    setBano('si');
    if (!WHATSAPP_NUMBER) { e.preventDefault(); $('#reservar').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }
  });

  const form = $('#form-reserva');
  const fPers = $('#f-personas');
  let personas = 2;
  $$('[data-step]', form).forEach((b) => b.addEventListener('click', () => {
    personas = clamp(personas + (+b.dataset.step), 1, 20);
    fPers.textContent = personas;
  }));
  const fFecha = $('#f-fecha');
  const hoy = new Date(); hoy.setMinutes(hoy.getMinutes() - hoy.getTimezoneOffset());
  fFecha.min = hoy.toISOString().slice(0, 10);

  if (!WHATSAPP_NUMBER) {
    $('#btn-enviar').classList.add('is-hidden');
    $('#micro').hidden = true;
    $('#nowa').hidden = false;
  }

  function petals(origin) {
    const r = origin.getBoundingClientRect();
    const ox = r.left + r.width / 2, oy = r.top + r.height / 2;
    const cols = ['#FF8FB1', '#D6336C', '#8FE3B5', '#FF9A62'];
    const els = [];
    for (let i = 0; i < 28; i++) {
      const p = document.createElement('span');
      p.className = 'petal';
      p.style.left = ox + 'px'; p.style.top = oy + 'px';
      p.style.background = cols[i % cols.length];
      document.body.appendChild(p); els.push(p);
    }
    const rnd = (a, b) => a + Math.random() * (b - a);
    if (window.anime) {
      window.anime({ targets: els, translateX: () => rnd(-240, 240), translateY: () => rnd(-340, -60), rotate: () => rnd(-360, 360),
        opacity: [1, 0], scale: [.6, 1.3], duration: () => rnd(900, 1700), easing: 'easeOutCubic', complete: () => els.forEach((e) => e.remove()) });
    } else {
      els.forEach((p) => {
        const a = p.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 },
          { transform: `translate(${rnd(-240, 240)}px,${rnd(-340, -60)}px) rotate(${rnd(-360, 360)}deg)`, opacity: 0 }],
          { duration: rnd(900, 1700), easing: 'cubic-bezier(.2,.7,.2,1)' });
        a.onfinish = () => p.remove();
      });
    }
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const nombre = $('#f-nombre').value.trim();
    const err = $('#err-nombre');
    if (!nombre) {
      err.textContent = 'Dinos tu nombre para guardar tu lugar.';
      $('#f-nombre').focus();
      return;
    }
    err.textContent = '';
    if (!WHATSAPP_NUMBER) return;
    const fecha = fFecha.value ? new Date(fFecha.value + 'T12:00:00').toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }) : 'Aún no lo sé';
    const horario = $('#f-horario').value;
    const bano = (form.querySelector('input[name="bano"]:checked') || {}).value || 'Recomiéndame';
    const coment = $('#f-coment').value.trim() || 'Ninguno';
    const texto = `Hola Rio Lagartos Boat Tours, quiero reservar un recorrido en lancha.\nNombre: ${nombre}\nPersonas: ${personas}\nFecha: ${fecha}\nHorario: ${horario}\nBaño Maya: ${bano}\nComentarios: ${coment}`;
    window.open(waLink(texto), '_blank', 'noopener');
    $('#ok').hidden = false;
    petals($('#btn-enviar'));
  });

  /* ---------- Comentarios del tour (se envían por WhatsApp) ---------- */
  const formCom = $('#form-comentario');
  formCom.addEventListener('submit', (e) => {
    e.preventDefault();
    const nombre = $('#c-nombre').value.trim();
    const texto = $('#c-texto').value.trim();
    $('#err-c-nombre').textContent = nombre ? '' : 'Escribe tu nombre.';
    $('#err-c-texto').textContent = texto ? '' : 'Escribe tu comentario.';
    if (!nombre || !texto) { $(nombre ? '#c-texto' : '#c-nombre').focus(); return; }
    if (!WHATSAPP_NUMBER) return;
    window.open(waLink(`Hola Rio Lagartos Boat Tours, quiero dejar mi comentario del tour.\nNombre: ${nombre}\nCalificación: ${$('#c-calif').value}\nComentario: ${texto}`), '_blank', 'noopener');
    $('#c-ok').hidden = false;
  });

  /* ---------- Galería: videos y lightbox ---------- */
  const mosaico = $('.mosaico');
  const vids = $$('video', mosaico);
  vids.forEach((v) => v.addEventListener('error', () => { const t = v.closest('.tile'); if (t) t.remove(); }));
  if ('IntersectionObserver' in window && !reduce) {
    const vio = new IntersectionObserver((en) => en.forEach((x) => {
      const v = x.target;
      if (x.isIntersecting) { const pr = v.play(); if (pr && pr.catch) pr.catch(() => {}); } else v.pause();
    }), { threshold: .25 });
    vids.forEach((v) => vio.observe(v));
  }

  const lb = $('#lb'), stage = $('#lb-stage'), lbCount = $('#lb-count');
  let lbIdx = 0;
  const tiles = () => $$('.tile', mosaico);
  function lbShow(i, fromRect) {
    const list = tiles();
    if (!list.length) return;
    lbIdx = (i + list.length) % list.length;
    const t = list[lbIdx];
    const v = $('video', t);
    stage.textContent = '';
    let m;
    if (v) {
      m = document.createElement('video');
      m.src = (v.currentSrc || v.src).split('#')[0];
      m.controls = true; m.autoplay = true; m.loop = true; m.playsInline = true;
    } else {
      const im = $('img', t);
      m = new Image(); m.src = im.currentSrc || im.src; m.alt = im.alt;
    }
    m.className = 'lb-media';
    stage.appendChild(m);
    lbCount.textContent = `${lbIdx + 1} / ${list.length}`;
    const go = () => {
      if (!fromRect || reduce) return;
      const r = m.getBoundingClientRect();
      if (!r.width) return;
      const dx = fromRect.left + fromRect.width / 2 - (r.left + r.width / 2);
      const dy = fromRect.top + fromRect.height / 2 - (r.top + r.height / 2);
      m.animate([{ transform: `translate(${dx}px,${dy}px) scale(${fromRect.width / r.width},${fromRect.height / r.height})` }, { transform: 'none' }],
        { duration: 520, easing: 'cubic-bezier(.2,.7,.2,1)' });
    };
    if (m.tagName === 'IMG') { if (m.complete) go(); else m.onload = go; }
    else m.addEventListener('loadedmetadata', go, { once: true });
  }
  mosaico.addEventListener('click', (e) => {
    const btn = e.target.closest('.tile-btn');
    if (!btn) return;
    const tile = btn.closest('.tile');
    const idx = tiles().indexOf(tile);
    if (typeof lb.showModal === 'function') { lb.showModal(); lbShow(idx, tile.getBoundingClientRect()); }
  });
  lb.addEventListener('click', (e) => {
    const act = e.target.dataset && e.target.dataset.lb;
    if (act === 'close' || e.target === lb) lb.close();
    else if (act === 'prev') lbShow(lbIdx - 1);
    else if (act === 'next') lbShow(lbIdx + 1);
  });
  lb.addEventListener('close', () => { stage.textContent = ''; });
  addEventListener('keydown', (e) => {
    if (!lb.open) return;
    if (e.key === 'ArrowLeft') lbShow(lbIdx - 1);
    if (e.key === 'ArrowRight') lbShow(lbIdx + 1);
  });
  let sx = null;
  stage.addEventListener('pointerdown', (e) => { sx = e.clientX; });
  stage.addEventListener('pointerup', (e) => {
    if (sx === null) return;
    const dx = e.clientX - sx; sx = null;
    if (Math.abs(dx) > 50) lbShow(lbIdx + (dx < 0 ? 1 : -1));
  });
  if (fine && cursor) {
    mosaico.addEventListener('pointerover', (e) => { if (e.target.closest('.tile')) cursor.classList.add('is-ver'); });
    mosaico.addEventListener('pointerout', (e) => { if (e.target.closest('.tile')) cursor.classList.remove('is-ver'); });
  }

  /* ---------- Preguntas frecuentes ---------- */
  $$('.qa button').forEach((b) => b.addEventListener('click', () => {
    const open = b.getAttribute('aria-expanded') === 'true';
    $$('.qa button').forEach((o) => { o.setAttribute('aria-expanded', 'false'); const bd = document.getElementById(o.getAttribute('aria-controls')); if (bd) bd.style.gridTemplateRows = ''; });
    b.setAttribute('aria-expanded', String(!open));
    const body = document.getElementById(b.getAttribute('aria-controls'));
    if (body) body.style.gridTemplateRows = open ? '' : '1fr';
  }));

  /* ---------- Burbuja del WhatsApp flotante ---------- */
  const bub = $('#wa-bub');
  if (bub && WHATSAPP_NUMBER) {
    setTimeout(() => { bub.classList.add('show'); setTimeout(() => bub.classList.remove('show'), 6000); }, 4000);
  }
  const waFloat = $('.wa-float');
  if (!WHATSAPP_NUMBER && waFloat) waFloat.classList.add('is-hidden');
})();
