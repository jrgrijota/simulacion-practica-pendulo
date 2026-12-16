'use strict';
// ============================================================
//  Guion de la práctica y cuaderno de laboratorio (nivel guiado)
//  El alumno escribe cada valor y la práctica lo comprueba como
//  lo haría un técnico que ha estado mirando: desde qué ángulo
//  se soltó la esfera, cuántas oscilaciones hubo de verdad entre
//  las dos pulsaciones del cronómetro y cuánto se adelantó o se
//  retrasó el dedo. Esa es la huella de cada medida: una tira
//  con las oscilaciones y las dos pulsaciones.
// ============================================================

const PASOS = [
    ['Colgar la esfera de acero y medir la longitud del péndulo', 'Tira de la cuenta roja hasta dejarlo entre 30 y 36 cm. La longitud va del punto de giro al centro de la esfera: arrastra el ojo y lee la regla en la vista ampliada.'],
    ['Cronometrar una sola oscilación, tres veces', 'Aparta la esfera menos de 10° y suéltala sin empujar. Una oscilación es ida y vuelta. Apunta lo que marca el cronómetro cada vez.'],
    ['Cronometrar diez oscilaciones seguidas', 'Al poner en marcha el cronómetro di «cero», no «uno», y páralo al contar diez. Se acierta mejor cuando la esfera pasa por el centro.'],
    ['¿Cambia el periodo con la masa?', 'Toca la esfera para pararla, lleva al hilo la de aluminio y luego la de madera, y mide diez oscilaciones con cada una sin tocar la longitud.'],
    ['¿Y con la amplitud?', 'Vuelve a la esfera de acero, apártala hasta 40° y mide otra vez diez oscilaciones.'],
    ['Cambiar la longitud: cuatro péndulos más', 'Entre 18 y 52 cm, bien repartidos. En cada uno mide la longitud y diez oscilaciones desde menos de 10°.'],
    ['Representar T² frente a L y trazar la recta', 'Abre la gráfica: mira primero T frente a L y pasa después a T² frente a L.'],
    ['Calcular g con la pendiente de la recta', 'T² = (4π² / g) · L, así que g = 4π² / pendiente.'],
    ['Reto: medir el péndulo largo sin regla', 'Sácalo de su pinza, cronometra diez oscilaciones y calcula con tu g a qué distancia está su gancho.'],
];
const N_PASOS = PASOS.length;

// Filas de la tabla de medidas
const FILAS = [
    { id: 'r1', bola: 'acero', paso: 3 },
    { id: 'r2', bola: 'aluminio', paso: 4 },
    { id: 'r3', bola: 'madera', paso: 4 },
    { id: 'r4', bola: 'acero', paso: 5, grande: true },
    { id: 'r5', bola: 'acero', paso: 6, nueva: true },
    { id: 'r6', bola: 'acero', paso: 6, nueva: true },
    { id: 'r7', bola: 'acero', paso: 6, nueva: true },
    { id: 'r8', bola: 'acero', paso: 6, nueva: true },
];
const FILAS_GRAF = ['r1', 'r5', 'r6', 'r7', 'r8'];
const CUATRO_PI2 = 4 * Math.PI * Math.PI;

let CU = { tocado: {} };
function cuadernoNuevo() {
    CU = { txt: {}, uni: {}, val: {}, ok: {}, tec: null, tira: null, fila: {}, resp: { masa: null, amp: null }, respOk: {},
        recta: { k: 3 }, rectaOk: false, verHilo: false, tecGraf: null, modo: 't', terminado: false, guionAbierto: false, tocado: {} };
    cerrarGrafica();
}

function pasoActual() {
    if (E.nivel !== 'guiada') return 0;
    const o = CU.ok;
    if (!o.L1) return 1;
    if (!(o.u1 && o.u2 && o.u3)) return 2;
    if (!(o.t_r1 && o.T_r1)) return 3;
    if (!(o.t_r2 && o.t_r3 && CU.respOk.masa)) return 4;
    if (!(o.t_r4 && CU.respOk.amp)) return 5;
    if (!['r5', 'r6', 'r7', 'r8'].every(r => o['L_' + r] && o['t_' + r])) return 6;
    if (!CU.rectaOk) return 7;
    if (!o.g) return 8;
    if (!o.LL) return 9;
    return 10;
}

// ── Guion ──────────────────────────────────────────────────
function renderGuion() {
    if (E.nivel !== 'guiada') return;
    const a = pasoActual() - 1, completo = a >= N_PASOS;
    const sub = i => i === 6 && E.curso === 'bach' ? 'Abre la gráfica, pasa a T² frente a L y ajusta la recta por mínimos cuadrados.' : PASOS[i][1];
    const li = i => `<li class="ahora" aria-current="step"><i>${i + 1}</i><div><b>${i18n.t(PASOS[i][0])}</b><span>${i18n.t(sub(i))}</span></div></li>`;
    document.getElementById('lista-pasos').innerHTML = PASOS.map((p, i) => i < a
        ? `<li class="hecho"><i aria-hidden="true">✓</i><span class="sr-only">${i18n.t('Hecho:')} </span>${i18n.t(p[0])}</li>`
        : i === a ? li(i) : `<li><i>${i + 1}</i>${i18n.t(p[0])}</li>`).join('');
    const nota = document.getElementById('guion-paso');
    nota.textContent = completo ? '✓ ' + i18n.t('{n} de {n}', { n: N_PASOS }) : i18n.t('Paso {a} de {n}', { a: a + 1, n: N_PASOS });
    nota.classList.toggle('completo', completo);
    document.getElementById('guion-cab').setAttribute('aria-expanded', String(CU.guionAbierto));
    document.getElementById('guion-cuerpo').hidden = !CU.guionAbierto;
    const plegado = document.getElementById('guion-plegado');
    plegado.hidden = CU.guionAbierto || completo;
    plegado.innerHTML = completo ? '' : li(a);
}

