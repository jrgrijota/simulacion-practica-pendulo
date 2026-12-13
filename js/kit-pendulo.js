'use strict';
// ============================================================
//  Péndulo simple · material de laboratorio (SVG)
//  Mismo lenguaje que la biblioteca de SimulaCiencia (vista
//  frontal, luz arriba a la izquierda, sombra en la pared y de
//  contacto), pero a 1 px = 1 mm para que quepa un péndulo de
//  más de medio metro. La nuez, la lupa y el ojo salen de la
//  biblioteca (js/lab/); lo demás es material nuevo.
// ============================================================
(function () {
    const NS = 'http://www.w3.org/2000/svg';
    const FAM = 'system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif';
    const K = window.KIT = {};

    K.el = function (t, a, p) {
        const e = document.createElementNS(NS, t);
        for (const k in a) e.setAttribute(k, a[k]);
        if (p) p.appendChild(e);
        return e;
    };
    const el = K.el;
    K.g = (p, a) => el('g', a || {}, p);
    K.txt = function (p, x, y, s, a) { const t = el('text', Object.assign({ x, y, 'font-family': FAM }, a || {}), p); t.textContent = s; return t; };
    const txt = K.txt;
    K.vaciar = g => { while (g.firstChild) g.removeChild(g.firstChild); };

    K.W = 946; K.H = 692; K.APOYO = 620;
    const W = K.W, H = K.H, APOYO = K.APOYO, CANTO = APOYO + 12;

    // ── Degradados y filtros ───────────────────────────────────
    function grad(id, horizontal, stops) {
        return `<linearGradient id="${id}" x1="0" y1="0" x2="${horizontal ? 1 : 0}" y2="${horizontal ? 0 : 1}">` +
            stops.map(s => `<stop offset="${s[0]}" stop-color="${s[1]}"${s[2] != null ? ` stop-opacity="${s[2]}"` : ''}/>`).join('') + '</linearGradient>';
    }
    const CROMO = [[0, '#56626c'], [.07, '#a9b3bb'], [.2, '#eef2f4'], [.3, '#ffffff'], [.4, '#c2cbd2'], [.5, '#87939d'], [.6, '#6b7781'], [.72, '#b4bdc5'], [.86, '#e6ebee'], [.95, '#a3adb6'], [1, '#5c6872']];
    const LATON = [[0, '#63490f'], [.08, '#a8832f'], [.2, '#e9cf80'], [.3, '#fff5c9'], [.4, '#e0bf62'], [.55, '#a9842e'], [.68, '#8f6c1f'], [.8, '#d2b25c'], [.92, '#b8943c'], [1, '#664c12']];
    K.defs = function (svg) {
        const d = el('defs', {}, svg);
        d.innerHTML =
            grad('gPared', false, [[0, '#f6f8f9'], [.6, '#eaeef1'], [1, '#dde4e8']]) +
            '<radialGradient id="gLuz" cx=".3" cy="-.2" r="1.05"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".7" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
            '<radialGradient id="gVin" cx=".45" cy=".4" r=".85"><stop offset=".6" stop-color="#16222c" stop-opacity="0"/><stop offset="1" stop-color="#16222c" stop-opacity=".11"/></radialGradient>' +
            grad('gEnc', false, [[0, '#f3f5f6'], [.5, '#dfe4e8'], [1, '#c3cbd2']]) +
            grad('gCanto', false, [[0, '#86939e'], [.12, '#5d6a75'], [.5, '#4a5661'], [.9, '#36414a'], [1, '#262f37']]) +
            grad('gMueble', false, [[0, '#cfd6dc'], [.2, '#d9dfe4'], [1, '#c2cad1']]) +
            grad('gCromo', true, CROMO) + grad('gCromoH', false, CROMO) +
            grad('gAlu', false, [[0, '#eef1f3'], [.1, '#d3d9de'], [.55, '#aab3bb'], [.9, '#838e98'], [1, '#69747e']]) +
            grad('gAluH', true, [[0, '#dfe4e8'], [.5, '#b3bcc4'], [1, '#8a959f']]) +
            grad('gHierro', false, [[0, '#566370'], [.1, '#3a4652'], [.6, '#28313a'], [1, '#151b20']]) +
            grad('gPomo', false, [[0, '#1b2228'], [.2, '#4d5964'], [.35, '#7a8690'], [.5, '#414c56'], [1, '#14191e']]) +
            grad('gLaton', true, LATON) + grad('gLatonV', false, LATON) +
            grad('gRegla', true, [[0, '#cfd1c6'], [.06, '#eaebe2'], [.2, '#f5f5ee'], [.95, '#fcfcf8'], [1, '#ffffff']]) +
            grad('gReglaZ', true, [[0, '#f1f1e8'], [.96, '#fbfbf6'], [1, '#ffffff']]) +
            grad('gMadera', false, [[0, '#ecd0a2'], [.12, '#d9b47e'], [.7, '#c0935a'], [1, '#96693a']]) +
            grad('gCarcasa', false, [[0, '#ffffff'], [.08, '#f4f6f7'], [.7, '#e3e8ec'], [1, '#c5cdd4']]) +
            grad('gCarcasaH', true, [[0, '#9aa5ae', .5], [.06, '#ffffff', 0], [.94, '#ffffff', 0], [1, '#6f7b85', .55]]) +
            grad('gLcd', false, [[0, '#aab7a2'], [.12, '#c4cfbb'], [1, '#d3dcc9']]) +
            grad('gTecla', false, [[0, '#ffffff'], [.6, '#eef2f5'], [1, '#d5dde3']]) +
            grad('gTeclaV', false, [[0, '#2f9a63'], [.55, '#1f7d4c'], [1, '#155f39']]) +
            grad('gPlaca', false, [[0, '#ffffff'], [.5, '#f6f8f9'], [1, '#e2e7eb']]) +
            // esferas: acero pulido, aluminio mate y madera de haya
            '<radialGradient id="gAcero" cx=".36" cy=".3" r=".78"><stop offset="0" stop-color="#ffffff"/><stop offset=".12" stop-color="#f1f4f6"/><stop offset=".38" stop-color="#aeb8c0"/><stop offset=".66" stop-color="#5d6973"/><stop offset=".86" stop-color="#2b343c"/><stop offset=".95" stop-color="#4f5b65"/><stop offset="1" stop-color="#7b8791"/></radialGradient>' +
            '<radialGradient id="gAluminio" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#fbfcfd"/><stop offset=".3" stop-color="#dfe4e8"/><stop offset=".65" stop-color="#b4bcc3"/><stop offset=".9" stop-color="#8b959e"/><stop offset="1" stop-color="#a1aab2"/></radialGradient>' +
            '<radialGradient id="gHaya" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#f7e3bf"/><stop offset=".35" stop-color="#e3c08a"/><stop offset=".7" stop-color="#c2945c"/><stop offset=".93" stop-color="#93653a"/><stop offset="1" stop-color="#a87a4c"/></radialGradient>' +
            '<radialGradient id="gSombraBola" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#1c2b38" stop-opacity=".3"/><stop offset=".55" stop-color="#1c2b38" stop-opacity=".16"/><stop offset="1" stop-color="#1c2b38" stop-opacity="0"/></radialGradient>' +
            '<radialGradient id="gCuenta" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#ff9c8f"/><stop offset=".4" stop-color="#d53a2c"/><stop offset="1" stop-color="#7c150d"/></radialGradient>' +
            '<filter id="fS" x="-50%" y="-400%" width="200%" height="900%"><feGaussianBlur stdDeviation="6"/></filter>' +
            '<filter id="fS2" x="-50%" y="-400%" width="200%" height="900%"><feGaussianBlur stdDeviation="1.6"/></filter>' +
            `<filter id="fMuro" filterUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${APOYO}"><feDropShadow dx="7" dy="9" stdDeviation="5" flood-color="#1c2b38" flood-opacity=".2"/></filter>` +
            `<filter id="fPegado" filterUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${APOYO}"><feDropShadow dx="2" dy="3" stdDeviation="2" flood-color="#1c2b38" flood-opacity=".22"/></filter>` +
            '<filter id="fHoja" x="-10%" y="-10%" width="125%" height="130%"><feDropShadow dx="2" dy="4" stdDeviation="3.5" flood-color="#1b2f40" flood-opacity=".22"/></filter>' +
            '<clipPath id="cBola"><circle cx="0" cy="0" r="15"/></clipPath>';
        return d;
    };

    // Sombra de contacto sobre la encimera
    K.sombra = function (p, cx, w, op) {
        op = op == null ? .3 : op;
        el('ellipse', { cx: cx + 4, cy: APOYO + 5, rx: w / 2 + 5, ry: 5, fill: '#1f2e3a', opacity: op, filter: 'url(#fS)' }, p);
        el('ellipse', { cx: cx + 1, cy: APOYO + 1.2, rx: w / 2 * .96, ry: 1.7, fill: '#141d25', opacity: op * 1.5, filter: 'url(#fS2)' }, p);
    };

    // Placa grabada atornillada al mueble
    K.placa = function (p, cx, s) {
        const y = CANTO + 24;
        // el ancho sale del texto ya dibujado (en otros idiomas las letras ocupan distinto)
        const t = txt(p, cx, y + 18.5, s, { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 600, fill: '#1e2b36' });
        let largo = 0;
        try { largo = t.getComputedTextLength(); } catch (e) { /* sin medir */ }
        const w = Math.max(s.length * 8.4 + 28, largo + 36);
        el('rect', { x: cx - w / 2 + 1, y: y + 2, width: w, height: 26, rx: 3, fill: '#1d2a35', opacity: .22, filter: 'url(#fS2)' }, p);
        el('rect', { x: cx - w / 2, y, width: w, height: 26, rx: 3, fill: 'url(#gPlaca)', stroke: '#8f9ca7' }, p);
        [cx - w / 2 + 8, cx + w / 2 - 8].forEach(x => {
            el('circle', { cx: x, cy: y + 13, r: 2.4, fill: 'url(#gAlu)', stroke: '#6f7c87', 'stroke-width': .6 }, p);
            el('line', { x1: x - 1.5, y1: y + 13.9, x2: x + 1.5, y2: y + 12.1, stroke: '#4d5963', 'stroke-width': .8 }, p);
        });
        p.appendChild(t);
    };

    // ── Banco: alicatado blanco de 15 cm, copete, encimera y mueble (a 1 px/mm) ──
    K.fondo = function (svg, o) {
        const g = K.g(svg);
        el('rect', { x: 0, y: 0, width: W, height: APOYO, fill: 'url(#gPared)' }, g);
        el('rect', { x: 0, y: 0, width: W, height: APOYO, fill: 'url(#gLuz)' }, g);
        const yc = APOYO - 22;
        for (let jx = 98; jx < W; jx += 150) {
            el('line', { x1: jx, y1: 0, x2: jx, y2: yc, stroke: '#b9c4cc', 'stroke-width': 1.3, opacity: .5 }, g);
            el('line', { x1: jx + 1.2, y1: 0, x2: jx + 1.2, y2: yc, stroke: '#fff', 'stroke-width': 1, opacity: .8 }, g);
        }
        for (let jy = yc - 150; jy > 0; jy -= 150) {
            el('line', { x1: 0, y1: jy, x2: W, y2: jy, stroke: '#b9c4cc', 'stroke-width': 1.3, opacity: .5 }, g);
            el('line', { x1: 0, y1: jy + 1.2, x2: W, y2: jy + 1.2, stroke: '#fff', 'stroke-width': 1, opacity: .8 }, g);
        }
        el('rect', { x: 0, y: 0, width: W, height: APOYO, fill: 'url(#gVin)' }, g);
        // copete contra la pared, encimera de resina y canto
        el('rect', { x: 0, y: yc, width: W, height: 22, fill: 'url(#gEnc)' }, g);
        el('rect', { x: 0, y: yc, width: W, height: 22, fill: '#aeb9c2', opacity: .22 }, g);
        el('line', { x1: 0, y1: yc + .8, x2: W, y2: yc + .8, stroke: '#fff', 'stroke-width': 1.5, opacity: .9 }, g);
        el('rect', { x: 0, y: yc - 5, width: W, height: 5, fill: '#1d2a35', opacity: .05 }, g);
        el('rect', { x: 0, y: APOYO - 4, width: W, height: 4, fill: '#1d2a35', opacity: .08 }, g);
        el('rect', { x: 0, y: APOYO, width: W, height: 12, fill: 'url(#gEnc)' }, g);
        el('rect', { x: 0, y: CANTO, width: W, height: 14, fill: 'url(#gCanto)' }, g);
        el('line', { x1: 0, y1: CANTO + .5, x2: W, y2: CANTO + .5, stroke: '#9aa6b0' }, g);
        el('rect', { x: 0, y: CANTO + 14, width: W, height: H - CANTO - 14, fill: 'url(#gMueble)' }, g);
        el('rect', { x: 0, y: CANTO + 14, width: W, height: 5, fill: '#1d2a35', opacity: .12 }, g);
        [222, 418, 786].forEach(x => { el('line', { x1: x, y1: CANTO + 19, x2: x, y2: H, stroke: '#aab4bd' }, g); el('line', { x1: x + 1, y1: CANTO + 19, x2: x + 1, y2: H, stroke: '#e6ebee' }, g); });
        // barra de escala: 10 cm
        const ex = 240, ey = H - 20;
        el('path', { d: `M${ex} ${ey - 6} L${ex} ${ey} L${ex + 100} ${ey} L${ex + 100} ${ey - 6}`, fill: 'none', stroke: '#5b6873', 'stroke-width': 1.5 }, g);
        txt(g, ex + 108, ey + 4, '10 cm', { 'font-size': 15, fill: '#4a5863' });
        (o && o.placas || []).forEach(q => K.placa(g, q.x, q.texto));
        return g;
    };

    // ── Soporte alto: base de hierro esmaltado y varilla cromada de 60 cm ──
    K.soporte = function (p, x, yTop) {
        const g = K.g(p, { filter: 'url(#fMuro)' });
        const bw = 150, bx = x - 62, by = APOYO - 12;
        [bx + 10, bx + bw - 24].forEach(q => el('rect', { x: q, y: APOYO - 2.5, width: 14, height: 2.5, rx: 1, fill: '#0c1013' }, g));
        el('path', { d: `M${bx + 4} ${APOYO - 2} L${bx} ${APOYO - 5} L${bx + 2} ${by + 2.5} Q${bx + 3} ${by} ${bx + 7} ${by} L${bx + bw - 7} ${by} Q${bx + bw - 3} ${by} ${bx + bw - 2} ${by + 2.5} L${bx + bw} ${APOYO - 5} L${bx + bw - 4} ${APOYO - 2} Z`, fill: 'url(#gHierro)', stroke: '#0f1418' }, g);
        el('path', { d: `M${bx + 7} ${by + 1.3} H${bx + bw - 7}`, stroke: '#a9b5bf', 'stroke-width': 1.1, 'stroke-linecap': 'round', opacity: .85 }, g);
        el('path', { d: `M${bx + 10} ${by + 4.4} H${bx + bw * .46}`, stroke: '#fff', 'stroke-width': 1.6, 'stroke-linecap': 'round', opacity: .1 }, g);
        // varilla y su tuerca
        el('rect', { x: x - 6, y: yTop, width: 12, height: by - yTop, rx: 1.5, fill: 'url(#gCromo)', stroke: '#4d5963', 'stroke-width': .8 }, g);
        el('ellipse', { cx: x, cy: yTop + .8, rx: 6, ry: 1.6, fill: '#eef2f4', stroke: '#4d5963', 'stroke-width': .6 }, g);
        el('rect', { x: x - 6, y: by - 16, width: 12, height: 10, fill: '#10181f', opacity: .16 }, g);
        el('path', { d: `M${x - 11} ${by} V${by - 6} H${x + 11} V${by} Z`, fill: 'url(#gCromo)', stroke: '#434e57', 'stroke-width': .7 }, g);
        [x - 5, x + 5].forEach(q => el('line', { x1: q, y1: by - 6, x2: q, y2: by, stroke: '#3d4852', 'stroke-width': .6, opacity: .6 }, g));
        return g;
    };

    // Brazo cromado con su nuez, y la pinza de mordazas planas de la que sale el hilo.
    // (xp, yp): punto del que cuelga el péndulo (borde inferior de las mordazas)
    K.brazo = function (p, xv, xp, yp) {
        const g = K.g(p, { filter: 'url(#fMuro)' }), ya = yp - 17;
        el('rect', { x: xv - 16, y: ya - 5, width: xp + 28 - (xv - 16), height: 10, rx: 5, fill: 'url(#gCromoH)', stroke: '#4d5963', 'stroke-width': .8 }, g);
        el('ellipse', { cx: xp + 24, cy: ya, rx: 1.6, ry: 2.4, fill: '#fff', opacity: .7 }, g);
        el('rect', { x: xv - 6, y: ya + 12, width: 12, height: 5, fill: '#10181f', opacity: .2 }, g);
        window.LAB.nuezHooke(g, { x: xv, y: ya, escala: .58 });
        return g;
    };
    K.pinza = function (p, xp, yp, abierta) {
        const g = K.g(p), ya = yp - 17, s = abierta ? 1.6 : 0;
        // cuerpo que abraza el brazo
        el('rect', { x: xp - 12, y: ya - 9, width: 24, height: 16, rx: 3, fill: 'url(#gAlu)', stroke: '#55616b', 'stroke-width': .8 }, g);
        el('path', { d: `M${xp - 9} ${ya - 7.6} H${xp + 9}`, stroke: '#fff', 'stroke-width': 1.2, 'stroke-linecap': 'round', opacity: .9 }, g);
        el('circle', { cx: xp, cy: ya - 1, r: 3.2, fill: 'url(#gPomo)', stroke: '#12171b', 'stroke-width': .6 }, g);
        el('circle', { cx: xp, cy: ya - 1, r: 1.2, fill: '#0e1215' }, g);
        // dos mordazas planas: el hilo sale por su borde inferior, que es el punto de giro
        el('rect', { x: xp - 9 - s, y: ya + 7, width: 8.6, height: 10, rx: 1, fill: 'url(#gAluH)', stroke: '#55616b', 'stroke-width': .7 }, g);
        el('rect', { x: xp + .4 + s, y: ya + 7, width: 8.6, height: 10, rx: 1, fill: 'url(#gAluH)', stroke: '#55616b', 'stroke-width': .7 }, g);
        el('line', { x1: xp - 9 - s, y1: yp - .4, x2: xp + 9 + s, y2: yp - .4, stroke: '#2b343c', 'stroke-width': .9 }, g);
        // tornillo de apriete con pomo moleteado
        el('rect', { x: xp + 9 + s, y: ya + 9.5, width: 8, height: 5, fill: 'url(#gCromoH)', stroke: '#4d5963', 'stroke-width': .6 }, g);
        el('rect', { x: xp + 16 + s, y: ya + 4.5, width: 7, height: 15, rx: 2.2, fill: 'url(#gPomo)', stroke: '#0e1215', 'stroke-width': .7 }, g);
        for (let i = 0; i < 4; i++) el('line', { x1: xp + 16.6 + s, y1: ya + 7 + i * 3.4, x2: xp + 22.4 + s, y2: ya + 7 + i * 3.4, stroke: '#000', 'stroke-width': .6, opacity: .45 }, g);
        return g;
    };

    // ── Transportador de plástico blanco, centrado en el punto de giro ──
    K.transportador = function (p, cx, cy, R) {
        const g = K.g(p, { filter: 'url(#fPegado)' }), A = 64 * Math.PI / 180;
        const pt = (r, a) => [cx + r * Math.sin(a), cy + r * Math.cos(a)];
        const a0 = pt(R, -A), a1 = pt(R, A);
        el('path', { d: `M${cx - 16} ${cy - 12} H${cx + 16} L${a1[0].toFixed(1)} ${a1[1].toFixed(1)} A${R} ${R} 0 0 1 ${a0[0].toFixed(1)} ${a0[1].toFixed(1)} Z`, fill: '#fbfcfc', stroke: '#b3bec7', 'stroke-width': 1, opacity: .97 }, g);
        const b0 = pt(R - 46, -A), b1 = pt(R - 46, A);
        el('path', { d: `M${b0[0].toFixed(1)} ${b0[1].toFixed(1)} A${R - 46} ${R - 46} 0 0 0 ${b1[0].toFixed(1)} ${b1[1].toFixed(1)}`, fill: 'none', stroke: '#dfe5ea', 'stroke-width': 1 }, g);
        el('path', { d: `M${cx - 14} ${cy - 10.6} H${cx + 14}`, stroke: '#fff', 'stroke-width': 1.4 }, g);
        for (let d = -60; d <= 60; d++) {
            const a = d * Math.PI / 180, len = d % 10 === 0 ? 17 : d % 5 === 0 ? 12 : 7;
            const q0 = pt(R - 2, a), q1 = pt(R - 2 - len, a);
            el('line', { x1: q0[0].toFixed(2), y1: q0[1].toFixed(2), x2: q1[0].toFixed(2), y2: q1[1].toFixed(2), stroke: '#14202b', 'stroke-width': d % 10 === 0 ? 1.3 : d % 5 === 0 ? 1 : .6, opacity: d % 5 === 0 ? 1 : .8 }, g);
            if (d % 10 === 0) {
                const q = pt(R - 31, a);
                txt(g, q[0].toFixed(1), (q[1] + 5).toFixed(1), String(Math.abs(d)), { 'font-size': 15, 'font-weight': 600, fill: '#14202b', 'text-anchor': 'middle', 'letter-spacing': -.5 });
            }
        }
        // tornillos que lo sujetan
        [cx - 11, cx + 11].forEach(x => { el('circle', { cx: x, cy: cy - 6, r: 2, fill: 'url(#gAlu)', stroke: '#5f6c77', 'stroke-width': .6 }, g); });
        return g;
    };

    // ── Regla de acero esmaltado de 55 cm, con el cero en el punto de giro ──
    // (x, y0): borde derecho (el de la escala) y altura del cero
    K.regla = function (p, x, y0, largo) {
        const g = K.g(p, { filter: 'url(#fPegado)' }), w = 36, xl = x - w, yt = y0 - 9, yb = y0 + largo + 8;
        el('rect', { x: xl - 2, y: yt, width: w + 2, height: yb - yt, rx: 2, fill: '#9ea596', stroke: '#6f766a', 'stroke-width': .7 }, g);
        el('rect', { x: xl, y: yt, width: w, height: yb - yt, rx: 1.5, fill: 'url(#gRegla)', stroke: '#8a9186', 'stroke-width': .7 }, g);
        el('line', { x1: x - 1, y1: yt + 2, x2: x - 1, y2: yb - 2, stroke: '#fff', 'stroke-width': 1.2 }, g);
        for (let v = 0; v <= largo; v += 5) {
            const y = y0 + v, len = v % 50 === 0 ? 13 : v % 10 === 0 ? 9 : 5;
            el('line', { x1: x, y1: y, x2: x - len, y2: y, stroke: '#14202b', 'stroke-width': v % 50 === 0 ? 1.2 : .7 }, g);
            if (v % 50 === 0 && v > 0) txt(g, xl + 4, y + 5.2, String(v / 10), { 'font-size': 15, 'font-weight': 600, fill: '#14202b', 'letter-spacing': -.6 });
        }
        txt(g, xl + 4, y0 + 26, 'cm', { 'font-size': 15, fill: '#3a4855', 'letter-spacing': -.4 });
        // el cero, a la altura del punto de giro, en rojo
        el('line', { x1: x, y1: y0, x2: xl + 13, y2: y0, stroke: '#b3261e', 'stroke-width': 1.4 }, g);
        txt(g, xl + 4, y0 + 5.2, '0', { 'font-size': 15, 'font-weight': 700, fill: '#b3261e' });
        // pinza que la cuelga del brazo
        el('rect', { x: xl + 8, y: yt - 12, width: 14, height: 16, rx: 2, fill: 'url(#gAlu)', stroke: '#55616b', 'stroke-width': .7 }, g);
        el('circle', { cx: xl + 15, cy: yt - 1, r: 2, fill: 'url(#gPomo)', stroke: '#12171b', 'stroke-width': .5 }, g);
        el('circle', { cx: xl + 15, cy: yb - 6, r: 2, fill: 'url(#gAlu)', stroke: '#5f6c77', 'stroke-width': .6 }, g);
        return g;
    };

    // ── Esferas de Ø 30 mm con armella: acero, aluminio y madera de haya ──
    K.MAT = {
        acero: { fill: 'url(#gAcero)', borde: '#1f262c' },
        aluminio: { fill: 'url(#gAluminio)', borde: '#6c7780' },
        madera: { fill: 'url(#gHaya)', borde: '#6f4a24' },
    };
    // dibuja la esfera centrada en (0, 0) dentro de un grupo que luego se traslada
    K.esfera = function (p, mat, o) {
        o = o || {};
        const g = K.g(p), m = K.MAT[mat], r = 15;
        if (o.armella !== false) {
            const a = K.g(g, { class: 'armella' });
            el('rect', { x: -1.5, y: -r - 2.5, width: 3, height: 4, fill: 'url(#gLaton)', stroke: '#5a4311', 'stroke-width': .4 }, a);
            el('circle', { cx: 0, cy: -r - 4, r: 2.3, fill: 'none', stroke: '#5a4311', 'stroke-width': 2 }, a);
            el('circle', { cx: 0, cy: -r - 4, r: 2.3, fill: 'none', stroke: '#e9cf80', 'stroke-width': 1.1 }, a);
            el('path', { d: `M-2 ${-r - 5.2} A2.3 2.3 0 0 1 .6 ${-r - 6.3}`, fill: 'none', stroke: '#fff5c9', 'stroke-width': .7, 'stroke-linecap': 'round' }, a);
        }
        el('circle', { cx: 0, cy: 0, r, fill: m.fill, stroke: m.borde, 'stroke-width': .6 }, g);
        const c = K.g(g, { 'clip-path': 'url(#cBola)' });
        if (mat === 'acero') {
            // reflejo de la ventana, de la encimera y luz de rebote
            el('path', { d: 'M-9.5 -8.5 Q-7 -12 -2.5 -12.6 L-2 -6.5 Q-5.5 -6 -7.6 -3.4 Z', fill: '#fff', opacity: .92 }, c);
            el('line', { x1: -5.6, y1: -12, x2: -5, y2: -5, stroke: '#aeb8c0', 'stroke-width': .7 }, c);
            el('path', { d: 'M-14 6 Q0 13.5 14 5 L15 16 L-15 16 Z', fill: '#d9e0e5', opacity: .34 }, c);
            el('path', { d: 'M-13.6 4.6 Q0 12 13.8 3.6', fill: 'none', stroke: '#fff', 'stroke-width': .7, opacity: .5 }, c);
            el('ellipse', { cx: 6.5, cy: 8.8, rx: 3.6, ry: 1.3, fill: '#fff', opacity: .28, transform: 'rotate(-28 6.5 8.8)' }, c);
        } else if (mat === 'aluminio') {
            el('ellipse', { cx: -5.4, cy: -6.4, rx: 5.2, ry: 3.4, fill: '#fff', opacity: .6, transform: 'rotate(-35 -5.4 -6.4)' }, c);
            for (let i = -12; i <= 12; i += 3) el('path', { d: `M-15 ${i} Q0 ${i + 1.6} 15 ${i}`, fill: 'none', stroke: '#fff', 'stroke-width': .4, opacity: .22 }, c);
            el('path', { d: 'M-12 9 Q0 15 12 8', fill: 'none', stroke: '#fff', 'stroke-width': 1.2, opacity: .3 }, c);
        } else {
            [[-18, 3.4], [-12, 2.6], [-6.5, 1.8], [-1.5, 1.2], [3.6, 1.7], [9, 2.5], [14.5, 3.2]].forEach((q, i) =>
                el('path', { d: `M${q[0]} -16 Q${q[0] + q[1] * 2.2} 0 ${q[0] + (i % 2 ? 1 : -1)} 16`, fill: 'none', stroke: '#8a5c2c', 'stroke-width': i % 3 ? .6 : .9, opacity: .34 }, c));
            el('ellipse', { cx: 4, cy: 3, rx: 2.2, ry: 4.6, fill: 'none', stroke: '#8a5c2c', 'stroke-width': .6, opacity: .35 }, c);
            el('ellipse', { cx: -5.2, cy: -6.4, rx: 4.6, ry: 2.8, fill: '#fff', opacity: .5, transform: 'rotate(-35 -5.2 -6.4)' }, c);
        }
        el('circle', { cx: 0, cy: 0, r: r - .6, fill: 'none', stroke: '#fff', 'stroke-width': .5, opacity: .25 }, g);
        return g;
    };

    // Taco de haya con tres asientos y la masa de cada esfera pintada
    K.taco = function (p, cx, rotulos) {
        const g = K.g(p), w = 174, h = 22, x0 = cx - w / 2, y = APOYO - h;
        el('rect', { x: x0, y, width: w, height: h, rx: 3, fill: 'url(#gMadera)', stroke: '#74502a' }, g);
        for (let k = 0; k < 6; k++) el('path', { d: `M${x0 + 8} ${y + 4 + k * 3} C${x0 + 60} ${y + 2 + k * 3.1 + (k % 2 ? 2 : -1)} ${x0 + 120} ${y + 5 + k * 2.8 + (k % 3 ? -1.4 : 1.6)} ${x0 + w - 8} ${y + 3.6 + k * 3}`, fill: 'none', stroke: '#7c5226', 'stroke-width': .7, opacity: .24 }, g);
        el('line', { x1: x0 + 3, y1: y + 1.2, x2: x0 + w - 3, y2: y + 1.2, stroke: '#fff6dc', 'stroke-width': 1.4, opacity: .8, 'stroke-linecap': 'round' }, g);
        el('line', { x1: x0 + 3, y1: y + h - 1.3, x2: x0 + w - 3, y2: y + h - 1.3, stroke: '#4d3215', 'stroke-width': 1.3, opacity: .4, 'stroke-linecap': 'round' }, g);
        [-1, 0, 1].forEach((k, i) => {
            const x = cx + k * 56;
            el('path', { d: `M${x - 9} ${y} Q${x} ${y + 6} ${x + 9} ${y} Z`, fill: '#6b4520', opacity: .55 }, g);
            txt(g, x, y + 17.5, rotulos[i], { 'font-size': 15, 'font-weight': 650, fill: '#3d2810', 'text-anchor': 'middle', 'letter-spacing': -.3 });
        });
        return g;
    };
    K.TACO_DX = [-56, 0, 56];

    // Cuenta de madera roja en el cabo libre del hilo: tirando de ella se acorta el péndulo
    K.cuenta = function (p) {
        const g = K.g(p);
        el('ellipse', { cx: 0, cy: 0, rx: 7.5, ry: 8.5, fill: 'url(#gCuenta)', stroke: '#5c0d08', 'stroke-width': .8 }, g);
        el('ellipse', { cx: -2.4, cy: -3.2, rx: 2.4, ry: 1.6, fill: '#fff', opacity: .6, transform: 'rotate(-30 -2.4 -3.2)' }, g);
        el('ellipse', { cx: 0, cy: -8, rx: 1.6, ry: .9, fill: '#3a0805' }, g);
        el('path', { d: 'M0 8 v4 M-1.6 11.4 l1.6 3 l1.6 -3', stroke: '#3b4650', 'stroke-width': 1, fill: 'none' }, g);
        return g;
    };

    // ── Cronómetro de sobremesa: 0,01 s, dos teclas ───────────────
    const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abfgcd', ' ': '' };
    function digito(p, x, y, w, h, ch) {
        const t = 3.4, m = h / 2, on = SEG[ch] || '';
        const seg = { a: [x + t, y, w - 2 * t, t], g: [x + t, y + m - t / 2, w - 2 * t, t], d: [x + t, y + h - t, w - 2 * t, t],
            f: [x, y + t * .7, t, m - t], b: [x + w - t, y + t * .7, t, m - t], e: [x, y + m + t * .3, t, m - t], c: [x + w - t, y + m + t * .3, t, m - t] };
        for (const k in seg) { const q = seg[k]; el('rect', { x: q[0], y: q[1], width: q[2], height: q[3], rx: 1.2, fill: '#1a2420', opacity: on.includes(k) ? .93 : .055 }, p); }
    }
    K.CRONO = { w: 184, h: 100 };
    K.crono = function (p, cx) {
        const g = K.g(p), w = K.CRONO.w, h = K.CRONO.h, x = cx - w / 2, y = APOYO - h;
        const c = K.g(g, { filter: 'url(#fMuro)' });
        el('path', { d: `M${x + 8} ${y} H${x + w - 8} Q${x + w} ${y} ${x + w} ${y + 8} V${APOYO - 3} Q${x + w} ${APOYO} ${x + w - 4} ${APOYO} H${x + 4} Q${x} ${APOYO} ${x} ${APOYO - 3} V${y + 8} Q${x} ${y} ${x + 8} ${y} Z`, fill: 'url(#gCarcasa)', stroke: '#8f9ca7' }, c);
        el('rect', { x, y, width: w, height: h, rx: 8, fill: 'url(#gCarcasaH)' }, g);
        el('path', { d: `M${x + 9} ${y + 1.6} H${x + w - 9}`, stroke: '#fff', 'stroke-width': 1.6, 'stroke-linecap': 'round' }, g);
        el('rect', { x: x + 5, y: APOYO - 2.4, width: 16, height: 2.4, rx: 1, fill: '#0c1013' }, g); el('rect', { x: x + w - 21, y: APOYO - 2.4, width: 16, height: 2.4, rx: 1, fill: '#0c1013' }, g);
        // pantalla
        el('rect', { x: x + 9, y: y + 9, width: w - 18, height: 46, rx: 5, fill: '#1e2a33', stroke: '#0f171d' }, g);
        el('rect', { x: x + 14, y: y + 14, width: w - 28, height: 36, rx: 2.5, fill: 'url(#gLcd)', stroke: '#6f7c70', 'stroke-width': .8 }, g);
        el('rect', { x: x + 14, y: y + 14, width: w - 28, height: 5, rx: 2, fill: '#1a2420', opacity: .12 }, g);
        const pant = K.g(g, { class: 'pantalla' });
        g._pantalla = pant; g._px = x + 34; g._py = y + 19;
        txt(g, x + w - 22, y + 46, 's', { 'font-size': 15, 'font-weight': 700, fill: '#1a2420', 'text-anchor': 'end' });
        // teclas
        const tecla = (tx, tw, rot, verde) => {
            const t = K.g(g, { class: 'tecla' });
            el('rect', { x: tx, y: y + 64, width: tw, height: 28, rx: 5, fill: '#1e2a33', opacity: .28 }, t);
            const cara = K.g(t, { class: 'cara' });
            el('rect', { x: tx, y: y + 62, width: tw, height: 28, rx: 5, fill: verde ? 'url(#gTeclaV)' : 'url(#gTecla)', stroke: verde ? '#0f4428' : '#005a80', 'stroke-width': 1.4 }, cara);
            el('path', { d: `M${tx + 5} ${y + 64} H${tx + tw - 5}`, stroke: '#fff', 'stroke-width': 1.2, 'stroke-linecap': 'round', opacity: verde ? .45 : .9 }, cara);
            txt(cara, tx + tw / 2, y + 81.5, rot, { 'font-size': 15, 'font-weight': 700, fill: verde ? '#fff' : '#14202b', 'text-anchor': 'middle', 'letter-spacing': .2 });
            return t;
        };
        g._marcha = tecla(x + 9, 112, 'START · STOP', true);
        g._cero = tecla(x + 126, 49, i18n.t('CERO'), false);
        K.cronoPantalla(g, 0);
        return g;
    };
    K.cronoTexto = function (s) { const c = Math.min(99999, Math.floor(s * 100 + 1e-6)); return Math.floor(c / 100) + (i18n.lang === 'en' ? '.' : ',') + String(c % 100).padStart(2, '0'); };
    K.cronoPantalla = function (g, s) {
        const p = g._pantalla; K.vaciar(p);
        const c = Math.min(99999, Math.floor(s * 100 + 1e-6)), str = String(c).padStart(3, '0').padStart(5, ' ');
        let x = g._px;
        for (let i = 0; i < 5; i++) {
            digito(p, x, g._py, 15, 26, str[i]);
            x += 19.5;
            if (i === 2) { el('rect', { x: x - 1.6, y: g._py + 26 - 3.4, width: 3.6, height: 3.6, rx: .8, fill: '#1a2420', opacity: .93 }, p); el('path', { d: `M${x + 2} ${g._py + 26} l-2.6 5.2`, stroke: '#1a2420', 'stroke-width': 2.2, 'stroke-linecap': 'round', opacity: .93 }, p); x += 6.5; }
        }
    };

    // ── Péndulo del techo: plomada de latón con etiqueta ──────────
    K.plomada = function (p, etiqueta) {
        const g = K.g(p);
        // (0, 0) es el centro de masas; el hilo llega a y = −27
        el('rect', { x: -2, y: -27, width: 4, height: 5, fill: 'url(#gLaton)', stroke: '#5a4311', 'stroke-width': .5 }, g);
        el('rect', { x: -6, y: -23, width: 12, height: 5, rx: 1.4, fill: 'url(#gLaton)', stroke: '#5a4311', 'stroke-width': .6 }, g);
        el('path', { d: 'M-13 -18 H13 V8 L2.2 27 Q0 29.4 -2.2 27 L-13 8 Z', fill: 'url(#gLaton)', stroke: '#5a4311', 'stroke-width': .8, 'stroke-linejoin': 'round' }, g);
        el('path', { d: 'M-13 8 L13 8', stroke: '#5a4311', 'stroke-width': .6, opacity: .7 }, g);
        el('path', { d: 'M-13 8.8 L13 8.8', stroke: '#fff5c9', 'stroke-width': .6, opacity: .7 }, g);
        [-14, -10].forEach(y => el('line', { x1: -13, y1: y, x2: 13, y2: y, stroke: '#5a4311', 'stroke-width': .5, opacity: .55 }, g));
        el('path', { d: 'M-12.4 -17.2 H12.4', stroke: '#fff5c9', 'stroke-width': .9, opacity: .8 }, g);
        // etiqueta de cartulina atada
        const t = K.g(g, { class: 'etiqueta' });
        el('path', { d: 'M0 -25 Q10 -30 17 -19', fill: 'none', stroke: '#6b5a3a', 'stroke-width': .7 }, t);
        el('rect', { x: 15, y: -20, width: 30, height: 24, rx: 2.5, fill: '#fffdf4', stroke: '#b9ab82', 'stroke-width': .8, transform: 'rotate(7 17 -19)' }, t);
        el('circle', { cx: 18.6, cy: -16, r: 1.5, fill: '#e9eef2', stroke: '#8a7c58', 'stroke-width': .6 }, t);
        const tx = txt(t, 31, -1, etiqueta, { 'font-size': 15, 'font-weight': 750, fill: '#14202b', 'text-anchor': 'middle', transform: 'rotate(7 17 -19)', 'letter-spacing': -.4 });
        g._txt = tx;
        return g;
    };
    // Pinza de pared que retiene el péndulo del techo apartado
    K.pinzaPared = function (p, x, y) {
        const g = K.g(p, { filter: 'url(#fPegado)' });
        el('rect', { x: x - 20, y: y - 13, width: 20, height: 26, rx: 3, fill: 'url(#gPlaca)', stroke: '#8f9ca7', 'stroke-width': .8 }, g);
        [y - 8, y + 8].forEach(q => el('circle', { cx: x - 10, cy: q, r: 1.8, fill: 'url(#gAlu)', stroke: '#5f6c77', 'stroke-width': .5 }, g));
        el('path', { d: `M${x - 6} ${y - 4} H${x + 9} Q${x + 13} ${y - 4} ${x + 13} ${y - 1}`, fill: 'none', stroke: '#4d5963', 'stroke-width': 3.6, 'stroke-linecap': 'round' }, g);
        el('path', { d: `M${x - 6} ${y - 4} H${x + 9} Q${x + 13} ${y - 4} ${x + 13} ${y - 1}`, fill: 'none', stroke: '#dfe5e9', 'stroke-width': 2, 'stroke-linecap': 'round' }, g);
        el('path', { d: `M${x - 6} ${y + 4} H${x + 9} Q${x + 13} ${y + 4} ${x + 13} ${y + 1}`, fill: 'none', stroke: '#4d5963', 'stroke-width': 3.6, 'stroke-linecap': 'round' }, g);
        el('path', { d: `M${x - 6} ${y + 4} H${x + 9} Q${x + 13} ${y + 4} ${x + 13} ${y + 1}`, fill: 'none', stroke: '#c2cbd2', 'stroke-width': 2, 'stroke-linecap': 'round' }, g);
        return g;
    };

    // Hilo de algodón encerado: una línea fina con su brillo
    K.hilo = function (p) {
        const g = K.g(p);
        g._a = el('line', { stroke: '#2e3840', 'stroke-width': 1.3, 'stroke-linecap': 'round' }, g);
        g._b = el('line', { stroke: '#c9d1d7', 'stroke-width': .45, 'stroke-linecap': 'round', opacity: .8 }, g);
        return g;
    };
    K.ponHilo = function (g, x1, y1, x2, y2) {
        [g._a, g._b].forEach((l, i) => { l.setAttribute('x1', x1 - i * .3); l.setAttribute('y1', y1); l.setAttribute('x2', x2 - i * .3); l.setAttribute('y2', y2); });
    };
})();
