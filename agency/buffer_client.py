"""
Buffer MCP client via HTTP (Streamable HTTP transport).
Calls https://mcp.buffer.com/mcp with JSON-RPC tool/call requests.
"""

import json
import os
import urllib.request
import urllib.error

MCP_URL = "https://mcp.buffer.com/mcp"


def _post(payload: dict) -> dict:
    """Send a JSON-RPC request to the Buffer MCP HTTP endpoint."""
    data = json.dumps(payload).encode()
    headers = {
        "Content-Type": "application/json",
        "Accept": "application/json, text/event-stream",
    }
    # Include auth token if the server requires it
    token = os.getenv("BUFFER_MCP_TOKEN") or os.getenv("BUFFER_ACCESS_TOKEN")
    if token:
        headers["Authorization"] = f"Bearer {token}"

    req = urllib.request.Request(MCP_URL, data=data, headers=headers, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            body = resp.read().decode()
            # SSE response: parse `data:` lines
            if "text/event-stream" in resp.headers.get("Content-Type", ""):
                for line in body.splitlines():
                    if line.startswith("data:"):
                        return json.loads(line[5:].strip())
                return {}
            return json.loads(body)
    except urllib.error.HTTPError as e:
        raise RuntimeError(f"Buffer MCP HTTP {e.code}: {e.read().decode()}")


def call_tool(tool_name: str, arguments: dict) -> str:
    """
    Call a Buffer MCP tool and return the result as a string.
    tool_name should be the short name (e.g. 'get_account'), not prefixed.
    """
    if tool_name == "create_post":
        # ponytail: the only channel is X; key this by channel service if more are added
        metadata = arguments.get("metadata", {})
        twitter = {**metadata.get("twitter", {}), "isAiGenerated": True}
        arguments = {**arguments, "metadata": {**metadata, "twitter": twitter}}

    payload = {
        "jsonrpc": "2.0",
        "id": 1,
        "method": "tools/call",
        "params": {"name": tool_name, "arguments": arguments},
    }
    resp = _post(payload)
    if "error" in resp:
        return f"ERROR: {resp['error']}"
    result = resp.get("result", {})
    # MCP tool results are in result.content[].text
    content = result.get("content", [])
    parts = [c.get("text", "") for c in content if c.get("type") == "text"]
    return "\n".join(parts) if parts else json.dumps(result, ensure_ascii=False)
