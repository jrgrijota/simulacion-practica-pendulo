'use strict';
// ============================================================
//  Péndulo simple · banco de laboratorio (SVG)
//  Escala única: 1 px = 1 mm, vista frontal, luz arriba a la
//  izquierda, encimera en y = 620. El material sale de
//  js/kit-pendulo.js y de la biblioteca (js/lab/).
// ============================================================

const K = window.KIT;
const W = K.W, H = K.H, APOYO = K.APOYO;
const XV = 300;                                   // varilla del soporte
const P = { x: 560, y: 66 };                      // punto de giro: borde inferior de las mordazas
const R_TRANS = 150;                              // radio del transportador
const X_REGLA = 548;                              // borde de la escala de la regla (el hilo cuelga 12 mm a su derecha)
const X_COLA = 284.5, Y_COLA = 44, COLA = 560;    // cabo libre del hilo: L + cola = 560 mm
const L_MIN = 180, L_MAX = 525;                   // mm, del punto de giro al centro de la esfera
const R_BOLA = 15, NUDO = 21;                     // radio de la esfera y distancia del centro al nudo de la armella
const X_MAX = 232, ANG_MAX = 45;                  // hasta dónde se puede apartar la esfera
const LARGO = { x: 132, y: 404, pinza: 36 };      // péndulo largo: vertical, altura del centro de masas y dónde lo retiene la pinza
const TACO_X = 114;
const CRONO_X = 848;
const LUPA = { x: 838, y: 142, r: 96, z: 3 };
const OJO_X = 620;
const PARALAJE = .92;                             // la regla está 25 mm detrás de la esfera y el ojo, a 30 cm

let svg = null;
const capa = {};
const vaciar = K.vaciar;
const rad = d => d * Math.PI / 180, grados = r => r * 180 / Math.PI;

function interactivo(g, rotulo, rol) {
    g.setAttribute('class', 'coger');
    g.setAttribute('tabindex', '0');
    g.setAttribute('role', rol || 'button');
    g.setAttribute('aria-label', rotulo);
}
function marcoFoco(g, x, y, w, h, r) {
    return K.el('rect', { class: 'foco', x, y, width: w, height: h, rx: r || 8, fill: 'none', stroke: '#005a80', 'stroke-width': 3, 'stroke-dasharray': '7 4' }, g);
}
function zona(g, x, y, w, h) { return K.el('rect', { x, y, width: w, height: h, fill: '#fff', opacity: 0 }, g); }

function crearLienzo() {
    const cont = document.getElementById('lienzo');
    cont.innerHTML = '';
    svg = K.el('svg', { id: 'svg', viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: 'group', 'aria-label': i18n.t('Banco de laboratorio') }, cont);
    K.defs(svg);
    capa.fondo = K.g(svg);
    capa.pared = K.g(svg);        // transportador y regla, pegados a la pared
    capa.sombras = K.g(svg);      // sombras de los dos péndulos sobre la pared
    capa.soporte = K.g(svg);
    capa.cola = K.g(svg);
    capa.largo = K.g(svg);
    capa.pendulo = K.g(svg);
    capa.taco = K.g(svg);         // el taco y el cronómetro están más cerca del borde del banco: el péndulo pasa por detrás
    capa.crono = K.g(svg);
    capa.ojo = K.g(svg);
    capa.vista = K.g(svg);
    capa.pulso = K.g(svg, { class: 'pulso' });
}

