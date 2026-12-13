/*
 * ==============================================================
 *  Cartel plastificado sujeto con cinta
 *  Biblioteca de materiales de laboratorio de SimulaCiencia
 * ==============================================================
 *  Origen: práctica «Ley de Hooke» (repo simulacion-practica-hooke, js/practica.js, fusionada el 2026-12-04)
 *  Llamada: LAB.cartelHooke(svgOGrupo, opciones)
 *
 *  Cartel plastificado de 216 × 78 px, con reflejos en diagonal y dos trozos de cinta,
 *  con un título y un dato grande (en la práctica: «EN ESTE LABORATORIO / g = 9,80 m/s²»).
 *  (x, y): esquina superior izquierda.
 *  Opciones: titulo, texto, escala.
 *
 *  Escala del banco: 2 px = 1 mm (vista frontal ortográfica, luz desde
 *  arriba a la izquierda). «escala» multiplica todo el dibujo.
 *  El dibujo es una copia literal del código de la práctica: no se ha
 *  retocado. Solo cambia el envoltorio (opciones en vez del estado de
 *  la práctica). Cada llamada crea sus propios degradados con un
 *  prefijo único, así que se pueden dibujar varios en el mismo SVG.
 *  Devuelve el <g> creado (se puede mover con transform o borrar).
 * ==============================================================
 */
