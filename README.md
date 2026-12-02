# @daybook/design

Fuente única del diseño de la familia Daybook: **Parte Diario**, **Daybook Travel** y **Daybook Ticket**.
Un cambio aquí llega a las tres apps subiendo la versión en cada una; nadie vuelve a copiar colores a mano.

## Qué trae (v0.8)

- `src/tokens.json` — los colores (tema claro y oscuro) y la escala (fuentes, tamaños, radios, espacios), con un solo nombre por concepto.
- `dist/tokens.css` — todo eso como variables `--db-*`, generado. **No se edita a mano.**
- `src/estados.css` — lo único que no es un token: el **esqueleto de carga** (`.db-skeleton`, `.db-skeleton-row`, `.db-skeleton-card`) y el **vacío común** (`.db-empty` con `__icon`, `__title`, `__text`, `__action`). Escrito a mano, usa solo variables del paquete; las apps lo importan en vez de copiarlo. Ver el comentario de cabecera del archivo para el marcado.
- `dist/marca.css` — el **sello de la familia**: `.db-lockup` (símbolo 48 px + DAYBOOK + producto en dorado, todo a la misma medida en las tres apps), `.db-lockup-descriptor`, `.db-mark` / `.db-mark--large` y `.db-brand-block` (bloque de marca del riel). Generado desde `src/marca.css` con el símbolo de `src/marca/` dentro; el marcado está en su cabecera.
- `src/riel.css` — la **lista del riel**, debajo del bloque de marca: `.db-rail-nav`, `.db-rail-section` (título de grupo), `.db-rail-link` (fila de 44 px, marcada con `aria-current`), `.db-rail-count` (número; `--alert` en dorado cuando pide atención) y `.db-rail-divider`. Cada app conserva sus secciones y su pie; lo común es cómo se ven. Escrito a mano, solo con variables del paquete. Desde 0.11, `.db-rail-marker`: la raya dorada que se desliza hasta la fila marcada.
- `src/movimiento.css` — el **movimiento común dentro de las vistas** (desde 0.11): `.db-row-in` (filas que llegan en cascada), `.db-seg` / `.db-seg-thumb` (el fondo que se desliza en un segmentado o unas pestañas) y `.db-cifra` (un número que cambia). Ver «Movimiento adentro» más abajo.
- `dist/correo/invitacion.mjs` — el **correo de invitación de la familia** (desde 0.12): `buildInvitationEmail()` arma el HTML y el texto del correo «Activa tu cuenta» de Ticket o Parte Diario. Generado desde `src/correo/invitacion.mjs` con el símbolo en PNG dentro; tipos en `src/correo/invitacion.d.ts`. Ver «Correo de invitación» más abajo.

| Grupo | Variables |
|---|---|
| Fondos | `--db-bg`, `--db-surface`, `--db-surface-raised`, `--db-surface-subtle`, `--db-surface-muted`, `--db-surface-hover` |
| Texto | `--db-text`, `--db-text-soft`, `--db-text-muted` |
| Bordes | `--db-border` (estructura), `--db-border-subtle`, `--db-border-strong` (campos, 3:1) |
| Acción | `--db-action`, `--db-action-hover`, `--db-action-text` (botón principal) |
| Marca | `--db-focus`, `--db-brand`, `--db-brand-soft` (el dorado: foco, logo, etiquetas) |
| Estados | `--db-success`, `--db-warning`, `--db-danger`, `--db-info` y su `-soft` |
| Aviso | `--db-toast-bg`, `--db-toast-text`, `--db-toast-border`, `--db-toast-success`, `--db-toast-danger`, `--db-toast-danger-bg`, `--db-toast-danger-border` (tarjeta oscura en los dos temas) |
| Peligro | `--db-danger-action`, `--db-danger-action-hover`, `--db-danger-action-text` (botón rojo de los diálogos) |
| Esqueleto | `--db-skeleton`, `--db-skeleton-shine` |
| Riel | `--db-rail-bg`, `--db-rail-text`, `--db-rail-text-muted`, `--db-rail-border`, `--db-rail-hover`, `--db-rail-active`, `--db-rail-focus`, `--db-rail-indicator` (barra del activo) |

Escala (igual en los dos temas):

