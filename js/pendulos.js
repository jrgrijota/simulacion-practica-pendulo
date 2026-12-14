'use strict';
// ============================================================
//  Péndulo simple · datos del laboratorio
//  G es la aceleración de la gravedad de este laboratorio.
//  Los péndulos largos cuelgan de un gancho que no se ve desde
//  el banco: su longitud (en mm, del gancho al centro de masas
//  de la plomada) es la clave del reto final.
//  A, B y C son los de práctica (nivel guiado); los numerados,
//  los del nivel libre: uno por alumno.
// ============================================================

const G = 9.80;   // m/s²

// Esferas de Ø 30 mm con armella. tau: segundos que tarda la amplitud en caer a 1/e (roce con el aire y en la pinza)
const BOLAS = [
    { id: 'acero', nombre: 'acero', masa: 110, tau: 300 },
    { id: 'aluminio', nombre: 'aluminio', masa: 38, tau: 150 },
    { id: 'madera', nombre: 'madera', masa: 10, tau: 70 },
];

const LARGOS_GUIADA = [
    { id: 'A', L: 1420, guiada: true },
    { id: 'B', L: 1150, guiada: true },
    { id: 'C', L: 1780, guiada: true },
];

// 30 longitudes de 1,00 a 1,87 m, de 3 en 3 cm, repartidas sin orden entre los números
const LARGOS_LIBRE = [14, 3, 27, 9, 21, 0, 17, 25, 6, 12, 29, 4, 19, 10, 23, 1, 16, 28, 7, 13, 22, 2, 26, 11, 18, 5, 24, 8, 20, 15]
    .map((k, i) => ({ id: i + 1, L: 1000 + 30 * k }));