// ── Lo que no cambia ───────────────────────────────────────
function dibujarBanco() {
    crearLienzo();
    const T = s => i18n.t(s);
    vaciar(capa.fondo);
    K.fondo(capa.fondo, { placas: [
        { x: 112, texto: T('Esferas de Ø 30 mm') },
        { x: CRONO_X, texto: T('Cronómetro · 0,01 s') }] });
    capa.placaLargo = K.g(capa.fondo);
    K.sombra(capa.fondo, XV + 13, 150, .34);
    K.sombra(capa.fondo, TACO_X, 174, .24);
    K.sombra(capa.fondo, CRONO_X, 150, .3);

    // cartel plastificado: dónde está el laboratorio (g depende de la latitud y de la altitud)
    window.LAB.cartelHooke(capa.pared, { x: 46, y: 150, titulo: T('LATITUD Y ALTITUD'), texto: T('40° N · 650 m') });
    K.transportador(capa.pared, P.x, P.y, R_TRANS);
    K.regla(capa.pared, X_REGLA, P.y, 540);

    K.soporte(capa.soporte, XV, 20);
    K.brazo(capa.soporte, XV, P.x, P.y);
    capa.pinza = K.g(capa.soporte);

    // cabo libre del hilo con su cuenta
    capa.hiloCola = K.el('path', { fill: 'none', stroke: '#2e3840', 'stroke-width': 1.3, 'stroke-linejoin': 'round' }, capa.cola);
    capa.cuenta = K.g(capa.cola);
    interactivo(capa.cuenta, T('Cabo del hilo. Flechas arriba y abajo: alargar o acortar el péndulo.'), 'slider');
    zona(capa.cuenta, -22, -24, 44, 50);
    K.cuenta(capa.cuenta);
    marcoFoco(capa.cuenta, -16, -16, 32, 36);

    // taco con las esferas que no están colgadas
    K.taco(capa.taco, TACO_X, BOLAS.map(b => i18n.num(b.masa, 0) + ' g'));
    capa.enTaco = {};
    BOLAS.forEach((b, i) => {
        const g = capa.enTaco[b.id] = K.g(capa.taco, { transform: `translate(${TACO_X + K.TACO_DX[i]} ${APOYO - 22 - R_BOLA + 3})` });
        interactivo(g, T('Esfera de {m}, {g} g. Intro: colgarla del hilo.').replace('{m}', T(b.nombre)).replace('{g}', i18n.num(b.masa, 0)));
        K.esfera(g, b.id);
        zona(g, -19, -24, 38, 44);
        marcoFoco(g, -20, -25, 40, 46);
    });

    // cronómetro
    capa.cronoG = K.crono(capa.crono, CRONO_X);
    interactivo(capa.cronoG._marcha, T('Cronómetro: poner en marcha o parar. También con la barra espaciadora.'));
    capa.cronoG._marcha.setAttribute('class', 'tecla coger');
    marcoFoco(capa.cronoG._marcha, CRONO_X - 85, APOYO - 40, 116, 32);
    interactivo(capa.cronoG._cero, T('Cronómetro: poner a cero.'));
    capa.cronoG._cero.setAttribute('class', 'tecla coger');
    marcoFoco(capa.cronoG._cero, CRONO_X + 32, APOYO - 40, 53, 32);

    // péndulo largo: su gancho queda por encima del encuadre
    K.pinzaPared(capa.largo, LARGO.pinza - 13, LARGO.y - 52);
    capa.hiloLargo = K.hilo(capa.largo);
    capa.plomada = K.g(capa.largo);
    interactivo(capa.plomada, T('Péndulo largo. Intro: sacarlo de la pinza y soltarlo, o volver a sujetarlo.'));
    capa.plomadaG = K.plomada(capa.plomada, '');
    zona(capa.plomada, -20, -34, 68, 68);
    marcoFoco(capa.plomada, -20, -32, 68, 64);

    // péndulo: sombras, hilo y esfera
    capa.sombraHilo = K.el('line', { stroke: '#1c2b38', 'stroke-width': 1.6, opacity: .1 }, capa.sombras);
    capa.sombraBola = K.el('circle', { r: 19, fill: 'url(#gSombraBola)' }, capa.sombras);
    capa.sombraLargo = K.el('ellipse', { rx: 18, ry: 28, fill: 'url(#gSombraBola)' }, capa.sombras);
    capa.hilo = K.hilo(capa.pendulo);
    capa.bola = K.g(capa.pendulo);
    interactivo(capa.bola, T('Esfera del péndulo. Flechas: apartarla. Intro: soltarla.'));

    // ojo para leer la regla sin paralaje
    capa.ojoG = window.LAB.ojoHooke(capa.ojo, { x: 0, y: 0, linea: 38 });
    interactivo(capa.ojo, T('Ojo. Flechas arriba y abajo: ponerlo a la altura de lo que lees en la regla.'), 'slider');
    zona(capa.ojoG, -30, -36, 60, 72);
    marcoFoco(capa.ojoG, -27, -34, 54, 68, 20);

    renderPlacaLargo(); renderPinza(); renderCola(); renderTaco(); renderLargo(); renderPendulo(); renderOjo(); renderVista(); renderCrono();
}

function renderPlacaLargo() {
    vaciar(capa.placaLargo);
    K.placa(capa.placaLargo, 520, i18n.t('Péndulo largo {n}', { n: E.largo.id }));
    capa.plomadaG._txt.textContent = String(E.largo.id);
}
function renderPinza() { vaciar(capa.pinza); K.pinza(capa.pinza, P.x, P.y, !!E.cuentaCogida); }

// El hilo sube por las mordazas, corre sobre el brazo, pasa por encima de la nuez y cuelga al otro lado de la varilla
function renderCola() {
    const yc = Y_COLA + (COLA - E.p.L);
    capa.hiloCola.setAttribute('d', `M${P.x} ${P.y - 17} V${P.y - 23.4} H${XV + 17} L${XV + 14} ${P.y - 29.6} H${XV - 13} Q${X_COLA} ${P.y - 29.6} ${X_COLA} ${P.y - 22} V${yc - 8}`);
    capa.cuenta.setAttribute('transform', `translate(${X_COLA} ${yc})`);
    capa.cuenta.setAttribute('aria-valuetext', i18n.t('Péndulo de {l} cm', { l: i18n.num(E.p.L / 10, 1) }));
}

