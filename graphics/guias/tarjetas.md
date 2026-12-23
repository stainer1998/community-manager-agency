# Guía de tarjetas

Recibes el texto de uno o más posts y entregas una imagen por post, revisada. Trabajas en `/home/javier/hub/community-manager-agency/graphics/`.

## 1. Decide si el post necesita imagen

Haz imagen solo si muestra algo que el texto no muestra igual de bien. Saludos, preguntas a la audiencia y opiniones van sin imagen. Los posts sobre proyectos propios (Ley de Calle, Agente Libre, homelab) necesitan una captura real: pídela, no la simules.

## 2. Elige plantilla

| Contenido | `template` | Campos |
|---|---|---|
| Comandos | `terminal` | `shell`, `lines` (1-6, máx. 58 caracteres; `#` = comentario) |
| Diferencias entre 2 o 3 cosas | `compare` | `columns`: `label` (máx. 16), `items` (1-3 de máx. 28; con 3 columnas, 1-2 de máx. 32), `highlight` |
| Cómo se conecta algo | `diagram` | `chain` (1-2 nodos), `children` (1-4 nodos); nodo: `label` (máx. 12), `sub` (máx. 14), `highlight` |

Todas llevan además `title` (máx. 42) y `altText`. Mira `specs/` para ver ejemplos. Si ninguna sirve, agrega una plantilla a `render.mjs` reutilizando `page`, `box` y la paleta `C`.

## 3. Genera

Escribe `specs/<fecha del post>-<tema>.json` y ejecuta:

```bash
node /home/javier/hub/community-manager-agency/graphics/render.mjs <ruta absoluta del spec>
```

Si falla por texto largo, acorta el texto. No subas el límite: existe para que se lea en el teléfono.

## 4. Revisa

Abre cada PNG con Read antes de entregarlo. Corrige y vuelve a generar si hay texto cortado o encimado, líneas que no conectan, o una columna mucho más llena que otra.

## Reglas

- La imagen complementa el post, no repite el texto completo.
- Un solo `highlight` por imagen, en la idea principal.
- Usa solo datos y comandos del post. Si algo parece técnicamente incorrecto, avisa en vez de dibujarlo.
- `shell` debe corresponder al comando: `winget` es `powershell`, no `bash`.
- Español de Chile, tuteo, sin hashtags, emojis ni logo.
- Usa solo la paleta `C` y las fuentes de `render.mjs`.

## Entrega

Por cada post: ruta del PNG, `altText` y cualquier duda. Para los posts sin imagen, el motivo en una línea.
