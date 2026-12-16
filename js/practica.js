'use strict';
// ============================================================
//  Péndulo simple: medir g · práctica de laboratorio
//  Estado, física y manejo del banco. El dibujo está en banco.js
//  y el guion y el cuaderno, en cuaderno.js.
//
//  Criterio: nada de ruido oculto. El tiempo corre a su ritmo
//  real y el cronómetro lo pulsa el alumno: el error de cada
//  medida es el de su dedo y el de su cuenta. A eso se suman las
//  causas que se ven: soltar desde un ángulo grande, medir la
//  longitud hasta el nudo y no hasta el centro de la esfera, o
//  leer la regla con el ojo a otra altura (paralaje).
//  Todo se maneja con gestos sobre el material: la esfera se
//  aparta y se suelta, la cuenta roja del cabo del hilo sube y
//  baja, las esferas se llevan al hilo y el cronómetro se pulsa.
// ============================================================

const REDUCIDO = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const CLAVE_TEMA = 'sim-practica-pendulo-tema';
const H_PASO = 0.0005;        // s: paso de integración
const TAU_LARGO = 420;        // s: lo que tarda en amortiguarse el péndulo largo

// ── Estado ─────────────────────────────────────────────────
const E = {
    nivel: 'guiada', curso: 'eso', tema: 'claro', fijo: false, largo: null,
    bola: 'acero', ts: 0, ojo: 300,
    p: { L: 430, th: 0, om: 0, est: 'reposo', fase: 0, fi: 0 },     // péndulo del soporte (L en mm)
    t: { th: 0, om: 0, est: 'pinza', fase: 0, fi: 0 },              // péndulo largo
    cr: { marcha: false, t0: 0, valor: 0, ini: null },
    medidas: [], aviso: null, cuentaCogida: false, panX: 0, bloqueado: false,
};
let ahora = 0;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const guiada = () => E.nivel === 'guiada';
const bolaActual = () => BOLAS.find(b => b.id === E.bola);
const thPinza = () => Math.asin((LARGO.pinza - LARGO.x) / E.largo.L);

// ── Física ─────────────────────────────────────────────────
// Longitud equivalente en metros: la esfera no es un punto (I = m·L² + 2/5·m·r²)
function lEq(Lmm) { return Lmm / 1000 * (1 + 0.4 * (R_BOLA / Lmm) * (R_BOLA / Lmm)); }
function w2P() { return G / lEq(E.p.L); }
function w2T() { return G / (E.largo.L / 1000); }
// Periodo real para una amplitud dada (rad): serie del péndulo no armónico
function periodo(w2, amp) { const a2 = amp * amp; return 2 * Math.PI / Math.sqrt(w2) * (1 + a2 / 16 + 11 * a2 * a2 / 3072 + 173 * a2 * a2 * a2 / 737280); }
function amplitud(q, w2) { return Math.acos(clamp(Math.cos(q.th) - q.om * q.om / (2 * w2), -1, 1)); }
function integrar(q, w2, tau, dt) {
    let n = Math.max(1, Math.ceil(dt / H_PASO)); const h = dt / n;
    while (n--) { q.om += (-w2 * Math.sin(q.th) - 2 * q.om / tau) * h; q.th += q.om * h; }
}
// La fase crece 2π por oscilación completa: con ella el técnico sabe cuántas hubo entre dos pulsaciones
function sumarFase(q, w2) {
    const fi = Math.atan2(-q.om / Math.sqrt(w2), q.th);
    let d = fi - q.fi; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
    q.fase += d; q.fi = fi;
}
function avanzar(dt) {
    const p = E.p, t = E.t;
    if (p.est === 'libre') {
        const w2 = w2P();
        integrar(p, w2, bolaActual().tau, dt); sumarFase(p, w2);
        if (amplitud(p, w2) < rad(0.1)) { p.th = 0; p.om = 0; p.est = 'reposo'; }
    }
    if (t.est === 'libre') {
        const w2 = w2T();
        integrar(t, w2, TAU_LARGO, dt); sumarFase(t, w2);
        if (amplitud(t, w2) < rad(0.03)) { t.th = 0; t.om = 0; t.est = 'reposo'; }
    }
    E.ts += dt;
}
function soltar(q, w2) { q.om = 0; q.est = 'libre'; q.fi = Math.atan2(0, q.th); }

// Foto de los dos péndulos en un instante entre dos fotogramas (el de la pulsación del cronómetro)
function foto(extra) {
    const copia = (q, w2, tau) => {
        const c = { th: q.th, om: q.om, fase: q.fase, fi: q.fi, est: q.est };
        if (c.est === 'libre' && extra > 0) { integrar(c, w2, tau, extra); sumarFase(c, w2); }
        return { fase: c.fase, amp: c.est === 'libre' ? amplitud(c, w2) : 0, th: c.th, movia: c.est === 'libre' };
    };
    return { t: E.ts + extra, p: copia(E.p, w2P(), bolaActual().tau), l: copia(E.t, w2T(), TAU_LARGO), bola: E.bola, L: E.p.L, largo: E.largo.id };
}