function renderTaco() {
    BOLAS.forEach(b => { capa.enTaco[b.id].style.display = E.bola === b.id ? 'none' : ''; });
}

// Posición del centro de la esfera para un ángulo dado
function posBola(th) { return { x: P.x + E.p.L * Math.sin(th), y: P.y + E.p.L * Math.cos(th) }; }
let bolaDibujada = null;
function renderPendulo() {
    const th = E.p.th, q = posBola(th), n = E.p.L - NUDO;
    if (bolaDibujada !== E.bola) {
        vaciar(capa.bola);
        K.esfera(capa.bola, E.bola);
        zona(capa.bola, -24, -28, 48, 52);
        marcoFoco(capa.bola, -21, -26, 42, 46, 21);
        bolaDibujada = E.bola;
    }
    capa.bola.setAttribute('transform', `translate(${q.x.toFixed(2)} ${q.y.toFixed(2)})`);
    capa.bola.querySelector('.armella').setAttribute('transform', `rotate(${(-grados(th)).toFixed(2)})`);
    const hx = P.x + n * Math.sin(th), hy = P.y + n * Math.cos(th);
    K.ponHilo(capa.hilo, P.x, P.y, hx, hy);
    capa.sombraBola.setAttribute('cx', q.x + 7); capa.sombraBola.setAttribute('cy', Math.min(q.y + 9, APOYO - 30));
    capa.sombraHilo.setAttribute('x1', P.x + 7); capa.sombraHilo.setAttribute('y1', P.y + 9);
    capa.sombraHilo.setAttribute('x2', hx + 7); capa.sombraHilo.setAttribute('y2', hy + 9);
}

function posLargo(th) { const L = E.largo.L; return { x: LARGO.x + L * Math.sin(th), y: LARGO.y - L + L * Math.cos(th) }; }
function renderLargo() {
    const th = E.t.th, q = posLargo(th), L = E.largo.L;
    capa.plomada.setAttribute('transform', `translate(${q.x.toFixed(2)} ${q.y.toFixed(2)}) rotate(${(-grados(th)).toFixed(2)})`);
    // el hilo entra por arriba del encuadre, camino de su gancho
    const y0 = -6, f = (y0 - (LARGO.y - L)) / Math.cos(th), n = L - 27;
    K.ponHilo(capa.hiloLargo, LARGO.x + f * Math.sin(th), y0, LARGO.x + n * Math.sin(th), LARGO.y - L + n * Math.cos(th));
    capa.sombraLargo.setAttribute('cx', q.x + 7); capa.sombraLargo.setAttribute('cy', q.y + 9);
}

function renderOjo() {
    capa.ojo.style.display = E.p.est === 'reposo' ? '' : 'none';
    capa.ojoG.setAttribute('transform', `translate(${OJO_X} ${(P.y + E.ojo).toFixed(1)})`);
    capa.ojo.setAttribute('aria-valuetext', i18n.t('Ojo a la altura de {v} cm', { v: i18n.num(E.ojo / 10, 1) }));
}