| Grupo | Variables |
|---|---|
| Fuentes | `--db-font-sans` (Geist), `--db-font-mono` (Geist Mono) |
| Texto | `--db-text-overline` 11 (mayúsculas), `-caption` 12, `-meta` 13, `-body` 14, `-emphasis` 16, `-heading` 18, `-title` 22, `-display` 28 |
| Peso / interlineado | `--db-weight-regular/medium/semibold/bold`, `--db-leading-tight/ui/body` |
| Radios | `--db-radius-small` 4, `-control` 8, `-card` 12, `-overlay` 12, `-pill` |
| Espacios | `--db-space-1` 4 … `--db-space-8` 64 |
| Movimiento | `--db-duration-fast` 120, `--db-duration-enter` 220, `--db-duration-move` 220 (ir de un lugar a otro), `--db-duration-exit` 200, `--db-ease-out` |
| Botón | `--db-button-height` 44, `-padding-x` 16, `-font-size` 14, `-weight` semibold, `-radius` 8 |
| Campo | `--db-field-height` 44, `-padding-x` 12, `-font-size` 14, `-radius` 8 (borde: `--db-border-strong`) |
| Pastilla | `--db-badge-height` 24, `-padding-x` 8, `-font-size` 12, `-weight` semibold, `-radius` píldora, `-dot` 6 |
| Layout | `--db-rail-width` 232 (`-compact` 214 en tableta, hasta 1024 px), `--db-rail-item-height` 44, `--db-rail-indicator-width` 3, `--db-topbar-height` 64, `--db-content-max` 1360, `--db-content-gutter` 32 |
| Aviso | `--db-toast-offset` 24, `-max-width` 420, `-min-height` 48, `-padding-y` 12, `-padding-x` 16, `-radius` 8, `-font-size` 14, `-icon` 20, `-shadow`, `-duration` 4000ms, `-duration-undo` 10000ms |
| Esqueleto / vacío | `--db-skeleton-radius` 4, `--db-skeleton-duration` 1400ms; `--db-empty-icon` 44, `--db-empty-padding-y` 40, `--db-empty-text-max` 420 |
| Encabezado de tabla | `--db-table-head-font-size` 12, `-weight` semibold, `-tracking` .08em, `-transform` uppercase (sin fondo) |

### Decisiones que fija

- **Oscuro negro tipo Vercel**: fondo, riel y cabecera `#000`, tarjetas `#0a0a0a`, bordes `#303030`.
- **Riel grafito `#11120f` en el tema claro**, negro en el oscuro.
- **Botón principal blanco en oscuro**; el dorado queda para foco, marca y etiquetas.
- **Seguir al sistema**: sin elección explícita, el CSS toma el tema del sistema operativo.
- **Riel de 232 px con barra dorada en el activo, cabecera fija de 64 px, contenido de 1360 px; tema Sistema/Claro/Oscuro en el pie del riel.**
- **Avisos abajo al centro del contenido**, se van solos a los 4 s (10 s si ofrecen «Deshacer»); un **error del servidor no se va solo**; el error de un formulario va junto al campo, dentro del diálogo.
- **Acciones delicadas**: si se puede revertir, se hace y el aviso ofrece «Deshacer»; si no, diálogo propio con botón rojo que nombra la acción. Nunca `window.confirm`.
- **Carga con esqueletos** con la forma del contenido («…» solo en botones) y **un solo vacío**: ícono, título, una frase y una acción.
- **Un solo logo**: mismo símbolo, misma medida y el nombre del producto legible; el cliente va aparte, como descriptor.
- **Geist** como fuente de las tres apps y **14 px** como tamaño del texto de trabajo.

### Cómo elige el tema

| Atributo en `<html>` | Resultado |
|---|---|
| `data-theme="dark"` o `data-color-scheme="dark"` | oscuro |
| `data-theme="light"` o `data-color-scheme="light"` | claro |
| ninguno (o `system`) | lo que diga el sistema |

Se aceptan los dos atributos porque Ticket todavía usa `data-color-scheme`.

## Instalar en una app

```bash
npm install github:Domarchi/daybook-design#v0.1.0
```

Y en `app/layout.tsx`, **antes** de los CSS propios:

```ts
import "@daybook/design/tokens.css";
import "@daybook/design/estados.css"; // esqueleto y vacío (desde 0.7)
import "@daybook/design/marca.css";   // el logo de la familia (desde 0.8)
import "@daybook/design/riel.css";    // la lista del riel (desde 0.9)
import "@daybook/design/movimiento.css"; // movimiento dentro de las vistas (desde 0.11)
```

Para Geist, cargar las fuentes con `next/font` y poner sus variables en `<html>` (no en
`<body>`: `:root` tiene que verlas):

```tsx
import { Geist, Geist_Mono } from "next/font/google";
const sans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
// <html className={`${sans.variable} ${mono.variable}`}> … y body { font-family: var(--db-font-sans) }
```

Luego cada app apunta sus variables propias a las del paquete, por ejemplo
`--canvas: var(--db-bg);`. Las apps conservan sus nombres internos; lo que cambia es de
dónde sale el valor.

## Movimiento adentro (desde 0.11)

Adentro se trabaja todo el turno: el movimiento es corto y solo confirma algo o
muestra qué cambió. Nunca al escribir, al filtrar ni en acciones que se repiten.
Con movimiento reducido nada se desplaza.

| Pieza | Archivo | Qué hace | Qué pone la app |
|---|---|---|---|
| `.db-rail-marker` | `riel.css` | La raya dorada y el fondo de la fila marcada se mueven a la fila nueva en 220 ms | `--db-rail-marker-y`, `--db-rail-marker-h`, `data-ready` |
| `.db-row-in` | `movimiento.css` | Las filas de la primera carga entran en cascada: 180 ms, 30 ms entre filas, hasta la octava | `--db-i` (número de fila) |
| `.db-seg` + `.db-seg-thumb` | `movimiento.css` | El fondo de la opción elegida se desliza a la nueva en 220 ms; `--line` es una barra de 2 px para pestañas con subrayado | `--db-seg-x`, `--db-seg-w`, `data-ready`, el color (`--db-seg-thumb-bg` o su clase) y, si el control tiene relleno, `--db-seg-inset` |
| `.db-cifra` + `.db-cifra-sube` / `-baja` | `movimiento.css` | La cifra nueva entra desde abajo si sube y desde arriba si baja, en 200 ms | Vuelve a montar el número (`key` = valor) con la clase según el sentido; al cargar, sin clase |