// ── Cronómetro ─────────────────────────────────────────────
function pulsarCrono(ev) {
    const extra = ev && ev.timeStamp ? clamp((ev.timeStamp - previo) / 1000, 0, 0.05) : 0;
    const f = foto(extra), c = E.cr;
    if (!c.marcha) { c.marcha = true; c.t0 = f.t - c.valor; c.ini = c.valor > 0 ? null : f; }
    else {
        c.marcha = false; c.valor = f.t - c.t0;
        if (c.ini) registrarMedida(c.ini, f);
    }
    renderCrono();
}
function ceroCrono() { const c = E.cr; c.marcha = false; c.valor = 0; c.ini = null; renderCrono(); }
function registrarMedida(a, b) {
    const dur = b.t - a.t, w2p = G / lEq(a.L), w2l = w2T();
    const lado = (x, y, w2) => ({ n: (y.fase - x.fase) / (2 * Math.PI), amp: grados(x.amp), ampFin: grados(y.amp), movia: x.movia && y.movia, mov0: x.movia, mov1: y.movia,
        centro: x.amp > 0 && Math.abs(x.th) < 0.4 * x.amp, T: periodo(w2, (x.amp + y.amp) / 2) });
    E.medidas.push({ id: E.medidas.length + 1, dur, valor: Math.floor(dur * 100 + 1e-6) / 100, bola: a.bola, L: a.L, cambio: a.bola !== b.bola || a.L !== b.L, largo: a.largo,
        p: lado(a.p, b.p, w2p), l: lado(a.l, b.l, w2l), usado: false });
    if (guiada()) actualizarInterfaz();
}

// ── Parámetros del enlace ──────────────────────────────────
function buscarLargo(id) { return LARGOS_GUIADA.concat(LARGOS_LIBRE).find(c => String(c.id) === String(id).toUpperCase()); }
function listaLargos() { return guiada() ? LARGOS_GUIADA : LARGOS_LIBRE; }
function leerParametros() {
    const p = new URLSearchParams(location.search);
    const pedido = p.get('largo') ? buscarLargo(p.get('largo')) : null;
    if (p.get('nivel') === 'libre' || (pedido && !pedido.guiada && p.get('nivel') !== 'guiada')) E.nivel = 'libre';
    if (/^bach/i.test(p.get('curso') || '')) E.curso = 'bach';
    const lista = listaLargos();
    E.largo = pedido && lista.includes(pedido) ? pedido : guiada() ? lista[0] : lista[Math.floor(Math.random() * lista.length)];
    E.fijo = p.get('fijo') === '1' && E.largo === pedido;
    let tema = p.get('tema');
    const valido = t => ['claro', 'oscuro', 'contraste'].includes(t);
    if (!valido(tema)) { try { tema = localStorage.getItem(CLAVE_TEMA); } catch (e) { tema = null; } }
    if (valido(tema)) E.tema = tema;
}
function rellenarLargos() {
    const sel = document.getElementById('select-largo');
    sel.innerHTML = '';
    listaLargos().forEach(c => { const o = document.createElement('option'); o.value = c.id; o.textContent = i18n.t('Péndulo largo {n}', { n: c.id }); sel.appendChild(o); });
    sel.value = String(E.largo.id);
}
function enlaceClase() {
    const u = new URL(location.href), p = new URLSearchParams();
    if (i18n.lang !== 'es') p.set('lang', i18n.lang);
    p.set('nivel', E.nivel); p.set('curso', E.curso); p.set('largo', E.largo.id); p.set('fijo', 1);
    u.search = p.toString(); u.hash = '';
    return u.toString();
}

// ── Empezar ────────────────────────────────────────────────
function reiniciar() {
    Object.assign(E, { bola: 'acero', ts: 0, ojo: 300, medidas: [], aviso: null, cuentaCogida: false });
    Object.assign(E.p, { L: 430, th: 0, om: 0, est: 'reposo', fase: 0, fi: 0 });
    Object.assign(E.t, { th: thPinza(), om: 0, est: 'pinza', fase: 0, fi: 0 });
    Object.assign(E.cr, { marcha: false, t0: 0, valor: 0, ini: null });
    arrastre = null;
    cuadernoNuevo();
    bolaDibujada = null;
    dibujarBanco();
    prepararTeclasBanco();
    Object.keys(visto).forEach(k => delete visto[k]);
    pasoAnterior = -1;
    actualizarMandos();
    actualizarInterfaz();
}
// Antes de borrar un cuaderno con trabajo hecho se pide un segundo toque
let confirma = { que: '', t: 0 };
function hayTrabajo() { return guiada() ? Object.values(CU.ok).some(Boolean) : E.medidas.length > 2; }
function seguro(que) {
    if (!hayTrabajo() || (confirma.que === que && ahora - confirma.t < 6000)) { confirma = { que: '', t: 0 }; return true; }
    confirma = { que, t: ahora };
    aviso(i18n.t('Se borrará todo lo que llevas hecho. Pulsa otra vez para confirmar.'));
    return false;
}
function elegirLargo(id) {
    E.largo = listaLargos().find(c => String(c.id) === String(id)) || E.largo;
    document.getElementById('select-largo').value = String(E.largo.id);
    reiniciar();
}