(function () {
  'use strict';
  var LAB = window.LAB = window.LAB || {};
  LAB._n = LAB._n || 0;
  var NS = 'http://www.w3.org/2000/svg', FAM = 'system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif';
  var P = '', RAIZ = null, DEFS = null, MAPA = {};
  // el(): como en las prácticas, pero pone el prefijo de esta llamada a los id y a los url(#…)
  function el(t, a, p) {
    var e = document.createElementNS(NS, t);
    for (var k in a) {
      var v = a[k];
      if (typeof v === 'string' && v.indexOf('url(#') >= 0) v = v.replace(/url\(#/g, 'url(#' + P);
      if (k === 'id') v = P + v;
      e.setAttribute(k, v);
    }
    if (p) p.appendChild(e);
    return e;
  }
  function txt(p, x, y, s, a) { var t = el('text', Object.assign({ x: x, y: y, 'font-family': FAM }, a || {}), p); t.textContent = s; return t; }
  function vaciar(g) { while (g.firstChild) g.removeChild(g.firstChild); }
  function $(s) { return RAIZ.querySelector(s.charAt(0) === '#' ? '#' + P + s.slice(1) : s); }
  function html(s) {
    var tmp = document.createElementNS(NS, 'svg'); tmp.innerHTML = s;
    tmp.querySelectorAll('[id]').forEach(function (n) { n.setAttribute('id', P + n.getAttribute('id')); });
    tmp.querySelectorAll('*').forEach(function (n) { ['fill', 'stroke', 'filter', 'clip-path'].forEach(function (at) { var v = n.getAttribute(at); if (v && v.indexOf('url(#') >= 0) n.setAttribute(at, v.replace(/url\(#/g, 'url(#' + P)); }); });
    while (tmp.firstChild) DEFS.appendChild(tmp.firstChild);
  }
  // «defs» y «dyn» de las prácticas apuntan a los <defs> de esta llamada
  var defs = { set innerHTML(s) { html(s); }, querySelector: function (s) { return $(s); }, appendChild: function (n) { return DEFS.appendChild(n); } };
  var dyn = defs;
  function fuera() { return document.createElementNS(NS, 'g'); }   // capa que no se ve (partes que no son de este material)
  var i18n = {
    lang: 'es',
    t: function (s, p) { s = MAPA[s] != null ? MAPA[s] : s; return p ? s.replace(/\{(\w+)\}/g, function (_, k) { return p[k]; }) : s; },
    num: function (n, d) { return n.toFixed(d).replace('.', ','); }
  };
  var _t = function (s, p) { return i18n.t(s, p); };
  function abrir(padre, o, ox, oy) {
    P = 'lab' + (++LAB._n) + '-'; MAPA = (o && o.textos) || {};
    var s = o.escala || 1, x = o.x || 0, y = o.y || 0;
    RAIZ = el('g', { 'class': 'material-lab', transform: 'translate(' + x + ' ' + y + ') scale(' + s + ') translate(' + (-ox) + ' ' + (-oy) + ')' }, padre);
    DEFS = el('defs', {}, RAIZ);
    return RAIZ;
  }
  function recortar(g, w, h) { var cp = el('clipPath', { id: 'cRecorte' }, DEFS); el('rect', { x: 0, y: 0, width: w, height: h }, cp); return el('g', { 'clip-path': 'url(#cRecorte)' }, g); }
  function quitarFoco(g) { g.querySelectorAll('.foco').forEach(function (n) { n.remove(); }); g.querySelectorAll('[tabindex]').forEach(function (n) { n.removeAttribute('tabindex'); n.removeAttribute('role'); }); }


  // ---------- Constantes y datos de la práctica ----------
  var W = 946, H = 692, APOYO = 552, CANTO = APOYO + 12, K = 2;
  var SX = 440, RUL = 478, RULW = 60, R0 = 80, RX = 584;
  var EX = RX + 56;                       // carril del ojo
  var CAJA = 168, PILA = CAJA - 56, PORTA_CAJA = CAJA + 52, YT = APOYO - 20;
  var OBJ_X = 352;                        // objeto misterioso sobre la mesa
  var LUPA = { x: 206, y: 232, r: 126 }, ZOOM = 5;
  var SUELO = APOYO - 20;                 // la base del soporte queda bajo la carga
  var G = 9.80, DISCOS = 9, M_EFECTIVA = 0.003;
  var DIST_LECTURA = 150, SEP_INDICE = 3; // mm: paralaje = (l − ojo) · 3 / 150
  var Y = function (l) { return R0 + l * K; };

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function coma(v, d) { var x = v.toFixed(d).replace('-', '−'); return i18n.lang === 'en' ? x : x.replace('.', ','); }
  function trazo(p) { return p.map(function (q, i) { return (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join(' '); }
  var capa = {}, st = { nivel: 'guiada', muelle: '', ojo: 0 }, MUELLES = { guiada: {}, libre: {} }, DATOS = { l0: null };
  function datos() { return DATOS; }
  function nombreMuelle(id) { return 'Muelle ' + id; }
  var regletaIds = [];


  // ---------- Degradados, filtros y recortes (los de la práctica) ----------
  function instalarDefs() {
  function grad(id, horizontal, stops) {
    return '<linearGradient id="' + id + '" x1="0" y1="0" x2="' + (horizontal ? 1 : 0) + '" y2="' + (horizontal ? 0 : 1) + '">' +
      stops.map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"' + (s[2] != null ? ' stop-opacity="' + s[2] + '"' : '') + '/>'; }).join('') + '</linearGradient>';
  }
  var CROMO = [[0, '#56626c'], [.07, '#a9b3bb'], [.2, '#eef2f4'], [.3, '#ffffff'], [.4, '#c2cbd2'], [.5, '#87939d'], [.6, '#6b7781'], [.72, '#b4bdc5'], [.86, '#e6ebee'], [.95, '#a3adb6'], [1, '#5c6872']];
  var LATON = [[0, '#63490f'], [.08, '#a8832f'], [.2, '#e9cf80'], [.3, '#fff5c9'], [.4, '#e0bf62'], [.55, '#a9842e'], [.68, '#8f6c1f'], [.8, '#d2b25c'], [.92, '#b8943c'], [1, '#664c12']];
  var ACERO = [[0, '#454f57'], [.08, '#8a96a0'], [.2, '#dfe5e9'], [.29, '#ffffff'], [.4, '#b3bdc4'], [.54, '#77838d'], [.66, '#5f6b75'], [.8, '#b0bac1'], [.92, '#d9dfe3'], [1, '#48525a']];
  defs.innerHTML =
    grad('gPared', false, [[0, '#f4f6f8'], [.6, '#e8edf0'], [1, '#dbe2e7']]) +
    '<radialGradient id="gLuz" cx=".3" cy="-.25" r="1.05"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".7" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="gVin" cx=".45" cy=".4" r=".8"><stop offset=".6" stop-color="#16222c" stop-opacity="0"/><stop offset="1" stop-color="#16222c" stop-opacity=".13"/></radialGradient>' +
    grad('gAzulejo', false, [[0, '#fbfcfd'], [.5, '#f1f4f6'], [1, '#e3e8ec']]) +
    grad('gEnc', false, [[0, '#f3f5f6'], [.5, '#dfe4e8'], [1, '#c3cbd2']]) +
    grad('gCanto', false, [[0, '#86939e'], [.12, '#5d6a75'], [.5, '#4a5661'], [.9, '#36414a'], [1, '#262f37']]) +
    grad('gMueble', false, [[0, '#cfd6dc'], [.2, '#d9dfe4'], [1, '#c2cad1']]) +
    grad('gCromo', true, CROMO) + grad('gCromoH', false, CROMO) +
    grad('gAlu', false, [[0, '#eef1f3'], [.1, '#d3d9de'], [.55, '#aab3bb'], [.9, '#838e98'], [1, '#69747e']]) +
    grad('gAluH', true, [[0, '#dfe4e8'], [.5, '#b3bcc4'], [1, '#8a959f']]) +
    grad('gHierro', false, [[0, '#566370'], [.1, '#3a4652'], [.6, '#28313a'], [1, '#151b20']]) +
    grad('gPomo', false, [[0, '#1b2228'], [.2, '#4d5964'], [.35, '#7a8690'], [.5, '#414c56'], [1, '#14191e']]) +
    grad('gLaton', true, LATON) + grad('gLatonV', false, LATON) +
    grad('gObj', true, ACERO) +
    grad('gHilo', true, [[0, '#39434b'], [.3, '#c9d1d7'], [.45, '#ffffff'], [.7, '#8a96a0'], [1, '#353f47']]) +
    grad('gRegla', true, [[0, '#ffffff'], [.05, '#fcfcf8'], [.8, '#f5f5ee'], [.94, '#eaebe2'], [1, '#cfd1c6']]) +
    grad('gReglaZ', true, [[0, '#ffffff'], [.04, '#fbfbf6'], [1, '#f1f1e8']]) +
    grad('gMadera', false, [[0, '#ecd0a2'], [.12, '#d9b47e'], [.7, '#c0935a'], [1, '#96693a']]) +
    grad('gIndice', false, [[0, '#e8665d'], [.35, '#c42a20'], [1, '#86170f']]) +
    '<linearGradient id="gBisel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".3" stop-color="#c3ccd3"/><stop offset=".5" stop-color="#eef1f3"/><stop offset=".75" stop-color="#8f9ba5"/><stop offset="1" stop-color="#5f6b75"/></linearGradient>' +
    '<radialGradient id="gCristal" cx=".5" cy=".5" r=".5"><stop offset=".82" stop-color="#14202b" stop-opacity="0"/><stop offset="1" stop-color="#14202b" stop-opacity=".2"/></radialGradient>' +
    '<filter id="fS" x="-50%" y="-400%" width="200%" height="900%"><feGaussianBlur stdDeviation="6"/></filter>' +
    '<filter id="fS2" x="-50%" y="-400%" width="200%" height="900%"><feGaussianBlur stdDeviation="1.6"/></filter>' +
    '<filter id="fHoja" x="-10%" y="-10%" width="125%" height="130%"><feDropShadow dx="2" dy="4" stdDeviation="3.5" flood-color="#1b2f40" flood-opacity=".22"/></filter>' +
    '<filter id="fMuro" filterUnits="userSpaceOnUse" x="0" y="0" width="' + W + '" height="' + APOYO + '"><feDropShadow dx="9" dy="11" stdDeviation="6" flood-color="#1c2b38" flood-opacity=".2"/></filter>' +
    '<filter id="fMuroM" filterUnits="userSpaceOnUse" x="' + (SX - 80) + '" y="36" width="150" height="' + (APOYO - 36) + '"><feDropShadow dx="8" dy="10" stdDeviation="5" flood-color="#1c2b38" flood-opacity=".2"/></filter>' +
    '<filter id="fLupa" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="3" dy="8" stdDeviation="9" flood-color="#1b2f40" flood-opacity=".3"/></filter>' +
    '<filter id="fMano" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="#1b2f40" flood-opacity=".28"/></filter>' +
    '<clipPath id="cL"><circle cx="' + LUPA.x + '" cy="' + LUPA.y + '" r="' + LUPA.r + '"/></clipPath>';

  }


  // ---------- Código de dibujo copiado de la práctica ----------

  // Sombra de contacto sobre la encimera: penumbra ancha y núcleo oscuro pegado al objeto
  function sombra(p, cx, w, op) {
    op = op == null ? .3 : op;
    el('ellipse', { cx: cx + 5, cy: APOYO + 6, rx: w / 2 + 6, ry: 6, fill: '#1f2e3a', opacity: op, filter: 'url(#fS)' }, p);
    el('ellipse', { cx: cx + 1, cy: APOYO + 1.2, rx: w / 2 * .96, ry: 1.9, fill: '#141d25', opacity: op * 1.5, filter: 'url(#fS2)' }, p);
  }

  // Nuez doble de aluminio fundido con su tornillo de apriete moleteado
  function nuez(g, cx, cy, w, h) {
    var x = cx - w / 2, y = cy - h / 2;
    el('rect', { x: x, y: y, width: w, height: h, rx: 5, fill: 'url(#gAlu)', stroke: '#55616b' }, g);
    el('rect', { x: x, y: y, width: w, height: h, rx: 5, fill: 'url(#gAluH)', opacity: .35 }, g);
    el('path', { d: 'M' + (x + 5) + ' ' + (y + 1.6) + ' H' + (x + w - 5), stroke: '#fff', 'stroke-width': 1.6, 'stroke-linecap': 'round', opacity: .9 }, g);
    el('path', { d: 'M' + (x + 1.6) + ' ' + (y + 5) + ' V' + (y + h - 5), stroke: '#fff', 'stroke-width': 1.2, 'stroke-linecap': 'round', opacity: .55 }, g);
    el('path', { d: 'M' + (x + 5) + ' ' + (y + h - 1.6) + ' H' + (x + w - 5), stroke: '#3b464f', 'stroke-width': 1.6, 'stroke-linecap': 'round', opacity: .45 }, g);
    // cabeza del segundo tornillo, de frente
    el('circle', { cx: cx - w / 2 + 11, cy: cy, r: 5.2, fill: 'url(#gPomo)', stroke: '#12171b', 'stroke-width': .7 }, g);
    el('circle', { cx: cx - w / 2 + 11, cy: cy, r: 2.1, fill: '#0e1215' }, g);
    el('path', { d: 'M' + (cx - w / 2 + 7.4) + ' ' + (cy - 2.4) + ' A5 5 0 0 1 ' + (cx - w / 2 + 12) + ' ' + (cy - 4.8), fill: 'none', stroke: '#aab4bd', 'stroke-width': .9, 'stroke-linecap': 'round' }, g);
    // tornillo lateral: vástago roscado y pomo moleteado
    el('rect', { x: cx + w / 2, y: cy - 4.5, width: 15, height: 9, fill: 'url(#gCromoH)', stroke: '#4d5963', 'stroke-width': .7 }, g);
    for (var i = 0; i < 5; i++) el('line', { x1: cx + w / 2 + 2 + i * 2.8, y1: cy - 4.2, x2: cx + w / 2 + 3 + i * 2.8, y2: cy + 4.2, stroke: '#3d4852', 'stroke-width': .6, opacity: .7 }, g);
    el('rect', { x: cx + w / 2 + 14, y: cy - 12.5, width: 10.5, height: 25, rx: 3.2, fill: 'url(#gPomo)', stroke: '#0e1215', 'stroke-width': .8 }, g);
    for (i = 0; i < 7; i++) el('line', { x1: cx + w / 2 + 15, y1: cy - 9.6 + i * 3.2, x2: cx + w / 2 + 23.5, y2: cy - 9.6 + i * 3.2, stroke: '#000', 'stroke-width': .7, opacity: .45 }, g);
  }

  // ===== Dibujo estático =====
  function dibujarFondo() {
    var s = capa.fondo; vaciar(s);
    // pared pintada, con un frente de azulejo sobre la encimera
    el('rect', { x: 0, y: 0, width: W, height: APOYO, fill: 'url(#gPared)' }, s);
    var yz = APOYO - 112, x, f;
    el('rect', { x: 0, y: yz, width: W, height: 112, fill: 'url(#gAzulejo)' }, s);
    for (f = 0; f < 2; f++) for (x = -70 + (f ? 70 : 0); x < W; x += 140) {
      el('rect', { x: x + 1, y: yz + 56 * f + 1, width: 138, height: 54, fill: '#fff', opacity: .28 }, s);
      el('line', { x1: x, y1: yz + 56 * f, x2: x, y2: yz + 56 * f + 56, stroke: '#c6ced5', 'stroke-width': 1 }, s);
      el('line', { x1: x + 1.2, y1: yz + 56 * f, x2: x + 1.2, y2: yz + 56 * f + 56, stroke: '#fff', 'stroke-width': 1, opacity: .8 }, s);
    }
    [0, 56].forEach(function (d) { el('line', { x1: 0, y1: yz + d, x2: W, y2: yz + d, stroke: '#c6ced5' }, s); el('line', { x1: 0, y1: yz + d + 1.2, x2: W, y2: yz + d + 1.2, stroke: '#fff', opacity: .8 }, s); });
    el('rect', { x: 0, y: 0, width: W, height: APOYO, fill: 'url(#gLuz)' }, s);
    el('rect', { x: 0, y: 0, width: W, height: APOYO, fill: 'url(#gVin)' }, s);
    // junta de silicona y oscurecimiento del encuentro pared-encimera
    el('rect', { x: 0, y: APOYO - 16, width: W, height: 16, fill: '#1d2a35', opacity: .07 }, s);
    el('rect', { x: 0, y: APOYO - 3, width: W, height: 3, fill: '#f4f6f7' }, s);
    el('line', { x1: 0, y1: APOYO - 3, x2: W, y2: APOYO - 3, stroke: '#b9c2c9', 'stroke-width': .8 }, s);
    // encimera de resina: tablero visto casi de canto y frente redondeado
    el('rect', { x: 0, y: APOYO, width: W, height: 12, fill: 'url(#gEnc)' }, s);
    el('rect', { x: 0, y: CANTO, width: W, height: 18, fill: 'url(#gCanto)' }, s);
    el('line', { x1: 0, y1: CANTO + .6, x2: W, y2: CANTO + .6, stroke: '#b4bec6', 'stroke-width': 1.2 }, s);
    el('line', { x1: 0, y1: CANTO + 4, x2: W, y2: CANTO + 4, stroke: '#fff', 'stroke-width': 1.4, opacity: .13 }, s);
    // mueble: puertas con su holgura y la sombra del vuelo de la encimera
    el('rect', { x: 0, y: CANTO + 18, width: W, height: H - CANTO - 18, fill: 'url(#gMueble)' }, s);
    el('rect', { x: 0, y: CANTO + 18, width: W, height: 16, fill: 'url(#gCanto)', opacity: .28 }, s);
    el('rect', { x: 0, y: CANTO + 18, width: W, height: 5, fill: '#10181f', opacity: .32 }, s);
    [322, 482, 722].forEach(function (x) {
      el('rect', { x: x - 1.5, y: CANTO + 23, width: 3, height: H, fill: '#5d6973' }, s);
      el('line', { x1: x - 2.2, y1: CANTO + 24, x2: x - 2.2, y2: H, stroke: '#a5afb8' }, s);
      el('line', { x1: x + 2.2, y1: CANTO + 24, x2: x + 2.2, y2: H, stroke: '#eef2f4' }, s);
    });
    // sombras de contacto sobre la encimera
    sombra(s, CAJA, 222, .26); sombra(s, RX, 286, .36);
    // barra de escala real
    var bx = 768, by = CANTO + 48;
    el('path', { d: 'M' + bx + ' ' + (by - 5) + ' L' + bx + ' ' + (by + 5) + ' M' + bx + ' ' + by + ' L' + (bx + 80) + ' ' + by + ' M' + (bx + 80) + ' ' + (by - 5) + ' L' + (bx + 80) + ' ' + (by + 5), stroke: '#2a3742', 'stroke-width': 1.5, fill: 'none' }, s);
    txt(s, bx + 90, by + 5, '4 cm', { 'font-size': 15, fill: '#2a3742' });
    txt(s, bx + 40, by + 30, _t('Escala real'), { 'font-size': 15, 'text-anchor': 'middle', fill: '#2a3742' });

    // Cartel de g plastificado, sujeto con cinta
    var c = capa.cartel; vaciar(c);
    var cx = 712, cy = 44, w = 216, h = 78, g = el('g', { transform: 'rotate(.7 ' + (cx + w / 2) + ' ' + (cy + h / 2) + ')' }, c);
    el('rect', { x: cx, y: cy, width: w, height: h, rx: 2, fill: '#fdfdfb' }, g); el('rect', { x: cx + .5, y: cy + .5, width: w - 1, height: h - 1, rx: 2, fill: 'none', stroke: '#d5dad4' }, g);
    el('path', { d: 'M' + (cx + w * .42) + ' ' + (cy + 1) + ' L' + (cx + w * .62) + ' ' + (cy + 1) + ' L' + (cx + w * .3) + ' ' + (cy + h - 1) + ' L' + (cx + w * .1) + ' ' + (cy + h - 1) + ' Z', fill: '#fff', opacity: .7 }, g);
    el('path', { d: 'M' + (cx + w * .7) + ' ' + (cy + 1) + ' L' + (cx + w * .76) + ' ' + (cy + 1) + ' L' + (cx + w * .44) + ' ' + (cy + h - 1) + ' L' + (cx + w * .38) + ' ' + (cy + h - 1) + ' Z', fill: '#fff', opacity: .5 }, g);
    el('rect', { x: cx, y: cy + h - 4, width: w, height: 4, fill: '#1d2a35', opacity: .05 }, g);
    [[cx + 26, -7], [cx + w - 26, 6]].forEach(function (q) {
      el('rect', { x: q[0] - 19, y: cy - 7, width: 38, height: 15, fill: '#ece4c2', opacity: .82, stroke: '#d3c99f', 'stroke-width': .6, transform: 'rotate(' + q[1] + ' ' + q[0] + ' ' + cy + ')' }, g);
      el('rect', { x: q[0] - 19, y: cy - 7, width: 38, height: 4, fill: '#fff', opacity: .35, transform: 'rotate(' + q[1] + ' ' + q[0] + ' ' + cy + ')' }, g);
    });
    txt(g, cx + 16, cy + 31, _t('EN ESTE LABORATORIO'), { 'font-size': 15, 'font-weight': 700, 'letter-spacing': 1, fill: '#14202b' });
    el('line', { x1: cx + 16, y1: cy + 40, x2: cx + w - 16, y2: cy + 40, stroke: '#14202b', 'stroke-width': 1.4 }, g);
    txt(g, cx + 16, cy + 63, _t('g = 9,80 m/s²'), { 'font-size': 17, 'font-weight': 650, fill: '#14202b' });

    // Caja de pesas: taco de haya barnizada con una varilla para ensartar los discos
    var cj = capa.caja; vaciar(cj);
    var x0 = CAJA - 108, x1 = CAJA + 108;
    el('rect', { x: x0, y: YT, width: 216, height: 20, rx: 3, fill: 'url(#gMadera)', stroke: '#74502a' }, cj);
    for (var k = 0; k < 6; k++) el('path', { d: 'M' + (x0 + 12) + ' ' + (YT + 4 + k * 2.7) + ' C' + (x0 + 70) + ' ' + (YT + 2 + k * 2.9 + (k % 2 ? 2.4 : -1.2)) + ' ' + (x0 + 140) + ' ' + (YT + 5 + k * 2.5 + (k % 3 ? -1.6 : 1.8)) + ' ' + (x1 - 12) + ' ' + (YT + 3.4 + k * 2.8), fill: 'none', stroke: '#7c5226', 'stroke-width': .7, opacity: .26 }, cj);
    [x0, x1 - 11].forEach(function (x) { el('rect', { x: x + .5, y: YT + .5, width: 10.5, height: 19, rx: 2.5, fill: '#7a5128', opacity: .28 }, cj); });
    el('line', { x1: x0 + 3, y1: YT + 1.3, x2: x1 - 3, y2: YT + 1.3, stroke: '#fff6dc', 'stroke-width': 1.5, opacity: .8, 'stroke-linecap': 'round' }, cj);
    el('line', { x1: x0 + 3, y1: YT + 18.6, x2: x1 - 3, y2: YT + 18.6, stroke: '#4d3215', 'stroke-width': 1.4, opacity: .4, 'stroke-linecap': 'round' }, cj);
    // chapa de latón atornillada
    el('rect', { x: CAJA - 34, y: YT + 5, width: 68, height: 10, rx: 1.5, fill: 'url(#gLatonV)', stroke: '#5a4311', 'stroke-width': .6 }, cj);
    [CAJA - 29, CAJA + 29].forEach(function (x) { el('circle', { cx: x, cy: YT + 10, r: 1.7, fill: '#8a6c22', stroke: '#4f3b0c', 'stroke-width': .5 }, cj); });
    // varilla de acero y arandela de asiento
    el('rect', { x: PILA - 1.7, y: YT - 60, width: 3.4, height: 60, rx: 1.7, fill: 'url(#gHilo)', stroke: '#39434b', 'stroke-width': .5 }, cj);
    el('rect', { x: PILA - 9, y: YT - 3, width: 18, height: 3, rx: 1, fill: 'url(#gCromo)', stroke: '#4d5963', 'stroke-width': .5 }, cj);
    el('rect', { x: PORTA_CAJA - 31, y: YT - 3, width: 62, height: 3, rx: 1.2, fill: '#3b4a41', stroke: '#26312b', 'stroke-width': .5 }, cj);

    // Soporte: base de hierro esmaltado, varilla cromada, nueces y brazo
    var sp = capa.soporte; vaciar(sp);
    var bx2 = RX - 140, bw = 280, by2 = APOYO - 20;
    [bx2 + 16, bx2 + bw - 34].forEach(function (x) { el('rect', { x: x, y: APOYO - 3.5, width: 18, height: 3.5, rx: 1, fill: '#0c1013' }, sp); });
    el('path', { d: 'M' + (bx2 + 5) + ' ' + (APOYO - 2.5) + ' L' + bx2 + ' ' + (APOYO - 7) + ' L' + (bx2 + 3) + ' ' + (by2 + 3) + ' Q' + (bx2 + 4) + ' ' + by2 + ' ' + (bx2 + 9) + ' ' + by2 + ' L' + (bx2 + bw - 9) + ' ' + by2 + ' Q' + (bx2 + bw - 4) + ' ' + by2 + ' ' + (bx2 + bw - 3) + ' ' + (by2 + 3) + ' L' + (bx2 + bw) + ' ' + (APOYO - 7) + ' L' + (bx2 + bw - 5) + ' ' + (APOYO - 2.5) + ' Z', fill: 'url(#gHierro)', stroke: '#0f1418' }, sp);
    el('path', { d: 'M' + (bx2 + 9) + ' ' + (by2 + 1.5) + ' H' + (bx2 + bw - 9), stroke: '#a9b5bf', 'stroke-width': 1.3, 'stroke-linecap': 'round', opacity: .85 }, sp);
    el('path', { d: 'M' + (bx2 + 14) + ' ' + (by2 + 5.5) + ' H' + (bx2 + bw * .46), stroke: '#fff', 'stroke-width': 2.2, 'stroke-linecap': 'round', opacity: .1 }, sp);
    el('path', { d: 'M' + (bx2 + 3) + ' ' + (APOYO - 6.5) + ' H' + (bx2 + bw - 3), stroke: '#000', 'stroke-width': 1, opacity: .35 }, sp);
    // varilla (sigue por encima del encuadre) y su tuerca
    el('rect', { x: RX - 12, y: -4, width: 24, height: by2 - 2, fill: 'url(#gCromo)', stroke: '#4d5963', 'stroke-width': .9 }, sp);
    el('rect', { x: RX - 12, y: by2 - 26, width: 24, height: 18, fill: '#10181f', opacity: .16 }, sp);
    el('path', { d: 'M' + (RX - 21) + ' ' + by2 + ' V' + (by2 - 10) + ' H' + (RX + 21) + ' V' + by2 + ' Z', fill: 'url(#gCromo)', stroke: '#434e57', 'stroke-width': .8 }, sp);
    [RX - 9, RX + 9].forEach(function (x) { el('line', { x1: x, y1: by2 - 10, x2: x, y2: by2, stroke: '#3d4852', 'stroke-width': .7, opacity: .6 }, sp); });
    el('line', { x1: RX - 20, y1: by2 - 9, x2: RX + 20, y2: by2 - 9, stroke: '#fff', 'stroke-width': 1, opacity: .8 }, sp);
    // brazo cromado con el gancho del muelle
    el('rect', { x: 420, y: 32, width: RX - 12 - 420 + 8, height: 14, rx: 7, fill: 'url(#gCromoH)', stroke: '#4d5963', 'stroke-width': .9 }, sp);
    el('ellipse', { cx: 425, cy: 37, rx: 2.2, ry: 3, fill: '#fff', opacity: .7 }, sp);
    el('path', { d: 'M' + SX + ' 45 V50.5', stroke: '#27313a', 'stroke-width': 4.2, 'stroke-linecap': 'round' }, sp);
    el('path', { d: 'M' + SX + ' 45 V50.5', stroke: '#9aa5ae', 'stroke-width': 2.6, 'stroke-linecap': 'round' }, sp);
    el('rect', { x: RX - 12, y: 58, width: 24, height: 7, fill: '#10181f', opacity: .2 }, sp);
    nuez(sp, RX, 39, 48, 38);
    // pinza que sujeta la regla
    el('rect', { x: RUL + RULW - 3, y: 315, width: RX - 12 - (RUL + RULW) + 8, height: 12, fill: 'url(#gCromoH)', stroke: '#4d5963', 'stroke-width': .8 }, sp);
    el('rect', { x: RUL + RULW - 6, y: 309, width: 7, height: 24, rx: 1.5, fill: 'url(#gAlu)', stroke: '#55616b', 'stroke-width': .8 }, sp);
    el('rect', { x: RX - 12, y: 338, width: 24, height: 7, fill: '#10181f', opacity: .2 }, sp);
    nuez(sp, RX, 321, 44, 34);
  }


  // ---------- Envoltorio ----------

  LAB.cartelHooke = function (padre, o) {
    o = o || {};
    var g = abrir(padre, o, 712, 44); instalarDefs();
    if (o.titulo) MAPA['EN ESTE LABORATORIO'] = o.titulo;
    if (o.texto) MAPA['g = 9,80 m/s²'] = o.texto;
    capa.fondo = fuera(); capa.caja = fuera(); capa.soporte = fuera(); capa.cartel = el('g', { filter: 'url(#fMuro)' }, g);
    dibujarFondo();
    return g;
  };


})();