El marcado de cada pieza está en la cabecera de su archivo. La raya del riel y el
fondo del segmentado se miden igual: la app pone las variables, fuerza el cálculo y
recién entonces pone `data-ready`; si todo llega junto, la pieza entra deslizándose
desde la esquina en la primera pintura. Hasta que la raya tiene `data-ready`, la fila
marcada se pinta sola, como en 0.10, así que no hay un cuadro sin marca.

Ejemplo en React para el riel:

```tsx
import { useLayoutEffect, useRef } from "react";

// Mide la fila marcada y lleva la raya hasta ella. `activo` cambia con la vista.
export function useRailMarker(activo: string) {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const pieza = ref.current;
    const riel = pieza?.parentElement;
    if (!pieza || !riel) return;

    const medir = () => {
      const fila = riel.querySelector<HTMLElement>('.db-rail-link[aria-current="page"], .db-rail-link.is-active');
      if (!fila) {
        pieza.removeAttribute("data-ready");
        return;
      }
      pieza.style.setProperty("--db-rail-marker-y", `${fila.offsetTop}px`);
      pieza.style.setProperty("--db-rail-marker-h", `${fila.offsetHeight}px`);
      if (!pieza.hasAttribute("data-ready")) {
        void pieza.offsetHeight; // la pieza toma su lugar antes de poder moverse
        pieza.setAttribute("data-ready", "");
      }
    };

    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(riel.querySelector(".db-rail-nav") ?? riel);
    return () => observador.disconnect();
  }, [activo]);

  return ref;
}

// En el riel:
//   const raya = useRailMarker(pathname);
//   <div className="db-rail-scroll">
//     <span ref={raya} className="db-rail-marker" aria-hidden="true" />
//     <nav className="db-rail-nav" aria-label="Navegación principal">…</nav>
//   </div>
```

La pieza va en el JSX sin `style` ni `data-ready`: los pone el efecto, y si React
también los manejara los pisaría en el render siguiente. `offsetTop` se mide respecto
de `.db-rail-scroll` mientras nada entre la lista y el riel tenga `position`.

## Correo de invitación (desde 0.12)

Un solo molde para el correo que activa una cuenta, igual en Ticket y Parte Diario: cabecera grafito con el sello (símbolo + DAYBOOK + producto en dorado) y la franja dorada, botón «Activar mi cuenta», recuadro con usuario, vencimiento y dirección de entrada, tres pasos, aviso de seguridad, el enlace a mano y una versión en texto plano con lo mismo. Está hecho para Gmail y Outlook: tablas, estilos en línea, botón VML para Outlook, adaptable bajo 480 px y sin imágenes remotas.

```ts
import {
  buildInvitationEmail,
  DAYBOOK_MARK_CID,
  DAYBOOK_MARK_PNG_BASE64,
} from "@daybook/design/correo/invitacion";

const correo = buildInvitationEmail({
  product: "parte-diario", // o "ticket"
  name: "Ana Pérez",       // solo se usa «Ana»; sin nombre dice «Hola:»
  email: "ana.perez@gmail.com",
  url: enlaceDeActivacion, // http(s), sin credenciales
  expiresAt: venceIso,
  siteUrl: "https://…",
  organization: null,      // «Obra Norte te dio acceso…»; sin él, «Te dimos acceso…»
  replyable: true,         // false si las respuestas no llegan a una persona
});
// correo.subject, correo.preheader, correo.html, correo.text
```

El símbolo va en línea: adjunta `DAYBOOK_MARK_PNG_BASE64` (image/png) con Content-ID `DAYBOOK_MARK_CID`. Por ejemplo, en Resend `{ filename: "daybook.png", content: DAYBOOK_MARK_PNG_BASE64, content_type: "image/png", content_id: DAYBOOK_MARK_CID }`; en Apps Script, `inlineImages: { [DAYBOOK_MARK_CID]: blob }`.

El módulo es puro (sin Node ni dependencias) y corre en el servidor. Los textos de cada producto están en `INVITATION_PRODUCTS`; un producto nuevo se agrega ahí con sus tres pasos. `src/marca/daybook-mark-correo.png` es `daybook-mark-on-dark.svg` dibujado sobre grafito a 96×96: los correos no muestran SVG.

## Cambiar un color

1. Editar `src/tokens.json`.
2. `npm run build` y `npm test` (contraste WCAG AA de cada par texto/fondo en los dos temas).
3. Subir la versión en `package.json`, anotar en `CHANGELOG.md`, commit y etiqueta `vX.Y.Z`.
4. En cada app: `npm install github:Domarchi/daybook-design#vX.Y.Z` y revisar en el navegador.