// ── Guardar el cuaderno ────────────────────────────────────
// Se guarda en la pestaña (sessionStorage): recargar la página no borra el trabajo,
// y quien abra la práctica en otra pestaña o después de cerrarla empieza de cero.
const CLAVE_CUADERNO = 'sim-practica-pendulo-cuaderno';
let guardado = null;
function guardarCuaderno() {
    if (arrastre) return;
    let txt = '';
    if (hayTrabajo()) {
        const fila = {}; Object.keys(CU.fila).forEach(k => { fila[k] = CU.fila[k].id; });
        txt = JSON.stringify({ v: 1, nivel: E.nivel, curso: E.curso, largo: E.largo.id, bola: E.bola, L: E.p.L, ojo: E.ojo, crono: E.cr.marcha ? 0 : E.cr.valor,
            medidas: E.medidas, cu: Object.assign({}, CU, { fila, tira: null, tecGraf: null }) });
    }
    if (txt === guardado) return;
    guardado = txt;
    try { if (txt) sessionStorage.setItem(CLAVE_CUADERNO, txt); else sessionStorage.removeItem(CLAVE_CUADERNO); } catch (e) { /* sin almacenamiento */ }
}
function recuperarCuaderno() {
    let d = null;
    try { d = JSON.parse(sessionStorage.getItem(CLAVE_CUADERNO) || 'null'); } catch (e) { d = null; }
    if (!d || d.v !== 1 || !Array.isArray(d.medidas) || !d.cu) return false;
    const p = new URLSearchParams(location.search), largo = buscarLargo(d.largo);
    // el enlace del docente manda: solo se recupera si lo guardado es de la misma práctica
    if (!largo || (p.get('nivel') && d.nivel !== E.nivel) || (p.get('largo') && largo !== E.largo)) return false;
    try {
        setNivel(d.nivel === 'libre' ? 'libre' : 'guiada');
        if (!p.get('curso')) setCurso(d.curso === 'bach' ? 'bach' : 'eso');
        if (!listaLargos().includes(largo)) return false;
        E.largo = largo; rellenarLargos(); reiniciar();
        E.bola = BOLAS.some(b => b.id === d.bola) ? d.bola : 'acero';
        E.p.L = clamp(+d.L || 430, L_MIN, L_MAX); E.ojo = clamp(+d.ojo || 300, 150, 545);
        E.medidas = d.medidas; E.cr.valor = +d.crono || 0;
        const fila = {}; Object.keys(d.cu.fila || {}).forEach(k => { const m = E.medidas.find(x => x.id === d.cu.fila[k]); if (m) fila[k] = m; });
        Object.assign(CU, d.cu, { fila, tira: null, tecGraf: null });
        renderTaco(); renderCrono(); actualizarInterfaz();
        aviso(i18n.t('Sigues donde lo dejaste. Para empezar de cero, pulsa ↺.'));
        return true;
    } catch (e) { console.error(e); try { sessionStorage.removeItem(CLAVE_CUADERNO); } catch (e2) { /* */ } cuadernoNuevo(); reiniciar(); return false; }
}

// ── Avisos ─────────────────────────────────────────────────
function aviso(texto) { E.aviso = { txt: texto, t: ahora }; anunciar(texto); }
let ultimoAnuncio = '';
function anunciar(texto) {
    const a = document.getElementById('anuncio');
    a.textContent = texto === ultimoAnuncio ? texto + ' ' : texto;
    ultimoAnuncio = a.textContent;
}
let chipAnterior = '';
function renderChip() {
    const chip = document.getElementById('chip');
    if (E.aviso && ahora - E.aviso.t > 5200) E.aviso = null;
    const txt = E.aviso ? E.aviso.txt : '';
    if (txt === chipAnterior) return;
    chipAnterior = txt;
    chip.hidden = !txt; chip.className = 'estado aviso'; chip.textContent = txt;
}