// ── Leer lo que escribe el alumno ──────────────────────────
function leerNumero(texto) {
    const m = /^(-?\d+(?:[.,]\d+)?)$/.exec(String(texto || '').trim().replace('−', '-').replace(/['’´]/g, ',').replace(/\s+/g, ''));
    if (!m) return null;
    const num = m[1].replace(',', '.');
    return { x: parseFloat(num), dec: num.includes('.') ? num.split('.')[1].length : 0 };
}
function unidad(texto) {
    return String(texto || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\s·*.×()]/g, '').replace(/[−⁻]/g, '-').replace(/²/g, '2').replace('^', '')
        .replace(/centimetros?|cms/g, 'cm').replace(/milimetros?|mms/g, 'mm').replace(/metros?|mts?/g, 'm').replace(/segundos?|segs?|sg/g, 's');
}
const U_G = ['m/s2', 'ms-2', 'm/s/s', 'n/kg', 'nkg-1'];
const n1 = v => i18n.num(v, 1), n2 = v => i18n.num(v, 2), n3 = v => i18n.num(v, 3);
const filaDe = id => FILAS.find(f => f.id === id);
// Longitud (mm) de cada fila: las cuatro primeras comparten la del paso 1
function lFila(id) { return filaDe(id).nueva ? CU.val['L_' + id] : CU.val.L1; }
function tFila(id) { return CU.ok['t_' + id] ? CU.val['t_' + id] / 10 : null; }

// Comprueba una longitud leída en la regla (en mm) contra el péndulo que hay montado
function revisarLongitud(mm, dec, enCm) {
    const T = (s, v) => i18n.t(s, v), L = E.p.L, d = mm - L;
    if (E.p.est !== 'reposo') return T('Para medir la longitud, deja el péndulo quieto: toca la esfera.');
    if (Math.abs(d + NUDO) <= 2.5) return T('Eso es lo que mide el hilo, hasta el nudo. El péndulo llega hasta el centro de la esfera, que es donde está su masa.');
    if (Math.abs(d + R_BOLA) <= 1.6) return T('Has leído la parte de arriba de la esfera. La longitud llega hasta su centro: lee también la parte de abajo y quédate con el punto medio, o suma el radio (15 mm).');
    if (Math.abs(d - R_BOLA) <= 1.6) return T('Has leído la parte de abajo de la esfera. La longitud llega hasta su centro: lee también la de arriba y quédate con el punto medio, o resta el radio (15 mm).');
    if (Math.abs(d) > 1.2) return T('No coincide con el péndulo que tienes montado. Pon el ojo a la altura de lo que lees (arriba y abajo de la esfera) y calcula dónde queda el centro.');
    if (enCm && dec === 0) return T('Faltan cifras: la regla da milímetros. Escribe también la décima de centímetro.');
    if (enCm && dec > 1) return T('Sobran cifras: con esta regla no se aprecia menos de un milímetro.');
    return '';
}

// Busca en lo que ha medido el cronómetro la medida que el alumno está apuntando
function buscarMedida(x) {
    for (let i = E.medidas.length - 1; i >= 0; i--) { const m = E.medidas[i]; if (!m.usado && Math.abs(m.valor - x) < 0.005) return m; }
    return null;
}
// Revisa una medida de tiempo. quiere: oscilaciones que tenía que haber (1 o 10). Devuelve '' si vale.
function revisarTiempo(m, x, e, quiere, o) {
    const T = (s, v) => i18n.t(s, v);
    if (!m) {
        const marca = Math.floor(E.cr.valor * 100 + 1e-6) / 100, igual = v => Math.abs(v - x) < 0.005;
        if (E.cr.marcha) return T('El cronómetro sigue en marcha: páralo y apunta lo que marca.');
        if (E.medidas.some(k => k.usado && igual(k.valor))) return T('Ese tiempo ya lo tienes apuntado. Cada casilla es una medida nueva: pon el cronómetro a cero y mide otra vez.');
        if (!E.medidas.length && marca === 0) return T('Ese tiempo no ha salido del cronómetro. Mide y apunta lo que marca.');
        if (igual(marca)) return T('El cronómetro siguió contando desde la medida anterior porque no lo pusiste a cero. Pulsa CERO antes de cada medida y repite.');
        if (marca === 0) return T('El cronómetro está a cero: mide primero y apunta lo que marque.');
        if (Math.abs(marca - x) < 1 || e.dec !== 2) return T('Copia el tiempo del cronómetro con sus dos decimales: marca {v} s.', { v: n2(marca) });
        return T('Ese tiempo no es el que marca el cronómetro: marca {v} s.', { v: n2(marca) });
    }
    const q = o.largo ? m.l : m.p;
    if (o.largo) {
        if (!q.movia) return T('El cronómetro corrió con el péndulo largo quieto. Sácalo de su pinza y suéltalo.');
        if (m.p.movia) return T('Estaban oscilando los dos péndulos y así es fácil confundirse. Para el corto tocando la esfera y repite.');
    } else {
        if (!q.mov0) return T('Pusiste en marcha el cronómetro con la esfera todavía quieta o en tu mano. Suéltala primero, déjala oscilar y empieza a contar cuando pase por el centro.');
        if (!q.mov1) return T('Cuando paraste el cronómetro el péndulo ya no oscilaba. Suelta la esfera y mide otra vez.');
        if (m.cambio) return T('Durante esa medida cambió el péndulo. Repítela.');
        if (m.bola !== o.bola) return T('Esa medida la hiciste con la esfera de {a}; aquí toca la de {b}.', { a: T(BOLAS.find(b => b.id === m.bola).nombre), b: T(BOLAS.find(b => b.id === o.bola).nombre) });
        if (Math.abs(m.L - o.L) > 0.6) return T(o.fija ? 'Has cambiado la longitud del péndulo: en esta parte tiene que seguir en {l} cm. Vuelve a dejarlo ahí y repite.' : 'Esa medida es de un péndulo de otra longitud. Mide con el que tienes montado ahora.', { l: n1(o.L / 10) });
        const a = Math.round(q.amp);
        if (o.grande && q.amp < 35) return T('La soltaste desde {a}°. Para ver si la amplitud influye, llévala hasta 40°: mientras la sujetas, la vista ampliada enseña el transportador.', { a });
        if (!o.grande && q.amp > 12.5) return T('La soltaste desde {a}°. Con ese ángulo el periodo se alarga un {p} %: repite soltando por debajo de 10°.', { a, p: n1((periodo(1, rad(q.amp)) / (2 * Math.PI) - 1) * 100) });
    }
    const n = q.n, N = Math.round(n);
    if (quiere === 1) {
        if (Math.abs(n - .5) < .22) return T('Eso ha sido media oscilación: solo la ida. Una oscilación completa es ida y vuelta, hasta que la esfera regresa a donde la soltaste.');
        if (n > 1.4) return T('Entre tus dos pulsaciones el péndulo hizo {n} oscilaciones. Aquí se mide una sola: ida y vuelta.', { n: n1(n) });
        if (n < .78) return T('Paraste el cronómetro antes de que la esfera volviera: fue {n} de oscilación.', { n: n2(n) });
        return '';
    }
    if (Math.abs(n - quiere / 2) < .6) return T('Has contado {q} idas: son {m} oscilaciones. Una oscilación es ida y vuelta.', { q: quiere, m: quiere / 2 });
    if (N === quiere - 1) return T('Entre tus dos pulsaciones el péndulo hizo 9 oscilaciones, no 10. Suele pasar por decir «uno» al poner en marcha el cronómetro: ahí se dice «cero».');
    if (N !== quiere) return T('Entre tus dos pulsaciones el péndulo hizo {N} oscilaciones; tienen que ser 10.', { N });
    const des = (n - N) * q.T;
    if (Math.abs(des) > (o.fina ? 0.25 : 0.4)) return T(des > 0 ? 'Paraste el cronómetro {d} s tarde. Es demasiado: repite la medida.' : 'Paraste el cronómetro {d} s antes de tiempo. Es demasiado: repite la medida.', { d: n2(Math.abs(des)) });
    return '';
}
function desfase(m, largo) { const q = largo ? m.l : m.p; return (q.n - Math.round(q.n)) * q.T; }
function textoDesfase(m, largo) {
    const d = desfase(m, largo), a = Math.abs(d);
    if (a < 0.03) return i18n.t('Tu dedo clavó las dos pulsaciones (menos de 0,03 s de fallo).');
    return i18n.t(d > 0 ? 'Entre las dos pulsaciones tu dedo metió {d} s de más.' : 'Entre las dos pulsaciones tu dedo se comió {d} s.', { d: n2(a) });
}

let pintando = false;
function comprobar(id) {
    const texto = (CU.txt[id] || '').trim();
    if (pintando || !texto || CU.ok[id]) return;
    const T = (s, v) => i18n.t(s, v);
    const bien = msg => { CU.ok[id] = true; CU.tec = { tipo: 'bien', msg }; };
    const revisa = msg => { CU.ok[id] = false; CU.tec = { tipo: 'revisa', msg }; };
    const hecho = () => { renderGuion(); renderCuaderno(true); if (CU.tec) anunciar((CU.tec.tipo === 'bien' ? '' : T('Revisa:') + ' ') + CU.tec.msg); };
    const e = leerNumero(texto), conUnidad = id === 'L1' || id === 'g' || id === 'LL', u = unidad(CU.uni[id]);
    CU.tira = null;
    if (!e) { revisa(T(conUnidad ? 'En la primera casilla escribe solo el número, por ejemplo {ej}. La unidad va en la casilla de al lado.' : 'Escribe solo el número, por ejemplo {ej}. La unidad ya está en la cabecera de la tabla.', { ej: n1(34.6) })); return hecho(); }
    if (conUnidad && !u) { revisa(T('Falta la unidad: un número sin unidad no dice qué has medido. Escríbela en la casilla de al lado.')); return hecho(); }
    const x = e.x;

    if (id === 'L1') {
        const f = { cm: 10, mm: 1, m: 1000 }[u];
        if (!f) { revisa(T('Mira la unidad: una longitud se mide en centímetros (cm), milímetros (mm) o metros (m).')); return hecho(); }
        const mm = x * f, dec = e.dec - (f === 1 ? -1 : f === 1000 ? 2 : 0), pega = revisarLongitud(mm, dec, true);
        const otra = E.p.est === 'reposo' && Math.abs(mm - E.p.L) > 1.2 && Object.keys({ cm: 10, mm: 1, m: 1000 }).find(k => Math.abs(x * { cm: 10, mm: 1, m: 1000 }[k] - E.p.L) <= 1.2);
        if (otra) revisa(T('El número está bien leído, pero no en esa unidad: {x} {u} no es lo que mide este péndulo. Mira en qué unidad está numerada la regla.', { x: texto, u }));
        else if (pega) revisa(pega);
        else if (E.bola !== 'acero') revisa(T('Para empezar, cuelga la esfera de acero.'));
        else if (E.p.L < 300 || E.p.L > 360) revisa(T('Bien leído, pero para esta parte deja el péndulo entre 30 y 36 cm: tira de la cuenta roja y vuelve a medir.'));
        else { CU.val.L1 = E.p.L; bien(T('Bien: del punto de giro al centro de la esfera. La regla da milímetros: fíate hasta ± 1 mm.')); }
    } else if (id === 'u1' || id === 'u2' || id === 'u3') {
        const m = buscarMedida(x), pega = revisarTiempo(m, x, e, 1, { bola: 'acero', L: CU.val.L1, fija: true });
        if (m) CU.tira = { m, quiere: 1 };
        if (pega) revisa(pega);
        else {
            m.usado = true; CU.val[id] = m.valor; CU.fila[id] = m; CU.ok[id] = true;
            const v = ['u1', 'u2', 'u3'].filter(k => CU.ok[k] || k === id).map(k => CU.val[k]);
            if (v.length < 3) bien(T('Apuntado. {d} Repite: suelta otra vez y vuelve a medir una sola oscilación.', { d: textoDesfase(m) }));
            else {
                const lo = Math.min(...v), hi = Math.max(...v);
                bien(T('Tus tres tiempos van de {a} a {b} s: se llevan {d} s, un {p} %. El péndulo no ha cambiado; lo que cambia es tu dedo.', { a: n2(lo), b: n2(hi), d: n2(hi - lo), p: i18n.num((hi - lo) / ((hi + lo) / 2) * 100, 0) }));
            }
        }
    } else if (id.startsWith('t_r')) {
        const f = filaDe(id.slice(2)), m = buscarMedida(x);
        const pega = revisarTiempo(m, x, e, 10, { bola: f.bola, L: lFila(f.id), fija: !f.nueva, fina: !f.nueva, grande: f.grande });
        if (m) CU.tira = { m, quiere: 10 };
        if (pega) revisa(pega);
        else {
            m.usado = true; CU.val[id] = m.valor; CU.fila[f.id] = m;
            const d = textoDesfase(m), Tm = m.valor / 10;
            if (f.id === 'r1') bien(T('Diez oscilaciones. {d} Ahora calcula el periodo: lo que tarda una sola.', { d }));
            else if (f.grande) bien(T('Apuntado: soltada desde {a}°. T = {t} s. Compáralo con el de la primera fila.', { a: Math.round(m.p.amp), t: n3(Tm) }));
            else bien(T('Apuntado: T = {t} s. {d}', { t: n3(Tm), d }));
        }
    } else if (id === 'T_r1') {
        const t = CU.val.t_r1;
        if (Math.abs(x - t) < 0.006) revisa(T('Ese es el tiempo de diez oscilaciones. El periodo es lo que tarda una: divide entre 10.'));
        else if (Math.abs(x - t / 10) > 0.0051) revisa(T('Repasa la cuenta: T = t / 10.'));
        else if (e.dec < 2) revisa(T('Faltan cifras: al dividir entre 10 no se pierde ninguna. Escribe {v}.', { v: n3(t / 10) }));
        else {
            const v = ['u1', 'u2', 'u3'].map(k => CU.val[k]), lo = Math.min(...v), hi = Math.max(...v);
            bien(T('T = {t} s. Con una sola oscilación te salía entre {a} y {b} s; ahora el fallo del dedo se reparte entre diez. A partir de aquí el periodo lo calcula el cuaderno.', { t: n3(t / 10), a: n2(lo), b: n2(hi) }));
        }
    } else if (id.startsWith('L_r')) {
        const f = filaDe(id.slice(2)), mm = x * 10, pega = revisarLongitud(mm, e.dec, true);
        const otras = FILAS_GRAF.filter(r => r !== f.id && lFila(r) != null && (r === 'r1' || CU.ok['L_' + r])).map(lFila);
        const lo = Math.min(E.p.L, ...otras), hi = Math.max(E.p.L, ...otras), cmA = v => n1(v / 10), cmB = cmA;
        const quieto = E.p.est === 'reposo';
        if (quieto && Math.abs(x - E.p.L) <= 1.2) revisa(T('Eso son milímetros, y esta columna va en centímetros: escribe {v}.', { v: n1(x / 10) }));
        else if (quieto && Math.abs(x * 1000 - E.p.L) <= 1.2) revisa(T('Eso son metros, y esta columna va en centímetros: escribe {v}.', { v: n1(x * 100) }));
        else if (pega) revisa(pega);
        else if (E.bola !== 'acero') revisa(T('En esta parte se usa siempre la esfera de acero.'));
        else if (otras.some(l => Math.abs(l - E.p.L) < 39.5)) revisa(T('Bien leído, pero se parece mucho a una longitud que ya tienes. Cámbiala al menos 4 cm.'));
        else if (otras.length === 4 && hi - lo < 240) {
            const a = Math.max(...otras) - 240, b = Math.min(...otras) + 240;   // lo que tendría que medir este para abrir el abanico
            revisa(T('Bien leído, pero tus péndulos se parecen demasiado y la recta no se vería bien.') + ' ' + (a >= L_MIN && b <= L_MAX ? T('Este tiene que medir menos de {a} cm o más de {b} cm.', { a: cmA(a), b: cmB(b) }) : a >= L_MIN ? T('Este tiene que medir menos de {a} cm.', { a: cmA(a) }) : T('Este tiene que medir más de {b} cm.', { b: cmB(b) })));
        }
        // con el penúltimo se comprueba que el último aún podrá abrir el abanico (si no, no habría salida)
        else if (otras.length === 3 && Math.max(hi - L_MIN, L_MAX - lo) < 240) revisa(T('Bien leído, pero tus péndulos se parecen demasiado y con el que te queda ya no podrías arreglarlo. Este tiene que medir menos de {a} cm o más de {b} cm.', { a: cmA(L_MAX - 240), b: cmB(L_MIN + 240) }));
        else { CU.val[id] = E.p.L; bien(T('Longitud apuntada. Ahora, diez oscilaciones desde menos de 10°.')); }
    } else if (id === 'g') {
        const g0 = CUATRO_PI2 / CU.val.k;
        if (!U_G.includes(u)) revisa(T(u === 'm/s' ? 'Eso son unidades de velocidad. La aceleración se mide en m/s².' : 'Mira la unidad: g es una aceleración y se mide en m/s².'));
        else if (Math.abs(x - CU.val.k / CUATRO_PI2) < 0.01 || Math.abs(x - CUATRO_PI2 * CU.val.k) < 2) revisa(T('Repasa el despeje: la pendiente es 4π² / g, así que g = 4π² / pendiente.'));
        else if (Math.abs(x - g0) > Math.max(0.006 * g0, e.dec < 2 ? 0.051 : 0.006)) revisa(T('Repasa la cuenta: g = 4π² / pendiente, con 4π² = 39,48 y tu pendiente, {k} s²/m.', { k: n3(CU.val.k) }));
        else if (e.dec < 1) revisa(T('Faltan cifras: tu pendiente tiene tres. Escribe g con dos decimales.'));
        else if (e.dec > 3) revisa(T('Sobran cifras: tu pendiente solo tiene tres o cuatro cifras fiables.'));
        else { CU.val.g = x; CU.terminado = true; bien(T('g = {g} m/s². Lo has medido con un hilo, una regla y un reloj.', { g: i18n.num(x, e.dec) })); }
    } else if (id === 't_L') {
        const m = buscarMedida(x), pega = revisarTiempo(m, x, e, 10, { largo: true });
        if (m) CU.tira = { m, quiere: 10, largo: true };
        if (pega) revisa(pega);
        else if (m.largo !== E.largo.id) revisa(T('Esa medida es de otro péndulo largo.'));
        else { m.usado = true; CU.val.t_L = m.valor; CU.fila.largo = m; bien(T('Apuntado: T = {t} s. {d} Ahora despeja la longitud de T = 2π·√(L / g).', { t: n3(m.valor / 10), d: textoDesfase(m, true) })); }
    } else if (id === 'LL') {
        const f = { cm: 100, m: 1, mm: 1000 }[u], Tl = CU.val.t_L / 10, esp = CU.val.g * Tl * Tl / CUATRO_PI2;
        if (!f) revisa(T('Mira la unidad: una longitud se mide en metros (m) o centímetros (cm).'));
        else {
            const m = x / f, real = E.largo.L / 1000;
            if (Math.abs(m - esp) > 0.012 * esp) revisa(T('Repasa la cuenta: L = g · T² / (4π²), con tu g = {g} m/s² y T = {t} s.', { g: n2(CU.val.g), t: n3(Tl) }));
            else { CU.val.LL = m; bien(T('El gancho del péndulo largo {n} está a {r} m del centro de la plomada, y tú has medido {m} m sin regla: te has quedado a {d} cm.', { n: E.largo.id, r: n2(real), m: n2(m), d: i18n.num(Math.abs(m - real) * 100, 0) })); }
        }
    }
    return hecho();
}

// ── Preguntas de conclusión ────────────────────────────────
function periodos() { return { ac: tFila('r1'), al: tFila('r2'), ma: tFila('r3'), gr: tFila('r4') }; }
function opcionesMasa() {
    const T = (s, v) => i18n.t(s, v), p = periodos(), dif = (Math.max(p.ac, p.al, p.ma) - Math.min(p.ac, p.al, p.ma)) / p.ac * 100;
    const datos = T('Con 110 g, 38 g y 10 g te ha salido T = {a}, {b} y {c} s.', { a: n3(p.ac), b: n3(p.al), c: n3(p.ma) });
    return [
        { txt: T('Sí: cuanto más pesa la esfera, más tarda en cada oscilación.'), exp: datos + ' ' + T('La esfera de acero pesa once veces más que la de madera y sus periodos se diferencian en centésimas: eso es lo que falla tu dedo, no la masa.') },
        { txt: T('Sí: cuanto más pesa la esfera, más deprisa oscila.'), exp: datos + ' ' + T('Si la masa influyera, con once veces más masa se notaría muchísimo. Las diferencias son de centésimas: lo que falla tu dedo.') },
        { txt: T('No: los tres periodos coinciden dentro de lo que falla mi dedo.'), ok: true, exp: datos + ' ' + T(dif < 2.5 ? 'Se diferencian menos de un {p} %. La Tierra tira más de la esfera que más pesa, pero también cuesta más moverla: las dos cosas se compensan. La de madera se frena antes por el aire, pero tarda lo mismo.' : 'Se diferencian un {p} %, que es mucho para ser solo tu dedo: alguna medida salió regular. Aun así, con once veces más masa el cambio sería enorme si la masa influyera.', { p: n1(Math.max(dif, .1)) }) },
    ];
}
function opcionesAmp() {
    const T = (s, v) => i18n.t(s, v), p = periodos(), m = CU.fila.r4, a = Math.round(m.p.amp), a1 = Math.round(CU.fila.r1.p.amp), sube = (p.gr / p.ac - 1) * 100;
    const poco = sube < 1.5, real = (m.p.T / CU.fila.r1.p.T - 1) * 100;
    const datos = poco ? T('Desde {a1}° te salió T = {t1} s y desde {a}°, T = {t} s: casi lo mismo. Pero el técnico vio que desde {a}° el péndulo tardaba un {r} % más: la diferencia se la comió tu dedo.', { a1, t1: n3(p.ac), a, t: n3(p.gr), r: n1(real) })
        : T('Desde {a1}° te salió T = {t1} s y desde {a}°, T = {t} s: un {p} % más.', { a1, t1: n3(p.ac), a, t: n3(p.gr), p: n1(sube) });
    const bach = E.curso === 'bach' ? ' ' + T('La fórmula T = 2π·√(L / g) solo vale para ángulos pequeños; para ángulos mayores, T ≈ T₀ · (1 + θ₀² / 16), con θ₀ en radianes.') : '';
    return [
        { txt: T('No: el periodo es el mismo se suelte desde donde se suelte.'), exp: datos + ' ' + (poco ? T('Con las dos pulsaciones más afinadas lo habrías visto en tus números.') : T('Diez oscilaciones tardaron {d} s más, mucho más de lo que falla tu dedo.', { d: n2((p.gr - p.ac) * 10) })) },
        { txt: T('Con ángulos pequeños casi no cambia, pero desde 40° el periodo es claramente mayor.'), ok: true, exp: datos + ' ' + T('Por eso se suelta siempre desde menos de 10°: ahí el periodo solo crece un 0,2 %.') + bach },
        { txt: T('Sí: cuanto más se aparta, menos tarda, porque baja con más velocidad.'), exp: datos + ' ' + T('Va más deprisa, pero tiene que recorrer mucho más camino, y con ángulos grandes pierde.') },
    ];
}
function elegirRespuesta(cual, k) {
    if (CU.respOk[cual]) return;
    CU.resp[cual] = k;
    const o = (cual === 'masa' ? opcionesMasa() : opcionesAmp())[k];
    if (o.ok) CU.respOk[cual] = true;
    CU.tec = null; CU.tira = null;
    renderGuion(); renderCuaderno(true);
    anunciar(o.exp);
}

// ── Gráfica ────────────────────────────────────────────────
function puntos() {
    return FILAS_GRAF.filter(r => CU.ok['t_' + r] && lFila(r) != null).map(r => { const L = lFila(r) / 1000, t = tFila(r); return { L, T: t, y: t * t, r }; });
}
function pendienteOrigen(ps) { let a = 0, b = 0; ps.forEach(p => { a += p.L * p.y; b += p.L * p.L; }); return a / b; }
function minimosCuadrados(ps) {
    const n = ps.length, sx = ps.reduce((s, p) => s + p.L, 0), sy = ps.reduce((s, p) => s + p.y, 0);
    const sxx = ps.reduce((s, p) => s + p.L * p.L, 0), sxy = ps.reduce((s, p) => s + p.L * p.y, 0), d = n * sxx - sx * sx;
    const a = (n * sxy - sx * sy) / d, b = (sy - a * sx) / n;
    const s2 = ps.reduce((s, p) => s + Math.pow(p.y - a * p.L - b, 2), 0) / Math.max(1, n - 2);
    return { a, b, ua: Math.sqrt(s2 * n / d), ub: Math.sqrt(s2 * sxx / d) };
}
// duda relativa de g: lo que se dispersan los puntos alrededor de la recta
function dudaG() {
    const ps = puntos();
    if (E.curso === 'bach') { const m = minimosCuadrados(ps); return Math.max(m.ua / m.a, 0.004); }
    const k = CU.val.k, s = Math.sqrt(ps.reduce((q, p) => q + Math.pow(p.y - k * p.L, 2), 0) / (ps.length - 1) / ps.reduce((q, p) => q + p.L * p.L, 0));
    return Math.max(s / k, 0.005);
}
const GR = { w: 796, h: 446, x0: 70, x1: 770, y0: 392, y1: 26, Lmax: 0.6 };
function ejesGraf(modo) { return modo === 't' ? { max: 1.6, paso: .2, dec: 1, rot: 'T (s)' } : { max: 2.4, paso: .4, dec: 1, rot: 'T² (s²)' }; }
function dibujarEjes(s, R, eje, grande) {
    const el = K.el, X = L => R.x0 + (R.x1 - R.x0) * L / R.Lmax, Y = v => R.y0 - (R.y0 - R.y1) * v / eje.max;
    el('rect', { x: R.x0, y: R.y1, width: R.x1 - R.x0, height: R.y0 - R.y1, fill: '#fffdf8', stroke: '#b9a58f' }, s);
    if (grande) {   // papel milimetrado
        for (let i = 1; i < 60; i++) if (i % 10) el('line', { x1: X(i / 100), y1: R.y1, x2: X(i / 100), y2: R.y0, stroke: '#e9d8c6', 'stroke-width': i % 5 ? .5 : .9 }, s);
        const n = Math.round(eje.max / eje.paso) * 4;
        for (let j = 1; j < n; j++) if (j % 4) el('line', { x1: R.x0, y1: Y(j * eje.paso / 4), x2: R.x1, y2: Y(j * eje.paso / 4), stroke: '#e9d8c6', 'stroke-width': .6 }, s);
    }
    const f = grande ? 15 : 13;
    for (let i = 0; i <= 6; i++) {
        const x = X(i / 10);
        el('line', { x1: x, y1: R.y1, x2: x, y2: R.y0, stroke: '#d3bca3', 'stroke-width': 1 }, s);
        K.txt(s, x, R.y0 + f + 4, i18n.num(i / 10, 1), { 'font-size': f, 'text-anchor': 'middle', fill: '#14202b' });
    }
    for (let v = 0; v <= eje.max + 1e-9; v += eje.paso) {
        const y = Y(v);
        el('line', { x1: R.x0, y1: y, x2: R.x1, y2: y, stroke: '#d3bca3', 'stroke-width': 1 }, s);
        K.txt(s, R.x0 - 7, y + 5, i18n.num(v, eje.dec), { 'font-size': f, 'text-anchor': 'end', fill: '#14202b' });
    }
    if (grande) {
        K.txt(s, (R.x0 + R.x1) / 2, R.h - 6, 'L (m)', { 'font-size': 15, 'text-anchor': 'middle', 'font-weight': 650, fill: '#14202b' });
        K.txt(s, 18, (R.y0 + R.y1) / 2, eje.rot, { 'font-size': 15, 'text-anchor': 'middle', 'font-weight': 650, fill: '#14202b', transform: `rotate(-90 18 ${(R.y0 + R.y1) / 2})` });
    }
    return { X, Y };
}
function cruz(s, x, y, r, color) { K.el('path', { d: `M${x - r} ${y - r} L${x + r} ${y + r} M${x - r} ${y + r} L${x + r} ${y - r}`, stroke: color || '#14305c', 'stroke-width': 2.4, 'stroke-linecap': 'round' }, s); }
function dibujarMini(s) {
    K.vaciar(s);
    const R = { w: 360, h: 118, x0: 34, x1: 344, y0: 96, y1: 6, Lmax: .6 }, eje = ejesGraf('t2'), A = dibujarEjes(s, R, eje, false);
    if (CU.rectaOk) { const b = E.curso === 'bach' ? minimosCuadrados(puntos()).b : 0; K.el('line', { x1: A.X(0), y1: A.Y(b), x2: A.X(.58), y2: A.Y(b + CU.val.k * .58), stroke: '#005a80', 'stroke-width': 2 }, s); }
    puntos().forEach(p => cruz(s, A.X(p.L), A.Y(p.y), 4));
    s.setAttribute('aria-label', i18n.t('Gráfica de T² frente a L con {n} puntos', { n: puntos().length }));
}
let grafG = null;
function abrirGrafica() {
    if (E.nivel !== 'guiada') return;
    E.bloqueado = true;
    document.getElementById('velo').hidden = false; document.getElementById('sobre').hidden = false;
    if (!CU.rectaOk) CU.modo = 't';
    dibujarGrafica();
    document.getElementById('sobre-cerrar').focus();
}
function cerrarGrafica() {
    const s = document.getElementById('sobre'); if (!s || s.hidden) { E.bloqueado = false; return; }
    s.hidden = true; document.getElementById('velo').hidden = true; E.bloqueado = false; previo = performance.now();
    renderGuion(); renderCuaderno();
}
function dibujarGrafica() {
    const s = document.getElementById('graf'), T = (t, v) => i18n.t(t, v), ps = puntos(), bach = E.curso === 'bach', t2 = CU.modo === 't2';
    K.vaciar(s);
    document.querySelectorAll('#graf-modo button').forEach(b => b.setAttribute('aria-pressed', b.dataset.modo === CU.modo));
    const eje = ejesGraf(CU.modo), A = dibujarEjes(s, GR, eje, true);
    grafG = { A, eje };
    const fijar = document.getElementById('graf-fijar'), pie = document.getElementById('graf-texto');
    let texto = '';
    if (!t2) {
        // T frente a L: los puntos no siguen una recta que pase por el origen
        const u = ps.reduce((a, b) => b.L > a.L ? b : a, ps[0]);
        K.el('line', { x1: A.X(0), y1: A.Y(0), x2: A.X(u.L), y2: A.Y(u.T), stroke: '#8796a3', 'stroke-width': 1.6, 'stroke-dasharray': '7 6' }, s);
        ps.forEach(p => cruz(s, A.X(p.L), A.Y(p.T), 6));
        const c = ps.reduce((a, b) => b.L < a.L ? b : a, ps[0]);
        texto = T('La línea de puntos une el origen con tu péndulo más largo: los demás quedan por encima. El de {a} cm es {r} veces más largo que el de {b} cm, pero su periodo solo es {q} veces mayor. <b>T no es proporcional a L.</b> Prueba con T².', { a: n1(u.L * 100), b: n1(c.L * 100), r: n1(u.L / c.L), q: n2(u.T / c.T) });
        fijar.hidden = true;
    } else {
        if (CU.verHilo && CU.rectaOk) {   // qué habría pasado midiendo solo el hilo
            const d = NUDO / 1000, k = CU.val.k;
            K.el('line', { x1: A.X(0), y1: A.Y(k * d), x2: A.X(.58 - d), y2: A.Y(k * .58), stroke: '#a3541a', 'stroke-width': 1.8, 'stroke-dasharray': '6 5' }, s);
            ps.forEach(p => cruz(s, A.X(p.L - d), A.Y(p.y), 5, '#a3541a'));
        }
        const mc = minimosCuadrados(ps), k = CU.rectaOk ? CU.val.k : bach ? null : CU.recta.k, b = CU.rectaOk && bach ? mc.b : 0;
        if (k != null) {
            const Lf = Math.min(.59, (eje.max * .98 - b) / k);
            K.el('line', { x1: A.X(0), y1: A.Y(b), x2: A.X(Lf), y2: A.Y(b + k * Lf), stroke: '#005a80', 'stroke-width': 2.6, 'stroke-linecap': 'round' }, s);
            if (!CU.rectaOk) {   // asa para girar la regla alrededor del origen
                const g = K.g(s, { class: 'coger', tabindex: 0, role: 'slider', 'aria-label': T('Regla: girarla alrededor del origen. Flechas arriba y abajo.'), 'aria-valuetext': T('Pendiente {k} s²/m', { k: n2(k) }) });
                const hx = A.X(Lf), hy = A.Y(k * Lf);
                K.el('circle', { cx: hx, cy: hy, r: 22, fill: '#fff', opacity: 0 }, g);
                K.el('circle', { cx: hx, cy: hy, r: 11, fill: '#fff', stroke: '#005a80', 'stroke-width': 3 }, g);
                K.el('path', { d: `M${hx - 4} ${hy - 16} l4 -5 l4 5 M${hx - 4} ${hy + 16} l4 5 l4 -5`, fill: 'none', stroke: '#005a80', 'stroke-width': 2.2, 'stroke-linecap': 'round' }, g);
                K.el('circle', { class: 'foco', cx: hx, cy: hy, r: 17, fill: 'none', stroke: '#005a80', 'stroke-width': 2, 'stroke-dasharray': '5 3' }, g);
                grafG.asa = g;
                const tecl = ev => { if (ev.key !== 'ArrowUp' && ev.key !== 'ArrowDown') return; CU.recta.k = clamp(CU.recta.k + (ev.key === 'ArrowUp' ? 1 : -1) * (ev.shiftKey ? .1 : .01), 1, 8); CU.tecGraf = null; dibujarGrafica(); grafG.asa.focus(); ev.preventDefault(); };
                g.addEventListener('keydown', tecl);
            }
        }
        ps.forEach(p => cruz(s, A.X(p.L), A.Y(p.y), 6));
        if (CU.rectaOk) {
            texto = bach ? T('Mínimos cuadrados: pendiente = <b>{k} ± {u} s²/m</b>; ordenada en el origen = {b} ± {ub} s².', { k: n3(mc.a), u: n3(mc.ua), b: n3(mc.b), ub: n3(mc.ub) })
                : T('Recta fijada: pendiente = <b>{k} s²/m</b>. Con ella, g = 4π² / pendiente.', { k: n3(CU.val.k) });
            if (CU.verHilo) texto += ' ' + T('<span class="pega">En naranja, lo que saldría midiendo solo el hilo: la misma pendiente, pero la recta ya no pasa por el origen; corta el eje en {c} s².</span>', { c: n2(CU.val.k * NUDO / 1000) });
            fijar.hidden = false; fijar.textContent = T(CU.verHilo ? 'Quitar la prueba' : '¿Y midiendo solo el hilo?'); fijar.className = 'bot';
        } else {
            texto = CU.tecGraf ? `<span class="pega">${CU.tecGraf}</span>` : bach ? T('Ahora los puntos sí se alinean. Ajusta la recta que mejor pasa por ellos.')
                : T('Ahora los puntos sí se alinean. Gira la regla desde el círculo hasta que pase por el origen y lo más cerca posible de todos. Pendiente: <b>{k} s²/m</b>.', { k: n2(CU.recta.k) });
            fijar.hidden = false; fijar.textContent = T(bach ? 'Ajustar por mínimos cuadrados' : 'Fijar la recta'); fijar.className = 'bot bot-lleno';
        }
    }
    pie.innerHTML = texto;
}
function fijarRecta() {
    const ps = puntos(), bach = E.curso === 'bach';
    if (CU.rectaOk) { CU.verHilo = !CU.verHilo; dibujarGrafica(); return; }
    if (bach) { const m = minimosCuadrados(ps); CU.val.k = Math.round(m.a * 1000) / 1000; CU.rectaOk = true; }
    else {
        const k0 = pendienteOrigen(ps), k = CU.recta.k;
        if (Math.abs(k - k0) / k0 > 0.02) { CU.tecGraf = i18n.t(k > k0 ? 'La regla deja casi todos los puntos por debajo: inclínala un poco menos.' : 'La regla deja casi todos los puntos por encima: inclínala un poco más.'); dibujarGrafica(); anunciar(CU.tecGraf); return; }
        CU.val.k = Math.round(k * 100) / 100; CU.rectaOk = true;
    }
    CU.tecGraf = null; CU.tec = { tipo: 'bien', msg: i18n.t('Recta trazada: pendiente = {k} s²/m. Cierra la gráfica y calcula g.', { k: n3(CU.val.k) }) }; CU.tira = null;
    dibujarGrafica(); anunciar(CU.tec.msg);
}
function prepararGrafica() {
    const s = document.getElementById('graf');
    let coge = false;
    const mover = e => {
        const r = s.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * GR.w, y = (e.clientY - r.top) / r.height * GR.h;
        const L = (x - GR.x0) / (GR.x1 - GR.x0) * GR.Lmax, v = (GR.y0 - y) / (GR.y0 - GR.y1) * grafG.eje.max;
        if (L > .05) { CU.recta.k = clamp(Math.round(v / L * 100) / 100, 1, 8); CU.tecGraf = null; dibujarGrafica(); }
    };
    s.addEventListener('pointerdown', e => { if (grafG && grafG.asa && grafG.asa.contains(e.target)) { coge = true; try { s.setPointerCapture(e.pointerId); } catch (err) { /* */ } e.preventDefault(); } });
    s.addEventListener('pointermove', e => { if (coge) mover(e); });
    const fin = () => { coge = false; };
    s.addEventListener('pointerup', fin); s.addEventListener('pointercancel', fin);
    s.addEventListener('touchstart', e => { if (e.target.closest && e.target.closest('.coger')) e.preventDefault(); }, { passive: false });
    s.addEventListener('touchmove', e => { if (coge) e.preventDefault(); }, { passive: false });
    document.getElementById('sobre-cerrar').addEventListener('click', cerrarGrafica);
    document.getElementById('velo').addEventListener('click', cerrarGrafica);
    document.getElementById('graf-fijar').addEventListener('click', fijarRecta);
    document.querySelectorAll('#graf-modo button').forEach(b => b.addEventListener('click', () => { CU.modo = b.dataset.modo; dibujarGrafica(); }));
}

// ── Tira del cronómetro: lo que vio el técnico ─────────────
function htmlTira(t) {
    const q = t.largo ? t.m.l : t.m.p, n = q.n, N = Math.max(t.quiere, Math.round(n)), w = 332, x = v => 14 + (w - 28) * Math.min(v, N + .3) / (N + .3);
    let s = `<svg class="tira" viewBox="0 0 ${w} 46" role="img" aria-label="${esc(i18n.t('Tira del cronómetro: {n} oscilaciones entre las dos pulsaciones', { n: n1(n) }))}">`;
    s += `<rect x="1" y="12" width="${w - 2}" height="18" rx="3" fill="#fffdf4" stroke="#cfc4a4"/>`;
    for (let k = 0; k <= N; k++) {
        s += `<line x1="${x(k)}" y1="14" x2="${x(k)}" y2="28" stroke="#14202b" stroke-width="${k % 5 === 0 ? 2 : 1.1}"/>`;
        if (N <= 2 || k % 5 === 0) s += `<text x="${x(k)}" y="43" font-size="13" text-anchor="middle" fill="#3a4855">${k}</text>`;
    }
    const marca = (v, c) => `<path d="M${x(v)} 13 l-5 -9 h10 z" fill="${c}"/><line x1="${x(v)}" y1="13" x2="${x(v)}" y2="29" stroke="${c}" stroke-width="2"/>`;
    s += marca(0, '#17663f') + marca(Math.max(0, n), Math.round(n) === t.quiere && Math.abs(n - t.quiere) * q.T < .4 ? '#005a80' : '#b3261e');
    return s + '</svg>';
}
// Los tiempos de una sola oscilación frente al periodo sacado de diez
function htmlDispersion() {
    const v = ['u1', 'u2', 'u3'].map(k => CU.val[k]), T10 = CU.val.t_r1 / 10, lo = Math.min(...v, T10) - .04, hi = Math.max(...v, T10) + .04, w = 332;
    const x = t => 12 + (w - 24) * (t - lo) / (hi - lo);
    let s = `<svg class="tira" viewBox="0 0 ${w} 50" role="img" aria-label="${esc(i18n.t('Tus tres tiempos de una oscilación frente al periodo sacado de diez'))}"><line x1="6" y1="24" x2="${w - 6}" y2="24" stroke="#8796a3" stroke-width="1.2"/>`;
    v.forEach(t => { s += `<circle cx="${x(t)}" cy="24" r="5" fill="#fff" stroke="#a3541a" stroke-width="2.2"/>`; });
    s += `<path d="M${x(T10)} 15 l8 9 l-8 9 l-8 -9 z" fill="#005a80"/>`;
    s += `<text x="${x(lo + .04)}" y="45" font-size="13" text-anchor="middle" fill="#3a4855">${n2(Math.min(...v, T10))} s</text><text x="${x(hi - .04)}" y="45" font-size="13" text-anchor="middle" fill="#3a4855">${n2(Math.max(...v, T10))} s</text>`;
    s += `<text x="${w / 2}" y="10" font-size="13" text-anchor="middle" fill="#3a4855">${esc(i18n.t('○ una oscilación   ◆ diez, entre diez'))}</text>`;
    return s + '</svg>';
}

// ── Lo que diría el técnico al final ───────────────────────
function informe() {
    const T = (s, v) => i18n.t(s, v), ms = FILAS_GRAF.map(r => CU.fila[r]).filter(Boolean), out = [];
    const medio = ms.reduce((s, m) => s + Math.abs(desfase(m)), 0) / ms.length, Tm = ms.reduce((s, m) => s + m.p.T, 0) / ms.length;
    out.push(T('Tu dedo falló de media {d} s por medida. Repartido entre diez oscilaciones es un {p} % del periodo, y en g cuenta el doble porque el periodo va al cuadrado.', { d: n2(medio), p: n1(medio / (10 * Tm) * 100) }));
    const v = ['u1', 'u2', 'u3'].map(k => CU.val[k]), sp = (Math.max(...v) - Math.min(...v)) / 2 / Tm;
    out.push(T('Con una sola oscilación, como en el paso 2, tu g habría bailado un ± {p} %.', { p: i18n.num(Math.max(1, sp * 200), 0) }));
    const sesgo = ms.reduce((s, m) => s + desfase(m), 0) / ms.length, dif = (CU.val.g - G) / G;
    if (Math.abs(dif) > dudaG() && Math.abs(sesgo) > 0.035) out.push(T(sesgo > 0 ? 'Tus puntos están bien alineados, pero casi siempre paraste el cronómetro un poco tarde: eso alarga todos los periodos y hace que g salga algo baja.' : 'Tus puntos están bien alineados, pero casi siempre paraste el cronómetro un poco pronto: eso acorta todos los periodos y hace que g salga algo alta.'));
    const ext = ms.filter(m => !m.p.centro).length;
    if (ext >= 2) out.push(T('En {n} de {t} medidas pusiste en marcha el cronómetro con la esfera en un extremo, donde casi no se mueve y cuesta acertar el instante. Por el centro pasa deprisa y se acierta mejor.', { n: ext, t: ms.length }));
    if (E.curso === 'bach') out.push(T('Lo que no cuenta: la esfera no es un punto (corrige L menos de un 0,1 %) y soltar desde 10° alarga el periodo un 0,2 %.'));
    return out;
}

// ── Cuaderno ───────────────────────────────────────────────
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function abierto(id, paso) {
    if (CU.ok[id]) return false;
    const o = CU.ok;
    if (id === 'L1') return paso === 1;
    if (id === 'u1') return paso === 2;
    if (id === 'u2') return paso === 2 && !!o.u1;
    if (id === 'u3') return paso === 2 && !!o.u2;
    if (id === 't_r1') return paso === 3;
    if (id === 'T_r1') return paso === 3 && !!o.t_r1;
    if (id === 't_r2') return paso === 4;
    if (id === 't_r3') return paso === 4 && !!o.t_r2;
    if (id === 't_r4') return paso === 5;
    if (id.startsWith('L_r') || (id.startsWith('t_r') && filaDe(id.slice(2)).nueva)) {
        if (paso !== 6) return false;
        const r = id.slice(2), i = ['r5', 'r6', 'r7', 'r8'].indexOf(r), antes = i === 0 || (o['L_r' + (4 + i)] && o['t_r' + (4 + i)]);
        return antes && (id[0] === 'L' ? true : !!o['L_' + r]);
    }
    if (id === 'g') return paso === 8;
    if (id === 't_L') return paso === 9;
    if (id === 'LL') return paso === 9 && !!o.t_L;
    return false;
}
function renderCuaderno(mantenerFoco) {
    if (E.nivel !== 'guiada' || pintando) return;
    pintando = true;
    try { pintarCuaderno(mantenerFoco); } finally { pintando = false; }
}
function pintarCuaderno(mantenerFoco) {
    const cuerpo = document.getElementById('cuaderno-cuerpo'), pie = document.getElementById('cuaderno-pie');
    const activo = document.activeElement, idFoco = activo && cuerpo.contains(activo) ? activo.id : null;
    const paso = pasoActual(), bach = E.curso === 'bach', T = (s, v) => i18n.t(s, v);
    let primera = true;
    const caja = (id, rot, clase) => {
        const ok = !!CU.ok[id], ab = abierto(id, paso), act = ab && primera;
        if (ab) primera = false;
        return `<input id="dato-${id}" class="caja${clase ? ' ' + clase : ''}${ok ? ' hecha' : act ? ' activa' : ''}" type="text" inputmode="decimal" autocomplete="off" aria-label="${esc(T(rot))}" value="${esc(CU.txt[id] || '')}" ${ok ? 'readonly' : ab ? '' : 'disabled'}>`;
    };
    const cajaUni = (id, rot) => {
        const ok = !!CU.ok[id], ab = abierto(id, paso);
        return `<input id="uni-${id}" class="caja uni${ok ? ' hecha' : ''}" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${esc(T(rot))}: ${T('unidad')}" placeholder="${ab ? esc(T('unidad')) : ''}" value="${esc(CU.uni[id] || '')}" ${ok ? 'readonly' : ab ? '' : 'disabled'}>`;
    };
    const tecHtml = () => (CU.tec ? `<p class="tecnico${CU.tec.tipo === 'revisa' ? ' revisa' : ''}" id="tecnico">${CU.tec.tipo === 'revisa' ? '<span class="sr-only">' + T('Revisa:') + ' </span>' : ''}${esc(CU.tec.msg)}</p>`
        : paso === 1 ? `<p class="tecnico pista" id="tecnico">${T('Escribe el número en la primera casilla y la unidad en la segunda, y pulsa Intro. El técnico te dice si vale.')}</p>` : '')
        + (CU.tira ? `<div class="huella"><span>${T('Lo que vio el técnico: ▼ tus dos pulsaciones sobre las oscilaciones del péndulo')}</span>${htmlTira(CU.tira)}</div>` : '');

    // 1 · longitud
    let html = `<table class="t3 cal"><tbody><tr${abierto('L1', paso) ? ' class="act"' : ''}><th scope="row">${T('Longitud')}, <i>L</i></th><td>${caja('L1', 'Longitud del péndulo: valor')}${cajaUni('L1', 'Longitud del péndulo')}</td></tr>`;
    // 2 · una sola oscilación
    if (paso >= 2) html += `<tr${paso === 2 ? ' class="act"' : ''}><th scope="row">${T('Una oscilación')} (s)</th><td class="tres">${caja('u1', 'Una oscilación, primera medida, en segundos', 'corta')}${caja('u2', 'Una oscilación, segunda medida, en segundos', 'corta')}${caja('u3', 'Una oscilación, tercera medida, en segundos', 'corta')}</td></tr>`;
    html += '</tbody></table>';
    if (paso <= 2) html += tecHtml();

    // 3-6 · tabla de medidas
    if (paso >= 3) {
        const nom = { acero: 'Acero', aluminio: 'Aluminio', madera: 'Madera' };
        html += `<table class="t3 med"><thead><tr><th scope="col">${T('Esfera')}</th><th scope="col"><i>θ</i><sub>0</sub></th><th scope="col"><i>L</i> (cm)</th><th scope="col"><i>t</i><sub>10</sub> (s)</th><th scope="col"><i>T</i> (s)</th></tr></thead><tbody>`;
        FILAS.forEach(f => {
            if (f.paso > paso) return;
            const m = CU.fila[f.id], act = abierto('t_' + f.id, paso) || abierto('L_' + f.id, paso) || abierto('T_' + f.id, paso), L = lFila(f.id);
            const celL = f.nueva ? caja('L_' + f.id, 'Longitud del péndulo en centímetros') : `<span class="auto">${n1(L / 10)}</span>`;
            const celT = f.id === 'r1' ? caja('T_r1', 'Periodo en segundos') : `<span class="auto">${CU.ok['t_' + f.id] ? n3(CU.val['t_' + f.id] / 10) : ''}</span>`;
            html += `<tr${act ? ' class="act"' : ''}><th scope="row">${T(nom[f.bola])}</th><td>${m ? Math.round(m.p.amp) + '°' : f.grande ? '40°' : '< 10°'}</td><td>${celL}</td><td>${caja('t_' + f.id, 'Tiempo de diez oscilaciones en segundos')}</td><td>${celT}</td></tr>`;
        });
        html += '</tbody></table>';
        if (bach && paso <= 6) html += `<p class="nota-tabla">${T('Regla: ± 1 mm. Cronómetro: ± 0,01 s, pero tu dedo falla entre 0,05 y 0,2 s.')}</p>`;
        if (paso <= 6 && !(paso === 6 && !CU.ok.L_r5 && !CU.tec)) html += tecHtml();
        if (paso === 3 || (paso === 4 && !CU.ok.t_r2)) { if (CU.ok.T_r1) html += `<div class="huella">${htmlDispersion()}</div>`; }
    }
    // preguntas de conclusión
    const pregunta = (cual, titulo, ops) => {
        const r = CU.resp[cual];
        let h = `<div class="bloque"><h3>${titulo}</h3><div class="opciones" role="group" aria-label="${esc(titulo)}">` + ops.map((o, k) =>
            `<button type="button" class="opcion${r === k ? (o.ok ? ' acierto' : ' fallo') : ''}" data-resp="${cual}:${k}" ${CU.respOk[cual] ? 'disabled' : ''}>${o.txt}</button>`).join('') + '</div>';
        if (r !== null) h += `<p class="tecnico${ops[r].ok ? '' : ' revisa'}" id="tec-${cual}">${esc(ops[r].exp)}</p>`;
        return h + '</div>';
    };
    if (paso >= 4 && CU.ok.t_r2 && CU.ok.t_r3 && (paso === 4 || !CU.ok.t_r4)) html += pregunta('masa', T('Mira tu tabla: ¿depende el periodo de la masa de la esfera?'), opcionesMasa());
    if (paso >= 5 && CU.ok.t_r4 && (paso === 5 || !CU.ok.L_r5)) html += pregunta('amp', T('¿Y depende de la amplitud?'), opcionesAmp());

    // 7 · gráfica
    if (paso >= 7) {
        html += `<div class="mini"><div class="mini-cab"><span>${T('<i>T</i>² (s²) frente a <i>L</i> (m)')}</span><button type="button" class="bot${CU.rectaOk ? '' : ' bot-lleno'}" id="btn-grafica">⤢ ${T(CU.rectaOk ? 'Ampliar' : 'Abrir la gráfica')}</button></div><svg id="mini-svg" viewBox="0 0 360 118" role="img"></svg></div>`;
        if (paso === 7) html += tecHtml();
    }
    // 8 · g
    if (paso >= 8) {
        html += `<table class="t3 cal calc"><tbody><tr${abierto('g', paso) ? ' class="act"' : ''}><th scope="row">${T('Gravedad')}, <i>g</i><small>4π² / ${n3(CU.val.k)}</small></th><td>${caja('g', 'Aceleración de la gravedad: valor')}${cajaUni('g', 'Aceleración de la gravedad')}</td></tr></tbody></table>`;
        if (paso === 8) html += tecHtml();
    }
    if (CU.terminado) {
        const g = CU.val.g, d = dudaG(), dif = (g - G) / G * 100;
        html += `<div class="res"><b>g = ${n2(g)} m/s²</b> ± ${i18n.num(Math.max(d * 100, .5), d < .0095 ? 1 : 0)} %<br>${T('En este laboratorio')}: <b class="mat">${n2(G)} m/s²</b> · ${T('diferencia')}: <b class="mat">${dif >= 0 ? '+' : '−'}${n1(Math.abs(dif))} %</b></div>
            <div class="fia"><b>${T('¿Cuánto te fías?')}</b> ${informe().map(esc).join(' ')}</div>`;
        // 9 · reto
        html += `<table class="t3 cal calc reto"><tbody><tr${abierto('t_L', paso) ? ' class="act"' : ''}><th scope="row">${T('Péndulo largo {n}', { n: E.largo.id })}: <i>t</i><sub>10</sub> (s)</th><td>${caja('t_L', 'Tiempo de diez oscilaciones del péndulo largo en segundos')}</td></tr>` +
            `<tr${abierto('LL', paso) ? ' class="act"' : ''}><th scope="row">${T('Su longitud')}<small>${CU.ok.t_L ? `${n2(g)} · ${n3(CU.val.t_L / 10)}² / 4π²` : 'g · T² / 4π²'}</small></th><td>${caja('LL', 'Longitud del péndulo largo: valor')}${cajaUni('LL', 'Longitud del péndulo largo')}</td></tr></tbody></table>`;
        if (paso >= 9) html += tecHtml();
        if (CU.ok.LL) html += `<div class="otro"><p class="nota">${T('Práctica terminada. Repítela (↺) para afinar tu dedo o prueba con otro péndulo largo.')}</p></div>`;
    }
    cuerpo.innerHTML = html;
    pie.innerHTML = `<span class="nota">${T('Cronómetro: barra espaciadora')}</span><button type="button" class="bot" id="btn-csv">⤓ ${T('Exportar CSV')}</button>`;

    cuerpo.querySelectorAll('input.caja').forEach(inp => {
        const uni = inp.id.startsWith('uni-'), id = inp.id.slice(uni ? 4 : 5), conUni = !!document.getElementById('uni-' + id);
        inp.addEventListener('input', () => { if (uni) CU.uni[id] = inp.value; else CU.txt[id] = inp.value; });
        const probar = () => {
            if (pintando) return;
            if (!(CU.txt[id] || '').trim()) { if (uni) document.getElementById('dato-' + id).focus(); return; }
            if (conUni && !uni && !(CU.uni[id] || '').trim()) { const u = document.getElementById('uni-' + id); if (document.activeElement === inp) u.focus(); return; }
            comprobar(id);
        };
        inp.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); probar(); } });
        if (uni || !conUni) inp.addEventListener('change', probar);
    });
    cuerpo.querySelectorAll('[data-resp]').forEach(b => b.addEventListener('click', () => { const q = b.dataset.resp.split(':'); elegirRespuesta(q[0], +q[1]); }));
    const ms = document.getElementById('mini-svg');
    if (ms) { dibujarMini(ms); document.getElementById('btn-grafica').addEventListener('click', abrirGrafica); }
    document.getElementById('btn-csv').addEventListener('click', exportarCSV);

    // se ve lo último que hay que mirar, y el foco sigue en el cuaderno
    const ultimo = cuerpo.querySelector('.otro') || cuerpo.querySelector('#tec-amp') || cuerpo.querySelector('#tec-masa') || cuerpo.querySelector('.huella') || cuerpo.querySelector('#tecnico') || cuerpo.querySelector('.caja.activa');
    if (ultimo && ultimo.scrollIntoView && cuerpo.scrollHeight > cuerpo.clientHeight) ultimo.scrollIntoView({ block: 'nearest' });
    if (idFoco || mantenerFoco) {
        let destino = idFoco && document.getElementById(idFoco);
        if (!destino || destino.readOnly || destino.disabled) destino = cuerpo.querySelector('.caja.activa');
        if (destino && activo !== document.body) destino.focus({ preventScroll: true });
    }
}

