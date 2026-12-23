"""Subagents: each runs one focused task and returns structured text."""

import anthropic
from .models import ANALYST, CONTENT
from .tools import BUFFER_TOOLS

_client = anthropic.Anthropic()


def _run(model: str, system: str, user: str, tools: list | None = None) -> str:
    kwargs: dict = {
        "model": model,
        "max_tokens": 8192,
        "thinking": {"type": "adaptive"},
        "system": system,
        "messages": [{"role": "user", "content": user}],
    }
    if tools:
        kwargs["tools"] = tools

    resp = _client.messages.create(**kwargs)
    # Return last text block
    for block in reversed(resp.content):
        if hasattr(block, "text"):
            return block.text
    return ""


def profile_analyst(org_id: str, channels_data: str) -> str:
    return _run(
        ANALYST,
        "Eres un analista de redes sociales. Analiza los perfiles conectados en Buffer y entrega un diagnóstico claro: audiencia estimada, tipo de contenido predominante, frecuencia de publicación, fortalezas y brechas.",
        f"organization_id: {org_id}\n\nDatos de canales:\n{channels_data}",
    )


def niche_analyst(profile_summary: str, target_description: str) -> str:
    return _run(
        ANALYST,
        "Eres un estratega de nicho digital. Basado en los perfiles actuales y el nicho objetivo, identifica: público ideal (edad, intereses, dolor), competidores tipo, tipos de contenido que resuenan en ese nicho, y oportunidades de diferenciación.",
        f"Resumen de perfiles:\n{profile_summary}\n\nNicho objetivo:\n{target_description}",
    )


def analytics_agent(org_id: str, metrics_data: str) -> str:
    return _run(
        ANALYST,
        "Eres un analista de métricas sociales. Interpreta los datos de rendimiento, identifica tendencias, posts con mayor engagement, mejores horarios, y da 3-5 recomendaciones concretas y accionables.",
        f"organization_id: {org_id}\n\nMétricas:\n{metrics_data}",
    )


def strategy_agent(profile_summary: str, niche_summary: str, analytics_summary: str, goals: str) -> str:
    return _run(
        CONTENT,
        "Eres un estratega de comunicación digital. Crea un plan de comunicación mensual: pilares de contenido, mix de formatos, frecuencia por red, mejores horarios, y KPIs de seguimiento. El plan debe ser concreto y ejecutable.",
        f"Perfiles:\n{profile_summary}\n\nNicho:\n{niche_summary}\n\nAnálisis:\n{analytics_summary}\n\nObjetivos del cliente:\n{goals}",
    )


def content_agent(strategy: str, channel: str, num_posts: int, week: int) -> str:
    return _run(
        CONTENT,
        f"Eres un redactor de contenido para {channel}. Crea {num_posts} posts listos para publicar basados en la estrategia dada. Incluye texto completo, hashtags relevantes y horario sugerido (día + hora). Formato: un post por sección separada por ---.",
        f"Estrategia:\n{strategy}\n\nSemana: {week}",
    )