// ── Acciones sobre el material ─────────────────────────────
function pararPendulo() { const p = E.p; p.th = 0; p.om = 0; p.est = 'reposo'; }
function ponerAngulo(th) {
    const p = E.p, lim = Math.min(rad(ANG_MAX), Math.asin(Math.min(1, X_MAX / p.L)));
    p.th = clamp(th, -lim, lim); p.om = 0; p.est = 'cogido';
}
function soltarPendulo() {
    const p = E.p;
    if (Math.abs(p.th) < rad(0.8)) { pararPendulo(); return; }
    soltar(p, w2P());
    anunciar(i18n.t('Esfera suelta.'));
}
function ponerLongitud(L) {
    if (E.p.est !== 'reposo') { aviso(i18n.t('Para antes el péndulo: toca la esfera.')); return false; }
    E.p.L = clamp(Math.round(L * 10) / 10, L_MIN, L_MAX);
    return true;
}
function colgar(id) {
    if (id === E.bola) return;
    if (E.p.est !== 'reposo') { aviso(i18n.t('Para antes el péndulo: toca la esfera.')); return; }
    E.bola = id;
    const b = bolaActual();
    anunciar(i18n.t('Colgada la esfera de {m}, {g} g.', { m: i18n.t(b.nombre), g: b.masa }));
    renderTaco(); renderPendulo(); renderVista();
    if (guiada()) actualizarInterfaz();
}
function ponerLargo(x) {
    const t = E.t, L = E.largo.L;
    t.th = Math.asin(clamp(x, LARGO.pinza, LARGO.x + 100) / L - LARGO.x / L); t.om = 0; t.est = 'cogido';
}
function soltarLargo() {
    const t = E.t, x = LARGO.x + E.largo.L * Math.sin(t.th);
    if (x < LARGO.pinza + 9) { t.th = thPinza(); t.est = 'pinza'; t.om = 0; }
    else if (Math.abs(x - LARGO.x) < 3) { t.th = 0; t.om = 0; t.est = 'reposo'; }
    else soltar(t, w2T());
}
function alternarLargo() {
    const t = E.t;
    if (t.est === 'pinza') { soltar(t, w2T()); anunciar(i18n.t('Péndulo largo suelto.')); }
    else { t.th = thPinza(); t.om = 0; t.est = 'pinza'; anunciar(i18n.t('Péndulo largo sujeto en su pinza.')); }
}
function moverOjo(v) { E.ojo = clamp(Math.round(v * 10) / 10, 150, 545); }

function describirInstrumentos() {
    const T = (s, v) => i18n.t(s, v), p = E.p;
    const partes = [
        T('Cronómetro: {v} s, {e}.', { v: K.cronoTexto(E.cr.valor), e: T(E.cr.marcha ? 'en marcha' : 'parado') }),
        T('Péndulo con la esfera de {m}, {e}.', { m: T(bolaActual().nombre), e: T(p.est === 'reposo' ? 'en reposo' : p.est === 'cogido' ? 'apartado ' + i18n.num(Math.abs(grados(p.th)), 0) + '°' : 'oscilando') }),
        T('En la regla, a la altura del ojo: {v} cm. La esfera va de {a} a {b} cm.', { v: i18n.num(E.ojo / 10, 1), a: i18n.num((p.L - R_BOLA) / 10, 1), b: i18n.num((p.L + R_BOLA) / 10, 1) }),
    ];
    aviso(partes.join(' '));
}

