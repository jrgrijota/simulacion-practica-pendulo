# Péndulo simple: medir g — Simulación Interactiva

Práctica de laboratorio simulada para **Física y Química de 4.º de ESO y 1.º de Bachillerato, y Física de 2.º de
Bachillerato**: el alumno monta un péndulo simple, mide su longitud con una regla, **cronometra él mismo** diez
oscilaciones y obtiene la aceleración de la gravedad con la pendiente de la recta *T*² frente a *L*.

Forma parte de la gama **Prácticas de laboratorio** de [simulaciencia.es](https://simulaciencia.es). Está en español,
inglés (`?lang=en`), catalán (`?lang=ca`), euskera (`?lang=eu`) y gallego (`?lang=gl`): los textos están en
`js/i18n-{en,ca,eu,gl}.js`, con el texto español como clave (ver `js/i18n.js`).

## Qué ideas erróneas trabaja

- **«El periodo depende de la masa»:** tres esferas del mismo tamaño (acero 110 g, aluminio 38 g, madera 10 g).
- **«El periodo depende (o no depende nunca) de la amplitud»:** se compara soltar desde menos de 10° y desde 40°
  (el periodo crece un 3 %).
- **«Basta con medir una oscilación»:** primero se mide una sola tres veces y se ve cuánto bailan los tiempos; luego
  diez seguidas.
- **«La longitud es la del hilo»:** la regla tiene el cero en el punto de giro y hay que llegar al centro de la esfera.
- **Contar mal:** decir «uno» al poner en marcha el cronómetro (9 oscilaciones) o contar idas (5 oscilaciones).
- **«Doble longitud, doble periodo»:** la gráfica *T*–*L* no es una recta; la de *T*²–*L*, sí.

## Niveles

- **Guiada:** nueve pasos y un cuaderno en pantalla. Un técnico revisa cada valor y enseña la **tira del cronómetro**:
  las oscilaciones que hubo de verdad entre las dos pulsaciones y cuánto se adelantó o se retrasó el dedo. Péndulos
  largos A, B y C para el reto final.
- **Libre (con guion en papel):** la práctica no comprueba nada. 30 péndulos largos numerados, uno por alumno; su
  longitud (la clave) está en `js/pendulos.js`.
- **ESO / Bachillerato:** en la ESO la recta se traza a ojo por el origen; en Bachillerato, por mínimos cuadrados con
  su incertidumbre. En los dos se puede ver qué pasaría midiendo solo el hilo (misma pendiente, la recta no pasa por
  el origen).

## Cómo se maneja

Todo con gestos sobre el material (o con el teclado, con el foco en cada objeto):

- La **esfera** se aparta y se suelta; si se toca mientras oscila, se para. Mientras se sujeta, la vista ampliada
  enseña el transportador.
- La **cuenta roja** del cabo del hilo sube y baja para alargar o acortar el péndulo (18 a 52,5 cm).
- Las **esferas del taco** se llevan al hilo (o se tocan) para cambiarlas.
- El **ojo** se arrastra para leer la regla en la vista ampliada ×3 (hay paralaje: la regla está detrás).
- El **cronómetro** se pulsa, o barra espaciadora. El tiempo corre a su ritmo real.
- El **péndulo largo** se saca de su pinza de pared tocándolo; su gancho queda fuera de la vista.

## Física

- *g* = 9,80 m/s². Péndulo no armónico integrado paso a paso (0,5 ms), con amortiguamiento distinto para cada esfera.
- La esfera no es un punto: se usa la longitud equivalente *L*·(1 + 2*r*²/5*L*²).
- No hay ruido oculto: el error de cada medida es el del dedo y la cuenta de quien la hace.

## Parámetros del enlace

`?nivel=guiada|libre`, `?curso=eso|bach`, `?largo=A…C|1…30`, `?fijo=1`, `?tema=claro|oscuro|contraste`.

## Estructura

`index.html`, `css/laboratorio.css`, `js/kit-pendulo.js` (material nuevo, a 1 px/mm), `js/lab/` (nuez, lupa y cartel
de la biblioteca de materiales), `js/banco.js` (dibujo), `js/practica.js` (estado, física y gestos),
`js/cuaderno.js` (guion, técnico, gráfica y CSV), `js/pendulos.js` (datos y clave).

## Licencia

Código: MIT (`LICENSE`). Contenido: CC BY-SA 4.0 (`LICENSE-CONTENT.md`). Juan Ramón Grijota · simulaciencia.es
