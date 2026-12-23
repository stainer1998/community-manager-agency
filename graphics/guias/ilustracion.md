# Guía de ilustración

No dibujas objetos: eliges piezas hechas y las colocas. El código calcula alturas, cámara y cables, y revisa la escena antes de generarla. Trabaja en `/home/javier/hub/community-manager-agency/graphics/`.

## 1. Idea y estilo

Resume en una frase lo que debe entenderse sin leer el post. Muestra la idea ocurriendo, no un icono del tema. Si el pedido no indica estilo, elige:

| `style` | Cuándo | Ejemplo: léelo y cópialo |
|---|---|---|
| `plano` (2D) | Explicar o comparar, con textos cortos; lo que se entiende mejor con etiquetas | `scenes/ejemplo-plano.mjs` |
| `iso` (3D) | Equipos o lugares en una maqueta | ver el encuadre en la sección 3 |

Lee solo el ejemplo del estilo elegido. Crea `scenes/<nombre>.mjs` con `altText`, `style` y `build`. No modifiques los ejemplos ni `stage.mjs`, `flat.mjs` o `render-scene.mjs`.

## 2. Estilo `plano`

Lienzo de 1200 × 675, márgenes de 56. Un solo protagonista con acento. Llena el lienzo: contenido entre y 160 y 610, e iconos protagonistas de 100 a 160 px (nunca menos de 56).

- `title(texto)`: hasta 36 caracteres. `label(texto, x, y, { on, anchor })`: etiqueta en mayúsculas.
- `text(texto, x, y, { size, color, mono, anchor })`
- `icon(id, x, y, { size, color })`: x, y del centro. `id` de Tabler, por ejemplo `router`, `device-laptop`, `device-mobile`, `server`, `database`, `world`, `lock`, `battery-charging`.
- `device(id, x, y, { label, on })`: icono con nombre; `on: false` lo apaga y lo tacha.
- `badge(id, x, y, { r })`: protagonista en un círculo.
- `card(x, y, w, h, { icon, title, sub, on })`: x, y de la esquina.
- `zone(x, y, w, h, { label })`: grupo con borde punteado.
- `arrow(x1, y1, x2, y2, { dashed, color, bend })`
- `house(x, y, w, h, { cols, rows, waves: { x, y, r } })`: plano con puertas y señal. Devuelve `room(col, fila)` con el centro.

## 3. Estilo `iso` (3D)

Una sola estética: colores planos, sin perspectiva. Lo que cambia es el encuadre, con `export const camera = { view }`. Elige el que mejor cuente la idea y no uses siempre `iso`.

| `view` | Qué muestra | Cuándo | Ejemplo: léelo y cópialo |
|---|---|---|---|
| `iso` (por defecto) | Esquina derecha, desde arriba | Varios lugares en una maqueta | `scenes/ejemplo-iso.mjs` |
| `iso-izq` | Lo mismo desde la izquierda; el muro lateral va a la derecha | Cuando la historia va de derecha a izquierda | `scenes/ejemplo-iso.mjs` |
| `tres-cuartos` | Casi de frente, algo elevado | Pantallas y frentes de equipos | `scenes/ejemplo-detalle.mjs` |
| `frontal` | De frente | Antes y después, lado a lado; sin muros al frente | `scenes/ejemplo-detalle.mjs` |
| `picado` | Desde muy arriba | Escritorio o mesa con varias cosas | `scenes/ejemplo-ondas.mjs` |
| `cenital` | Planta, desde el techo | Cobertura, distribución, recorridos | `scenes/ejemplo-cenital.mjs` |

**Plano detalle:** dentro de `build`, `focus(piezaA, piezaB)` acerca la cámara a esas piezas; el resto es contexto y puede quedar cortado. Ejemplo: `scenes/ejemplo-detalle.mjs`.

Medidas en metros. `x` a la derecha, `z` hacia la cámara; el frente de las piezas mira a `z`.

**Primero lo que sostiene, después las piezas.**

- Muros, pisos, mesas y repisas: `box([ancho, alto, fondo], [x, y, z], mat(color), { see })`, con `y` de su base. `see: true` exige que se vea, útil para un piso que cuenta algo.
- Piezas: `pieza([x, z], { ry, scale, ... })`. Se apoyan solas; no calcules la altura. Si hay dos superficies una sobre otra, usa `[x, y, z]` con `y` aproximada.
- `cable(piezaA, piezaB)`: une dos piezas ya colocadas.
- `waves([x, z], { r, area: [xMin, xMax, zMin, zMax] })`: anillos de señal en el piso. Úsalo siempre que el tema sea Wi-Fi o cobertura, con `area` igual al piso.

| Pieza | Ancho × alto × fondo | Opciones |
|---|---|---|
| `laptop` | 0.36 × 0.24 × 0.32 | `screen`: color; sin él, apagado |
| `monitor` | 0.62 × 0.47 × 0.17 | `screen` |
| `phone` | 0.08 × 0.17 × 0.07 | `screen` |
| `disk` | 0.09 × 0.21 × 0.16 | `on` |
| `router` | 0.30 × 0.20 × 0.18 | `on` |
| `server` | 0.25 × 0.28 × 0.27 | `on`: de 0 a 4 luces |

El tamaño se multiplica por `scale`; deja 5 cm o más entre piezas. La cámara encuadra sola: mientras más junto todo, más grande se ve. La luz ya viene puesta. Muros del fondo de hasta 0.5; los interiores y los de adelante, de 0.12 o menos.

Colores: `C.accent` para lo que funciona o importa, `C.accent2` como segundo color, neutros fríos para el resto. Lo dañado va apagado y gris. Sin rojo ni naranja, salvo madera. Sin texto ni logos en `iso`.

## 4. Generar y revisar

```bash
node /home/javier/hub/community-manager-agency/graphics/render-scene.mjs /home/javier/hub/community-manager-agency/graphics/scenes/<nombre>.mjs
```

Si responde `corrige la escena`, arregla todo lo que lista y repite: tarda 2 s y no cuenta como render. Cuando genere el PNG, ábrelo y corrige solo si:

- alguien que no leyó el post no entendería la idea (si el post compara bien y mal, muestra ambos);
- lo que se ve es técnicamente falso;
- la vista no va primero al acento.