// ── Bucle ──────────────────────────────────────────────────
const visto = {};
function cambia(clave, valor) { if (visto[clave] === valor) return false; visto[clave] = valor; return true; }
let previo = 0, pasoAnterior = -1;
function tic(t) {
    ahora = t;
    const dt = Math.min(0.05, Math.max(0, (t - previo) / 1000 || 0));
    previo = t;
    if (!E.bloqueado) {
        avanzar(dt);
        if (E.cr.marcha) E.cr.valor = E.ts - E.cr.t0;
        try {   // un fallo en el cuaderno no debe parar el banco
            const paso = pasoActual();
            if (paso !== pasoAnterior) { pasoAnterior = paso; actualizarInterfaz(); }
        } catch (err) { console.error(err); }
        const p = E.p, l = E.t;
        if (cambia('pend', [p.th.toFixed(4), p.L, E.bola].join('|'))) renderPendulo();
        if (cambia('largo', l.th.toFixed(5))) renderLargo();
        if (cambia('crono', Math.floor(E.cr.valor * 100 + 1e-6))) renderCrono();
        if (cambia('cola', p.L + '|' + E.cuentaCogida)) { renderCola(); renderPinza(); }
        if (cambia('ojo', E.ojo + '|' + p.est)) renderOjo();
        const vista = p.est === 'cogido' ? 'a' + p.th.toFixed(3) : p.est + '|' + E.ojo + '|' + p.L + '|' + E.bola;
        if (cambia('vista', vista)) renderVista();
        const viva = p.est !== 'libre' && !(arrastre && (arrastre.que === 'largo' || arrastre.que === 'taco'));
        if (cambia('vistaOp', viva)) capa.vista.setAttribute('opacity', viva ? 1 : .4);
        if (cambia('pulso', objetoDelPaso())) renderPulso(posPulso(objetoDelPaso()));
    }
    renderChip();
    requestAnimationFrame(tic);
}
// Objeto del banco que toca manejar en el paso guiado
function objetoDelPaso() {
    if (!guiada() || arrastre) return '';
    const paso = pasoActual(), p = E.p;
    if (paso === 1) return CU.tocado.cuenta ? (CU.tocado.ojo ? '' : 'ojo') : 'cuenta';
    if (paso === 2 && !CU.tocado.bola) return 'bola';
    if (paso === 4 && p.est === 'reposo' && !CU.tocado.taco) return 'taco';
    if (paso === 6 && p.est === 'reposo' && !CU.tocado.cuenta6) return 'cuenta';
    if (paso === 9 && E.t.est === 'pinza') return 'largo';
    return '';
}
function posPulso(q) {
    if (q === 'cuenta') return { x: X_COLA, y: Y_COLA + COLA - E.p.L, r: 17 };
    if (q === 'ojo') return { x: OJO_X, y: P.y + E.ojo, r: 28 };
    if (q === 'bola') return { x: P.x, y: P.y + E.p.L, r: 24 };
    if (q === 'taco') return { x: TACO_X + (E.bola === 'aluminio' ? 56 : 0), y: APOYO - 34, r: 24 };
    if (q === 'largo') return { x: LARGO.pinza + 4, y: LARGO.y, r: 34 };
    return null;
}

