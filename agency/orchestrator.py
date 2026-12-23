"""
Orchestrator: runs the full agency workflow with approval gates.
Claude calls Buffer tools; this module executes real MCP calls for each.
"""

import json
from datetime import datetime
import anthropic
from .models import ORCHESTRATOR
from .tools import BUFFER_TOOLS
from .approval import ask_approval
from .buffer_client import call_tool
from . import agents, designer

_client = anthropic.Anthropic()

# Map SDK tool names → Buffer MCP tool names
_TOOL_MAP = {
    "buffer_get_account": "get_account",
    "buffer_list_channels": "list_channels",
    "buffer_get_channel": "get_channel",
    "buffer_list_posts": "list_posts",
    "buffer_get_aggregated_post_metrics": "get_aggregated_post_metrics",
    "buffer_create_post": "create_post",
}

# Tools that modify state and require approval before executing
_WRITE_TOOLS = {"buffer_create_post", "buffer_edit_post", "buffer_delete_post"}


def _run_with_tools(prompt: str, org_id: str | None = None) -> dict:
    """
    Tool-use loop: Claude picks the right Buffer tool, we call MCP for real,
    feed results back, and repeat until end_turn.
    Returns a dict mapping each tool called → its raw MCP result.
    """
    user_msg = prompt
    if org_id:
        user_msg += f"\n\nOrganization ID: {org_id}"

    messages = [{"role": "user", "content": user_msg}]
    collected: dict = {}

    while True:
        resp = _client.messages.create(
            model=ORCHESTRATOR,
            max_tokens=8192,
            tools=BUFFER_TOOLS,
            messages=messages,
        )

        if resp.stop_reason == "end_turn":
            break

        if resp.stop_reason != "tool_use":
            break

        tool_results = []
        for block in resp.content:
            if block.type != "tool_use":
                continue

            sdk_name = block.name
            args = block.input

            if sdk_name in _WRITE_TOOLS:
                if not ask_approval(sdk_name, args):
                    tool_results.append({
                        "type": "tool_result",
                        "tool_use_id": block.id,
                        "content": "REJECTED: User did not approve.",
                        "is_error": True,
                    })
                    continue

            mcp_name = _TOOL_MAP.get(sdk_name, sdk_name.replace("buffer_", ""))
            result_text = call_tool(mcp_name, args)
            collected[sdk_name] = result_text

            tool_results.append({
                "type": "tool_result",
                "tool_use_id": block.id,
                "content": result_text,
            })

        messages.append({"role": "assistant", "content": resp.content})
        messages.append({"role": "user", "content": tool_results})

    return collected


def run_full_analysis(org_id: str, target_niche: str, goals: str):
    """Main workflow: analyze → strategize → generate content → schedule."""

    print("\n[1/5] Analizando perfiles de Buffer...")
    channels_raw = _run_with_tools(
        "List all channels for this organization. For each channel also get its details.",
        org_id,
    )
    channels_data = json.dumps(channels_raw, indent=2, ensure_ascii=False)
    profile_summary = agents.profile_analyst(org_id, channels_data)
    print(profile_summary)

    print("\n[2/5] Analizando nicho objetivo...")
    niche_summary = agents.niche_analyst(profile_summary, target_niche)
    print(niche_summary)

    print("\n[3/5] Analizando métricas de rendimiento...")
    from datetime import date, timedelta
    today = date.today()
    start = (today - timedelta(days=30)).isoformat()
    end = today.isoformat()
    metrics_raw = _run_with_tools(
        f"Get aggregated post metrics from {start} to {end}.",
        org_id,
    )
    metrics_data = json.dumps(metrics_raw, indent=2, ensure_ascii=False)
    analytics_summary = agents.analytics_agent(org_id, metrics_data)
    print(analytics_summary)

    print("\n[4/5] Creando plan estratégico de comunicación...")
    strategy = agents.strategy_agent(profile_summary, niche_summary, analytics_summary, goals)
    print(strategy)

    if not ask_approval("Usar este plan para generar contenido de la semana 1", {"plan": strategy[:300] + "..."}):
        print("Plan rechazado. Fin del flujo.")
        return

    print("\n[5/5] Generando contenido para la semana 1...")
    content = agents.content_agent(strategy, channel="todas las redes", num_posts=3, week=1)
    print(content)

    posts = [p.strip() for p in content.split("---") if p.strip()]
    # The designer works on every post while the user reviews the texts
    names = [f"{datetime.now():%Y-%m-%d-%H%M%S}-post-{i}" for i in range(1, len(posts) + 1)]
    jobs = [designer.start(text, name) for text, name in zip(posts, names)]
    if None in jobs:
        print("Aviso: no se encontró Claude Code; los posts irán sin imagen.")
    else:
        print(f"Diseñando {len(jobs)} imágenes en segundo plano...")

    try:
        for i, post_text in enumerate(posts, 1):
            print(f"\n--- Post {i} ---\n{post_text}\n")
            if ask_approval(f"Programar Post {i} en Buffer", {"text": post_text[:200]}):
                _run_with_tools(
                    f"Create a post with this exact text, schedule it at an optimal time:\n\n{post_text[:800]}",
                    org_id,
                )
                print(f"✓ Post {i} programado en Buffer.")
            else:
                print(f"✗ Post {i} omitido.")
                if jobs[i - 1]:
                    designer.cancel(jobs[i - 1])
                    jobs[i - 1] = None

        for i, (job, name) in enumerate(zip(jobs, names), 1):
            if job:
                print(f"\nEsperando la imagen del Post {i}...")
                print(designer.finish(job, name))
                jobs[i - 1] = None
    finally:
        for job in jobs:
            if job:
                designer.cancel(job)

    print("\n¡Flujo completo! Revisa Buffer para confirmar los posts y adjunta ahí las imágenes.")


def run_suggest_improvements(org_id: str):
    """Analyze last 30 days and suggest improvements."""
    from datetime import date, timedelta
    today = date.today()
    start = (today - timedelta(days=30)).isoformat()
    end = today.isoformat()

    print("\nObteniendo métricas de los últimos 30 días...")
    metrics_raw = _run_with_tools(
        f"Get aggregated post metrics from {start} to {end}.",
        org_id,
    )
    metrics_data = json.dumps(metrics_raw, indent=2, ensure_ascii=False)
    summary = agents.analytics_agent(org_id, metrics_data)
    print(summary)
