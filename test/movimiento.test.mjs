import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { generar } from "../scripts/build.mjs";

const raiz = join(import.meta.dirname, "..");
const tokens = JSON.parse(readFileSync(join(raiz, "src/tokens.json"), "utf8"));
const paquete = JSON.parse(readFileSync(join(raiz, "package.json"), "utf8"));
const leer = (ruta) => readFileSync(join(raiz, ruta), "utf8");
const sinComentarios = (css) => css.replace(/\/\*[\s\S]*?\*\//g, "");

// Recorre el CSS y devuelve cada bloque con declaraciones: su selector y las
// reglas @ que lo envuelven (contexto). Alcanza para los archivos del paquete,
// que no anidan reglas dentro de selectores.
function bloques(css) {
  const texto = sinComentarios(css);
  const pila = [];
  const salida = [];
  let inicio = 0;
  for (let i = 0; i < texto.length; i++) {
    if (texto[i] === "{") {
      pila.push(texto.slice(inicio, i).trim());
      inicio = i + 1;
    } else if (texto[i] === "}") {
      const selector = pila.pop();
      const cuerpo = texto.slice(inicio, i);
      inicio = i + 1;
      if (/\S/.test(cuerpo)) salida.push({ contexto: [...pila], selector, cuerpo });
    }
  }
  return salida;
}

const mueve = (cuerpo) =>
  [...cuerpo.matchAll(/(?:^|;)\s*(animation|animation-name|transition|transition-property)\s*:\s*([^;]+)/g)]
    .filter(([, , valor]) => !/^none\b/.test(valor.trim()))
    .map(([, propiedad]) => propiedad);

// Todo lo que anima o transiciona va dentro de no-preference o tiene su caso
// en el bloque de movimiento reducido (con el mismo selector).
function sinCasoReducido(css) {
  const todos = bloques(css).filter((b) => !b.contexto.some((c) => c.startsWith("@keyframes")));
  const reducido = (b) => b.contexto.some((c) => /prefers-reduced-motion:\s*reduce/.test(c));
  const sinPreferencia = (b) => b.contexto.some((c) => /prefers-reduced-motion:\s*no-preference/.test(c));
  const selectores = (b) => b.selector.split(",").map((s) => s.trim());
  const cubiertos = new Set(todos.filter((b) => reducido(b) && /(animation|transition)/.test(b.cuerpo)).flatMap(selectores));
  const faltan = [];
  for (const b of todos) {
    if (reducido(b) || sinPreferencia(b) || mueve(b.cuerpo).length === 0) continue;
    for (const s of selectores(b)) if (!cubiertos.has(s)) faltan.push(s);
  }
  return faltan;
}

test("token --db-duration-move: 220 ms, en tokens.json y en dist/tokens.css", () => {
  assert.equal(tokens.escala["duration-move"], "220ms");
  assert.match(generar(), /--db-duration-move: 220ms;/);
  assert.match(leer("dist/tokens.css"), /--db-duration-move: 220ms;/);
});

test("movimiento.css está exportado y viaja en el paquete", () => {
  assert.equal(paquete.exports["./movimiento.css"], "./src/movimiento.css");
  assert.ok(paquete.files.includes("src"));
  assert.ok(existsSync(join(raiz, "src/movimiento.css")));
});

test("movimiento.css: cada animación y transición respeta el movimiento reducido", () => {
  const css = leer("src/movimiento.css");
  assert.ok(bloques(css).some((b) => mueve(b.cuerpo).length > 0), "el detector no encontró movimiento");
  assert.deepEqual(sinCasoReducido(css), []);
});

test("riel.css: cada animación y transición respeta el movimiento reducido", () => {
  assert.deepEqual(sinCasoReducido(leer("src/riel.css")), []);
});

test("movimiento.css: sin colores hexadecimales sueltos y solo variables que existen", () => {
  const css = sinComentarios(leer("src/movimiento.css"));
  assert.doesNotMatch(css, /#[0-9a-f]{3,8}\b/i);
  const nombres = new Set([...Object.keys(tokens.escala), ...Object.keys(tokens.light)]);
  // Las pone la app: el número de fila, la medida de la opción elegida y el color del fondo.
  const deLaApp = new Set(["i", "seg-x", "seg-w", "seg-inset", "seg-thumb-bg"]);
  const usadas = [...css.matchAll(/var\(--db-([a-z0-9-]+)/g)].map((m) => m[1]);
  assert.deepEqual(usadas.filter((n) => !nombres.has(n) && !deLaApp.has(n)), []);
});

test("movimiento.css: las tres piezas con las medidas acordadas", () => {
  const css = sinComentarios(leer("src/movimiento.css"));
  // Filas: 180 ms, 4 px, 30 ms entre filas y tope en la octava.
  assert.match(css, /\.db-row-in \{\s*[^}]*animation: db-row-in 180ms var\(--db-ease-out\)/);
  assert.match(css, /animation-delay: calc\(min\(var\(--db-i, 0\), 7\) \* 30ms\);/);
  assert.match(css, /@keyframes db-row-in \{\s*from \{\s*opacity: 0;\s*transform: translateY\(4px\);/);
  // Segmentado: oculto hasta data-ready, la app pone posición y ancho.
  assert.match(css, /\.db-seg \{\s*position: relative;/);
  assert.match(css, /\.db-seg-thumb \{[^}]*width: var\(--db-seg-w, 0px\);[^}]*opacity: 0;[^}]*transform: translateX\(var\(--db-seg-x, 0px\)\);/);
  assert.match(css, /\.db-seg-thumb\[data-ready\] \{\s*transition:\s*transform var\(--db-duration-move\) var\(--db-ease-out\),\s*width var\(--db-duration-move\)/);
  assert.match(css, /\.db-seg-thumb--line \{[^}]*height: 2px;/);
  // Número: contenedor de una línea que corta; entra desde abajo o desde arriba en 200 ms.
  assert.match(css, /\.db-cifra \{[^}]*display: inline-flex;[^}]*height: 1lh;[^}]*overflow: hidden;/);
  assert.match(css, /@keyframes db-cifra-sube \{\s*from \{\s*opacity: 0;\s*transform: translateY\(60%\);/);
  assert.match(css, /@keyframes db-cifra-baja \{\s*from \{\s*opacity: 0;\s*transform: translateY\(-60%\);/);
  assert.match(css, /\.db-cifra-sube \{\s*animation: db-cifra-sube 200ms var\(--db-ease-out\);/);
});

test("riel.css 0.11: la raya que se desliza", () => {
  const css = sinComentarios(leer("src/riel.css"));
  assert.match(css, /\.db-rail-scroll \{\s*position: relative;/);
  const pieza = css.slice(css.indexOf(".db-rail-marker {"), css.indexOf("}", css.indexOf(".db-rail-marker {")));
  for (const linea of [
    "position: absolute;",
    "right: var(--db-rail-inset);",
    "left: var(--db-rail-inset);",
    "height: var(--db-rail-marker-h, var(--db-rail-item-height));",
    "border-radius: var(--db-radius-control);",
    "background: var(--db-rail-active);",
    "box-shadow: inset var(--db-rail-indicator-width) 0 0 var(--db-rail-indicator);",
    "opacity: 0;",
    "pointer-events: none;",
    "transform: translateY(var(--db-rail-marker-y, 0px));",
  ])
    assert.ok(pieza.includes(linea), `falta «${linea}» en .db-rail-marker`);
  // Mismo radio que la fila: si uno cambia, el otro también.
  assert.match(css, /\.db-rail-link \{[^}]*border-radius: var\(--db-radius-control\);/);
  assert.match(css, /\.db-rail-marker\[data-ready\] \{\s*opacity: 1;\s*transition:\s*transform var\(--db-duration-move\) var\(--db-ease-out\),\s*height var\(--db-duration-move\) var\(--db-ease-out\)/);
  // Con la pieza lista, la fila marcada deja de pintar fondo y raya, pero no cambia su texto.
  const regla = css.match(/\.db-rail-scroll:has\(> \.db-rail-marker\[data-ready\]\) \.db-rail-link\[aria-current="page"\],\s*\.db-rail-scroll:has\(> \.db-rail-marker\[data-ready\]\) \.db-rail-link\.is-active \{([^}]*)\}/);
  assert.ok(regla, "falta la regla que apaga el fondo de la fila marcada");
  assert.match(regla[1], /background: transparent;/);
  assert.match(regla[1], /box-shadow: none;/);
  assert.doesNotMatch(regla[1], /color|font-weight/);
  // Con movimiento reducido la raya salta: solo queda el fundido.
  const reducido = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));
  assert.match(reducido, /\.db-rail-marker\[data-ready\] \{\s*transition: opacity 120ms linear;/);
});