// ── Ratón, dedo y teclado ──────────────────────────────────
let arrastre = null;
function puntoBanco(e) {
    const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
    return p.matrixTransform(svg.getScreenCTM().inverse());
}
function objetoEn(e) {
    const en = g => g && g.contains(e.target);
    if (en(capa.cronoG._marcha)) return 'marcha';
    if (en(capa.cronoG._cero)) return 'cero';
    if (en(capa.ojo)) return 'ojo';
    if (en(capa.bola)) return 'bola';
    if (en(capa.cuenta)) return 'cuenta';
    if (en(capa.plomada)) return 'largo';
    for (const b of BOLAS) if (en(capa.enTaco[b.id])) return 'taco:' + b.id;
    return '';
}
function tecla(g, ms) { g.classList.add('pulsada'); setTimeout(() => g.classList.remove('pulsada'), ms || 140); }
function prepararPuntero() {
    const cont = document.getElementById('lienzo');
    cont.addEventListener('pointerdown', e => {
        if (E.bloqueado || e.button > 0 || arrastre) return;
        const q = puntoBanco(e), que = objetoEn(e), p = E.p;
        if (que === 'marcha') { pulsarCrono(e); tecla(capa.cronoG._marcha); e.preventDefault(); return; }
        if (que === 'cero') { ceroCrono(); tecla(capa.cronoG._cero); e.preventDefault(); return; }
        if (que === 'bola') { arrastre = { que, era: p.est, x0: q.x, y0: q.y, movido: false }; if (p.est === 'libre') { p.om = 0; p.est = 'cogido'; } CU.tocado.bola = true; }
        else if (que === 'cuenta') { if (!ponerLongitud(p.L)) return; arrastre = { que, dy: q.y - (Y_COLA + COLA - p.L) }; E.cuentaCogida = true; CU.tocado[pasoActual() >= 6 ? 'cuenta6' : 'cuenta'] = true; }
        else if (que === 'ojo') { arrastre = { que, dy: q.y - (P.y + E.ojo) }; CU.tocado.ojo = true; }
        else if (que === 'largo') { arrastre = { que, era: E.t.est, dx: q.x - posLargo(E.t.th).x, x0: q.x, movido: false }; if (E.t.est === 'libre') { E.t.om = 0; E.t.est = 'cogido'; } }
        else if (que.startsWith('taco:')) {
            if (p.est !== 'reposo') { aviso(i18n.t('Para antes el péndulo: toca la esfera.')); return; }
            const id = que.slice(5), i = BOLAS.findIndex(b => b.id === id);
            arrastre = { que: 'taco', id, cx: TACO_X + K.TACO_DX[i], cy: APOYO - 22 - R_BOLA + 3, dx: 0, dy: 0, x0: q.x, y0: q.y, movido: false };
            CU.tocado.taco = true;
        }
        else return;
        arrastre.id2 = e.pointerId;
        try { cont.setPointerCapture(e.pointerId); } catch (err) { /* sin captura */ }
        cont.classList.add('cogiendo');
        e.preventDefault();
    });
    cont.addEventListener('pointermove', e => {
        const a = arrastre; if (!a || e.pointerId !== a.id2) return;
        const q = puntoBanco(e), p = E.p;
        if (a.que === 'bola') {
            if (!a.movido && Math.hypot(q.x - a.x0, q.y - a.y0) < 4) return;
            a.movido = true;
            ponerAngulo(Math.atan2(q.x - P.x, Math.max(20, q.y - P.y)));
        }
        else if (a.que === 'cuenta') ponerLongitud(COLA - (q.y - a.dy - Y_COLA));
        else if (a.que === 'ojo') moverOjo(q.y - a.dy - P.y);
        else if (a.que === 'largo') { if (!a.movido && Math.abs(q.x - a.x0) < 4) return; a.movido = true; ponerLargo(q.x - a.dx); }
        else if (a.que === 'taco') {
            if (!a.movido && Math.hypot(q.x - a.x0, q.y - a.y0) < 5) return;
            a.movido = true; a.dx = q.x - a.x0; a.dy = q.y - a.y0;
            capa.enTaco[a.id].setAttribute('transform', `translate(${a.cx + a.dx} ${a.cy + a.dy})`);
        }
    });
    const fin = e => {
        const a = arrastre; if (!a || (e.pointerId != null && e.pointerId !== a.id2)) return;
        arrastre = null; cont.classList.remove('cogiendo');
        const p = E.p;
        if (a.que === 'bola') {
            if (!a.movido) { if (a.era === 'libre') { pararPendulo(); anunciar(i18n.t('Péndulo parado.')); } else if (a.era === 'cogido') soltarPendulo(); }
            else soltarPendulo();
        }
        else if (a.que === 'cuenta') { E.cuentaCogida = false; if (guiada()) actualizarInterfaz(); }
        else if (a.que === 'largo') { if (!a.movido) { E.t.est = a.era === 'cogido' ? 'libre' : a.era; alternarLargo(); } else soltarLargo(); }
        else if (a.que === 'taco') {
            const g = capa.enTaco[a.id], b = posBola(0);
            g.setAttribute('transform', `translate(${a.cx} ${a.cy})`);
            if (!a.movido || Math.hypot(a.cx + a.dx - b.x, a.cy + a.dy - b.y) < 70) colgar(a.id);
        }
    };
    cont.addEventListener('pointerup', fin);
    cont.addEventListener('pointercancel', fin);
    cont.addEventListener('lostpointercapture', fin);
    window.addEventListener('blur', () => fin({}));
    // en el móvil, touch-action no basta dentro de un SVG: sin esto la página se desplaza y el gesto se cancela
    const coge = e => e.target.closest && e.target.closest('.coger');
    cont.addEventListener('touchstart', e => { if (coge(e)) e.preventDefault(); }, { passive: false });
    cont.addEventListener('touchmove', e => { if (arrastre) e.preventDefault(); }, { passive: false });
}
// Teclado, con el foco en cada objeto (se vuelve a preparar cada vez que se redibuja el banco)
function prepararTeclasBanco() {
    const paso = e => e.shiftKey ? 10 : 1;
    capa.bola.addEventListener('keydown', e => {
        const p = E.p;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { ponerAngulo((p.est === 'libre' ? 0 : p.th) + rad(e.key === 'ArrowRight' ? 1 : -1) * (e.shiftKey ? 5 : 1)); CU.tocado.bola = true; e.preventDefault(); }
        else if (e.key === 'Enter') { if (p.est === 'cogido') soltarPendulo(); else if (p.est === 'libre') { pararPendulo(); anunciar(i18n.t('Péndulo parado.')); } e.preventDefault(); }
    });
    capa.cuenta.addEventListener('keydown', e => {
        if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
        if (ponerLongitud(E.p.L + (e.key === 'ArrowUp' ? 1 : -1) * paso(e))) { CU.tocado[pasoActual() >= 6 ? 'cuenta6' : 'cuenta'] = true; anunciar(i18n.t('Péndulo de {l} cm', { l: i18n.num(E.p.L / 10, 1) })); if (guiada()) actualizarInterfaz(); }
        e.preventDefault();
    });
    capa.ojo.addEventListener('keydown', e => {
        if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
        moverOjo(E.ojo + (e.key === 'ArrowDown' ? 1 : -1) * paso(e)); CU.tocado.ojo = true; e.preventDefault();
    });
    BOLAS.forEach(b => capa.enTaco[b.id].addEventListener('keydown', e => { if (e.key === 'Enter') { CU.tocado.taco = true; colgar(b.id); e.preventDefault(); } }));
    capa.plomada.addEventListener('keydown', e => { if (e.key === 'Enter') { alternarLargo(); e.preventDefault(); } });
    capa.cronoG._marcha.addEventListener('keydown', e => { if (e.key === 'Enter') { pulsarCrono(e); tecla(capa.cronoG._marcha); e.preventDefault(); } });
    capa.cronoG._cero.addEventListener('keydown', e => { if (e.key === 'Enter') { ceroCrono(); tecla(capa.cronoG._cero); e.preventDefault(); } });
}
// La barra espaciadora pulsa el cronómetro desde cualquier sitio que no sea una casilla o un botón
function prepararTeclado() {
    document.addEventListener('keydown', e => {
        if (e.key !== ' ' && e.code !== 'Space') return;
        const a = document.activeElement, tag = a && a.tagName;
        const casilla = tag === 'INPUT' && a.classList.contains('caja');   // en las casillas del cuaderno nunca hace falta un espacio
        if (E.bloqueado || (!casilla && (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA' || tag === 'BUTTON'))) return;
        e.preventDefault();
        if (e.repeat) return;
        pulsarCrono(e); tecla(capa.cronoG._marcha);
    });
    // tras un clic de ratón o de dedo el botón suelta el foco: si no, la barra espaciadora volvería a pulsarlo
    document.addEventListener('click', e => { const b = e.detail > 0 && e.target.closest && e.target.closest('button'); if (b && !b.closest('#sobre')) b.blur(); });
    window.addEventListener('beforeunload', e => { if (hayTrabajo()) { e.preventDefault(); e.returnValue = ''; } });
}

// ── Botones y cabecera ─────────────────────────────────────
function actualizarMandos() {
    document.querySelectorAll('button[data-parte]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.parte === 'der') === (E.panX > 103)));
}
function setNivel(n) {
    E.nivel = n;
    document.body.classList.toggle('nivel-guiada', n === 'guiada');
    document.body.classList.toggle('nivel-libre', n === 'libre');
    document.getElementById('nivel-guiada').setAttribute('aria-pressed', n === 'guiada');
    document.getElementById('nivel-libre').setAttribute('aria-pressed', n === 'libre');
}
function setCurso(c) {
    E.curso = c;
    document.body.classList.toggle('curso-eso', c === 'eso');
    document.body.classList.toggle('curso-bach', c === 'bach');
    document.getElementById('curso-eso').setAttribute('aria-pressed', c === 'eso');
    document.getElementById('curso-bach').setAttribute('aria-pressed', c === 'bach');
}
function setTema(tema, guardar) {
    E.tema = tema;
    document.body.dataset.tema = tema;
    document.querySelectorAll('.menu-temas button').forEach(b => b.setAttribute('aria-pressed', b.dataset.tema === tema));
    if (guardar) { try { localStorage.setItem(CLAVE_TEMA, tema); } catch (e) { /* sin almacenamiento */ } }
}
function actualizarInterfaz() {
    renderGuion();
    renderCuaderno();
    document.getElementById('libre-largo').textContent = i18n.t('Péndulo largo n.º {n}', { n: E.largo.id });
}
function prepararControles() {
    const sel = document.getElementById('select-largo');
    rellenarLargos();
    sel.addEventListener('change', () => { if (seguro('largo:' + sel.value)) elegirLargo(sel.value); else sel.value = String(E.largo.id); sel.blur(); });
    sel.disabled = E.fijo;
    document.body.classList.toggle('fijo', E.fijo);
    const cambiarNivel = n => {
        if (E.nivel === n || !seguro('nivel:' + n)) return;
        setNivel(n);
        const lista = listaLargos();
        E.largo = guiada() ? lista[0] : lista[Math.floor(Math.random() * lista.length)];
        rellenarLargos(); reiniciar();
    };
    document.getElementById('nivel-guiada').addEventListener('click', () => cambiarNivel('guiada'));
    document.getElementById('nivel-libre').addEventListener('click', () => cambiarNivel('libre'));
    const cambiarCurso = c => { if (E.curso === c) return; setCurso(c); if (CU.rectaOk) { CU.rectaOk = false; CU.ok.g = false; CU.terminado = false; } actualizarInterfaz(); };
    document.getElementById('curso-eso').addEventListener('click', () => cambiarCurso('eso'));
    document.getElementById('curso-bach').addEventListener('click', () => cambiarCurso('bach'));
    document.getElementById('btn-reiniciar').addEventListener('click', () => { if (seguro('reiniciar')) reiniciar(); });
    document.querySelectorAll('button[data-parte]').forEach(b => b.addEventListener('click', () => { E.panX = b.dataset.parte === 'der' ? 206 : 0; ajustar(); actualizarMandos(); }));
    const bm = document.getElementById('crono-marcha'), bc = document.getElementById('crono-cero');
    bm.addEventListener('pointerdown', e => { pulsarCrono(e); e.preventDefault(); });
    bm.addEventListener('keydown', e => { if (e.key === 'Enter') { pulsarCrono(e); e.preventDefault(); } });
    bc.addEventListener('click', ceroCrono);

    // menú de ajustes
    const menu = document.getElementById('menu-ajustes'), bAj = document.getElementById('btn-ajustes');
    const cerrar = () => { menu.hidden = true; bAj.setAttribute('aria-expanded', 'false'); };
    bAj.addEventListener('click', e => { e.stopPropagation(); menu.hidden = !menu.hidden; bAj.setAttribute('aria-expanded', String(!menu.hidden)); });
    document.addEventListener('click', e => { if (!menu.hidden && !menu.contains(e.target)) cerrar(); });
    document.addEventListener('keydown', e => {
        if (e.key !== 'Escape') return;
        if (!menu.hidden) { cerrar(); bAj.focus(); } else cerrarGrafica();
    });
    menu.querySelectorAll('.menu-temas button').forEach(b => b.addEventListener('click', () => setTema(b.dataset.tema, true)));
    document.getElementById('btn-azar').addEventListener('click', () => { if (!seguro('azar')) { cerrar(); return; } const l = listaLargos().filter(m => m !== E.largo); elegirLargo(l[Math.floor(Math.random() * l.length)].id); cerrar(); });
    document.getElementById('btn-describir').addEventListener('click', () => { describirInstrumentos(); cerrar(); });
    document.getElementById('btn-enlace').addEventListener('click', () => {
        const url = enlaceClase(), nota = document.getElementById('nota-enlace');
        const hecho = () => { nota.textContent = i18n.t('Enlace copiado.'); anunciar(i18n.t('Enlace copiado.')); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(hecho, () => { nota.textContent = url; });
        else nota.textContent = url;
    });
    document.getElementById('btn-pantalla').addEventListener('click', () => {
        if (document.fullscreenElement) document.exitFullscreen();
        else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
    });
    const sello = document.getElementById('sello');
    if (['en', 'ca', 'eu', 'gl'].includes(i18n.lang)) sello.href = 'https://simulaciencia.es/' + i18n.lang + '/';

    // pestañas del móvil
    const pest = p => {
        document.body.dataset.pestana = p;
        document.getElementById('tab-guion').setAttribute('aria-selected', p === 'guion');
        document.getElementById('tab-cuaderno').setAttribute('aria-selected', p === 'cuaderno');
    };
    document.getElementById('tab-guion').addEventListener('click', () => pest('guion'));
    document.getElementById('tab-cuaderno').addEventListener('click', () => pest('cuaderno'));
    pest('cuaderno');
}

// ── Tamaño: el diseño de 1366 × 768 se escala entero ───────
function ajustar(sinTransicion) {
    const raiz = document.documentElement;
    const vw = Math.min(window.innerWidth, raiz.clientWidth || window.innerWidth), vh = Math.min(window.innerHeight, raiz.clientHeight || window.innerHeight), b = document.body;
    const app = document.getElementById('app'), banco = document.getElementById('banco'), esc = document.getElementById('escenario');
    const modo = vw < 700 ? 'movil' : vw < 1000 ? 'apilado' : 'escritorio';
    b.classList.toggle('escritorio', modo === 'escritorio');
    b.classList.toggle('apilado', modo !== 'escritorio');
    b.classList.toggle('movil', modo === 'movil');
    esc.style.transition = sinTransicion === true ? 'none' : '';
    if (modo === 'escritorio') {
        const s = Math.min(vw / 1366, vh / 768);
        app.style.height = (vh / s) + 'px';
        app.style.transform = `translate(${Math.max(0, (vw - 1366 * s) / 2)}px, 0) scale(${s})`;
        esc.style.transform = ''; banco.style.height = '';
    } else {
        app.style.height = ''; app.style.transform = '';
        const bw = banco.clientWidth;
        if (modo === 'movil') {
            // El banco se ve por partes (740 de sus 946 unidades de ancho)
            const s = bw / 740;
            esc.style.transform = `scale(${s}) translate(${-E.panX}px, 0)`;
            banco.style.height = (APOYO + 34) * s + 'px';
        } else {
            const s = bw / W;
            esc.style.transform = `scale(${s})`;
            banco.style.height = (H * s) + 'px';
        }
    }
}

// ── Arranque ───────────────────────────────────────────────
function arrancar() {
    leerParametros();
    setNivel(E.nivel);
    setCurso(E.curso);
    setTema(E.tema, false);
    cuadernoNuevo();
    prepararControles();
    prepararCuaderno();
    ajustar();
    reiniciar();
    recuperarCuaderno();
    setInterval(guardarCuaderno, 1000);
    window.addEventListener('pagehide', guardarCuaderno);
    prepararPuntero();
    prepararTeclado();
    window.addEventListener('resize', () => ajustar());
    previo = performance.now();
    requestAnimationFrame(tic);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar);
else arrancar();
