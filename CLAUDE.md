# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Requires .env with ANTHROPIC_API_KEY (and Buffer MCP configured)
uv run agency
# or
python -m agency.main
```

## Architecture

Python CLI that orchestrates Claude (Anthropic SDK) with Buffer tools via MCP to analyze social media performance and draft posts.

```
agency/
  main.py          # interactive CLI menu
  orchestrator.py  # Claude tool-use loop: sends prompts → executes MCP calls → feeds results back
  agents.py        # prompt templates per workflow step
  tools.py         # Buffer tool schemas exposed to Claude
  buffer_client.py # maps SDK tool names → real Buffer MCP tool calls
  models.py        # ORCHESTRATOR system prompt + config
  approval.py      # approval gate before any write operation (create/edit/delete post)
```

Flow: `orchestrator._run_with_tools()` runs a Claude tool-use loop — Claude picks a Buffer tool, `buffer_client.call_tool()` executes the real MCP call, result feeds back to Claude, repeat until `end_turn`. Write tools (`buffer_create_post`, etc.) pause for human approval before executing.

Every scheduled post must be flagged as AI-generated (`metadata.twitter.isAiGenerated: true`). `buffer_client.call_tool()` adds it on `create_post`; add it yourself when creating posts directly through the Buffer MCP.
