# Agencia de comunicación digital

CLI en Python que funciona como una pequeña agencia de redes sociales. Analiza los perfiles conectados en Buffer, propone un plan de comunicación, redacta posts, diseña la imagen de cada uno y los programa en Buffer. Ninguna acción que cambie algo en Buffer se ejecuta sin tu aprobación.

## Diagrama de agentes

```mermaid
flowchart TD
    U([Tú]) -->|nicho y objetivos| CLI["main.py<br/>menú interactivo"]
    CLI --> ORQ

    subgraph ORQ["orchestrator.py · Orquestador (Sonnet)"]
        LOOP["_run_with_tools()<br/>bucle de herramientas"]
    end

    LOOP <-->|tools/call JSON-RPC| BC["buffer_client.py"]
    BC <--> BUF[("Buffer MCP<br/>mcp.buffer.com")]

    subgraph AG["agents.py · una llamada cada uno, sin herramientas"]
        PA["1. Analista de perfiles<br/>(Haiku)"]
        NA["2. Analista de nicho<br/>(Haiku)"]
        AA["3. Analista de métricas<br/>(Haiku)"]
        SA["4. Estratega<br/>(Sonnet)"]
        CA["5. Redactor<br/>(Sonnet)"]
    end

    LOOP -->|canales| PA
    PA --> NA
    LOOP -->|métricas 30 días| AA
    PA --> SA
    NA --> SA
    AA --> SA
    SA --> G1{"Aprobación<br/>del plan"}
    G1 -->|sí| CA
    CA -->|posts separados por ---| SPLIT["un trabajo por post"]

    subgraph DIS["designer.py → Claude Code · en paralelo"]
        D1["designer<br/>(Opus, esfuerzo bajo, 5 min)"]
        D1 -->|tarjeta| R1["render.mjs<br/>satori + resvg"]
        D1 -->|ilustración 2D / iso| R2["render-scene.mjs<br/>stage.mjs (iso) o flat.mjs (2D)<br/>en Chromium headless"]
        R1 --> PNG[/"graphics/out/&lt;nombre&gt;.png"/]
        R2 --> PNG
    end

    SPLIT --> D1
    SPLIT --> G2{"Aprobación<br/>de cada post"}
    G2 -->|sí| LOOP
    G2 -->|no| X["se cancela su diseñador"]
    LOOP -->|create_post + isAiGenerated| BUF
    PNG -->|se adjunta a mano| BUF
```

## Los agentes

| Agente | Dónde vive | Modelo | Qué hace |
|---|---|---|---|
| Orquestador | `agency/orchestrator.py` | `claude-sonnet-5-6` | Bucle de herramientas: elige qué herramienta de Buffer llamar, la ejecuta y repite hasta terminar. Pide aprobación antes de escribir. |
| Analista de perfiles | `agency/agents.py` | `claude-haiku-5-5` | Diagnóstico de los canales: audiencia, contenido, frecuencia, fortalezas y brechas. |
| Analista de nicho | `agency/agents.py` | `claude-haiku-5-5` | Público ideal, competidores tipo, contenido que funciona y oportunidades de diferenciación. |
| Analista de métricas | `agency/agents.py` | `claude-haiku-5-5` | Tendencias, posts con más interacción, mejores horarios y de 3 a 5 recomendaciones. |
| Estratega | `agency/agents.py` | `claude-sonnet-5-6` | Plan mensual: pilares, formatos, frecuencia, horarios y KPIs. |
| Redactor | `agency/agents.py` | `claude-sonnet-5-6` | Posts listos para publicar, con hashtags y horario sugerido. |
| Diseñador | `.claude/agents/designer.md` | Opus, esfuerzo bajo | Una imagen por post, sea tarjeta informativa o ilustración 2D o isométrica. Corre en segundo plano. |

Los modelos se configuran en [agency/models.py](agency/models.py).

Hay dos tipos de agente:

- **Los de `agents.py`** son funciones de Python. Cada uno hace una sola llamada a la API de Anthropic con su propio system prompt y no usa herramientas. Reciben los datos ya preparados como texto y devuelven texto.
- **El diseñador** es un subagente de Claude Code. [agency/designer.py](agency/designer.py) lanza un proceso `claude -p --agent designer` por post. El agente lee las guías, escribe la escena, la renderiza con `node`, revisa el PNG y entrega la ruta del archivo junto con el texto alternativo. Usa el login de Claude Code, no tu `ANTHROPIC_API_KEY`. Si Claude Code no está instalado, los posts se programan sin imagen.

## Flujos

**1. Análisis completo + plan + contenido**

1. Lee los canales de Buffer y genera el diagnóstico de perfiles.
2. Analiza el nicho que describes.
3. Lee las métricas de los últimos 30 días y las interpreta.
4. Arma el plan estratégico y espera tu **aprobación**.
5. Redacta 3 posts para la semana 1 y lanza un diseñador por post, en paralelo.
6. Te muestra cada post: si lo **apruebas** se programa en Buffer, y si no, se cancela su diseñador.
7. Espera las imágenes y te dice dónde está cada PNG.

**2. Sugerir mejoras**