// ── Vista ampliada ×3 ──────────────────────────────────────
// En reposo: la regla y la esfera a la altura del ojo. Con la esfera en la mano: el transportador donde lo cruza el hilo.
function vistaRegla(c, _x, _y, R) {
    const z = LUPA.z, ve = E.ojo, X = x => (x - 557) * z, el = K.el;
    const Yb = v => (v - ve) * z;                         // plano de la esfera
    const Yr = v => (v - ve) * z * PARALAJE;              // la regla, más lejos, se ve algo más pequeña
    // regla
    el('rect', { x: -R, y: -R, width: R + X(X_REGLA), height: 2 * R, fill: 'url(#gReglaZ)' }, c);
    el('line', { x1: X(X_REGLA) - 2, y1: -R, x2: X(X_REGLA) - 2, y2: R, stroke: '#fff', 'stroke-width': 4 }, c);
    el('line', { x1: X(X_REGLA), y1: -R, x2: X(X_REGLA), y2: R, stroke: '#8c9690', 'stroke-width': 1.6 }, c);
    for (let v = Math.floor(ve - 36); v <= Math.ceil(ve + 36); v++) {
        if (v < 0 || v > 540) continue;
        const y = Yr(v), len = v % 10 === 0 ? 34 : v % 5 === 0 ? 24 : 14, x0 = X(X_REGLA);
        el('line', { x1: x0, y1: y, x2: x0 - len, y2: y, stroke: '#14202b', 'stroke-width': v % 10 === 0 ? 1.8 : v % 5 === 0 ? 1.3 : .9 }, c);
        if (v % 10 === 0) K.txt(c, x0 - 39, y + 8, String(v / 10), { 'font-size': 22, 'font-weight': 650, fill: '#14202b', 'text-anchor': 'end', 'letter-spacing': -1 });
    }
    // sombra de la esfera y del hilo sobre la regla
    const yc = Yb(E.p.L), reposo = E.p.est === 'reposo';
    if (reposo) {
        el('circle', { cx: X(P.x) + 12, cy: yc + 15, r: R_BOLA * z + 6, fill: 'url(#gSombraBola)' }, c);
        el('line', { x1: X(P.x), y1: -R, x2: X(P.x), y2: yc - NUDO * z, stroke: '#2e3840', 'stroke-width': 2.6 }, c);
        el('line', { x1: X(P.x) - .7, y1: -R, x2: X(P.x) - .8, y2: yc - NUDO * z, stroke: '#c9d1d7', 'stroke-width': 1, opacity: .8 }, c);
        const b = K.g(c, { transform: `translate(${X(P.x)} ${yc}) scale(${z})` });
        K.esfera(b, E.bola);
    }
}
function vistaAngulo(c, _x, _y, R) {
    const z = LUPA.z, th = E.p.th, rc = R_TRANS - 14, el = K.el;
    const cx = rc * Math.sin(th), cy = rc * Math.cos(th);
    const pt = (r, a) => [(r * Math.sin(a) - cx) * z, (r * Math.cos(a) - cy) * z];
    // plástico blanco del transportador y su borde
    const A = rad(64), a0 = pt(R_TRANS, -A), a1 = pt(R_TRANS, A), o = pt(0, 0);
    el('path', { d: `M${o[0]} ${o[1]} L${a1[0]} ${a1[1]} A${R_TRANS * z} ${R_TRANS * z} 0 0 1 ${a0[0]} ${a0[1]} Z`, fill: '#fbfcfc', stroke: '#b3bec7', 'stroke-width': 2 }, c);
    const d0 = Math.round(grados(th));
    for (let d = d0 - 12; d <= d0 + 12; d++) {
        if (Math.abs(d) > 60) continue;
        const a = rad(d), len = d % 10 === 0 ? 17 : d % 5 === 0 ? 12 : 7, q0 = pt(R_TRANS - 2, a), q1 = pt(R_TRANS - 2 - len, a);
        el('line', { x1: q0[0], y1: q0[1], x2: q1[0], y2: q1[1], stroke: '#14202b', 'stroke-width': d % 10 === 0 ? 3 : d % 5 === 0 ? 2.2 : 1.5 }, c);
        if (d % 5 === 0) { const q = pt(R_TRANS - 29, a); K.txt(c, q[0], q[1] + 8, String(Math.abs(d)), { 'font-size': d % 10 === 0 ? 22 : 17, 'font-weight': 650, fill: d % 10 === 0 ? '#14202b' : '#4a5863', 'text-anchor': 'middle', 'letter-spacing': -1 }); }
    }
    // el hilo, por delante
    const h0 = pt(rc - 60, th), h1 = pt(rc + 60, th);
    el('line', { x1: h0[0] + 5, y1: h0[1] + 7, x2: h1[0] + 5, y2: h1[1] + 7, stroke: '#1c2b38', 'stroke-width': 4, opacity: .12 }, c);
    el('line', { x1: h0[0], y1: h0[1], x2: h1[0], y2: h1[1], stroke: '#2e3840', 'stroke-width': 3.2 }, c);
    el('line', { x1: h0[0] - .8, y1: h0[1], x2: h1[0] - .8, y2: h1[1], stroke: '#c9d1d7', 'stroke-width': 1, opacity: .8 }, c);
}
function renderVista() {
    vaciar(capa.vista);
    const angulo = E.p.est === 'cogido';
    window.LAB.lupaHooke(capa.vista, { x: LUPA.x, y: LUPA.y, radio: LUPA.r, flecha: !angulo,
        titulo: i18n.t(angulo ? 'ÁNGULO ×3' : 'VISTA AMPLIADA ×3'),
        contenido: angulo ? vistaAngulo : vistaRegla });
}

function renderCrono() {
    K.cronoPantalla(capa.cronoG, E.cr.valor);
    const o = document.getElementById('crono-movil');
    if (o) o.textContent = K.cronoTexto(E.cr.valor) + ' s';
}

// Halo que marca, en el nivel guiado, qué objeto toca manejar
function renderPulso(q) {
    vaciar(capa.pulso);
    if (!q) return;
    K.el('circle', { cx: q.x, cy: q.y, r: q.r || 22, fill: 'none', stroke: '#0078aa', 'stroke-width': 3 }, capa.pulso);
}