// ── CSV para corregir ──────────────────────────────────────
function exportarCSV() {
    const sep = i18n.lang === 'en' ? ',' : ';', T = s => i18n.t(s);
    const filas = [[T('Péndulo largo'), E.largo.id, T('Curso'), E.curso === 'bach' ? T('Bachillerato') : 'ESO'], []];
    filas.push([T('Una oscilación') + ' (s)'].concat(['u1', 'u2', 'u3'].map(k => CU.ok[k] ? n2(CU.val[k]) : '')));
    filas.push([]); filas.push([T('Esfera'), 'θ0 (°)', 'L (cm)', 't10 (s)', 'T (s)', 'T² (s²)']);
    FILAS.forEach(f => { const m = CU.fila[f.id]; if (!m || !CU.ok['t_' + f.id]) return; const t = CU.val['t_' + f.id] / 10; filas.push([T(f.bola), Math.round(m.p.amp), n1(lFila(f.id) / 10), n2(CU.val['t_' + f.id]), n3(t), n3(t * t)]); });
    filas.push([]);
    if (CU.rectaOk) filas.push([T('Pendiente') + ' (s²/m)', n3(CU.val.k)]);
    if (CU.ok.g) filas.push(['g (m/s²)', String(CU.txt.g)]);
    if (CU.ok.t_L) filas.push([T('Péndulo largo') + ': t10 (s)', n2(CU.val.t_L)]);
    if (CU.ok.LL) filas.push([T('Péndulo largo') + ': L', String(CU.txt.LL), String(CU.uni.LL)]);
    const texto = '﻿' + filas.map(f => f.map(c => `"${String(c).replace(/"/g, '""')}"`).join(sep)).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([texto], { type: 'text/csv;charset=utf-8' }));
    a.download = `pendulo-${E.largo.id}-${E.curso}.csv`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

function prepararCuaderno() {
    document.getElementById('guion-cab').addEventListener('click', () => { CU.guionAbierto = !CU.guionAbierto; renderGuion(); });
    prepararGrafica();
}