Lee las métricas de los últimos 30 días y devuelve recomendaciones.

## Reglas que no se saltan

- **Aprobación humana:** `create_post`, `edit_post` y `delete_post` pasan por [agency/approval.py](agency/approval.py) y solo se ejecutan si respondes `y`.
- **Marca de IA:** todo post creado lleva `metadata.twitter.isAiGenerated: true`. Lo agrega `buffer_client.call_tool()`.
- **Imágenes:** el PNG queda en `graphics/out/` y lo adjuntas a mano en Buffer.

## Instalación

Requisitos: Python 3.11 o superior, [uv](https://docs.astral.sh/uv/), Node.js y, si quieres imágenes, [Claude Code](https://claude.com/claude-code) con sesión iniciada.

```bash
cp .env.example .env          # completa ANTHROPIC_API_KEY y BUFFER_ACCESS_TOKEN

cd graphics
npm install
npx playwright install chromium-headless-shell   # solo hace falta para las ilustraciones
cd ..
```

## Uso

```bash
uv run agency
# o
python -m agency.main
```

Si dejas vacío el Organization ID, el CLI intenta detectarlo desde Buffer.

## Usarlo directamente desde Claude

Puedes hacer el mismo flujo sin el CLI. Solo necesitas Claude con el conector de Buffer:

- **Claude Code**, abierto en esta carpeta: tiene el conector de Buffer y además el agente `designer` para las imágenes.
- **claude.ai**, con el conector de Buffer activado en Ajustes → Conectores. Ahí no hay diseñador, así que los posts salen sin imagen.

Copia este prompt y completa lo que está entre corchetes:

```text
Actúa como una agencia de comunicación digital que trabaja sobre mi cuenta de Buffer.

Nicho objetivo: [describe tu nicho]
Objetivos de comunicación: [qué quieres lograr]
Posts a preparar: [3]

Sigue estos pasos en orden y muéstrame el resultado de cada uno antes de pasar al siguiente:

1. Perfiles: con get_account y list_channels (y get_channel si hace falta), dime qué organización vas a usar y haz un diagnóstico de cada canal: audiencia estimada, contenido predominante, frecuencia, fortalezas y brechas.
2. Nicho: describe el público ideal (edad, intereses, problemas), los competidores tipo, el contenido que funciona en ese nicho y las oportunidades de diferenciación.
3. Métricas: con get_aggregated_post_metrics de los últimos 30 días, identifica tendencias, los posts con más interacción y los mejores horarios, y dame de 3 a 5 recomendaciones concretas.
4. Estrategia: arma un plan mensual con pilares de contenido, mix de formatos, frecuencia por red, horarios y KPIs. Detente y espera a que lo apruebe.
5. Contenido: con el plan aprobado, redacta los posts de la semana 1, listos para publicar, con hashtags y horario sugerido.
   Si tienes disponible el agente "designer", lánzalo en segundo plano con todos los posts mientras reviso los textos.
6. Programación: muéstrame cada post y pregúntame si lo programo. Solo después de un "sí" explícito usa create_post, con addToQueue salvo que te pida otra hora, y siempre con metadata.twitter.isAiGenerated: true. Si digo que no, sáltalo.

Reglas:
- Nunca crees, edites ni borres un post sin mi aprobación explícita para ese post.
- No inventes IDs de canal: usa solo los que devuelva list_channels.
- Al final, dame un resumen de lo programado y, si hubo diseñador, la ruta de cada imagen y su texto alternativo para adjuntarla a mano en Buffer.
```

Para pedir solo sugerencias de mejora, basta con el paso 3: *"Con get_aggregated_post_metrics de los últimos 30 días de mi Buffer, dame tendencias, mejores horarios y de 3 a 5 recomendaciones concretas."*

## Imágenes sin el CLI

```bash
cd graphics
node render.mjs specs/<nombre>.json         # tarjeta     → out/<nombre>.png
node render-scene.mjs scenes/<nombre>.mjs   # ilustración → out/<nombre>.png
node test.mjs                               # comprueba que el control de escenas detecta fallas
```

Las reglas de diseño están en [graphics/guias/tarjetas.md](graphics/guias/tarjetas.md) y [graphics/guias/ilustracion.md](graphics/guias/ilustracion.md).

## Estructura

```
agency/
  main.py           menú interactivo
  orchestrator.py   flujos y bucle de herramientas con Buffer
  agents.py         analistas, estratega y redactor
  designer.py       lanza el agente designer de Claude Code
  tools.py          herramientas de Buffer que ve Claude
  buffer_client.py  llamadas al MCP de Buffer por HTTP
  approval.py       aprobación antes de escribir
  models.py         modelos por rol
.claude/agents/
  designer.md       instrucciones del diseñador
graphics/
  render.mjs        tarjetas (satori + resvg)
  render-scene.mjs  ilustraciones (renderiza las escenas en Chromium headless)
  stage.mjs         piezas y control de escenas isométricas
  flat.mjs          piezas y control de escenas 2D
  guias/            guías de diseño
  specs/            tarjetas (JSON)
  scenes/           ilustraciones (módulos)
  out/              PNG generados (no se versiona)
```
