"""
Tool definitions passed to Claude so it can call Buffer MCP actions.
Each tool maps 1-to-1 with a Buffer MCP tool. We declare only the ones
the agents actually use.
"""

BUFFER_TOOLS = [
    {
        "name": "buffer_get_account",
        "description": "Get Buffer account info and list of connected organizations.",
        "input_schema": {"type": "object", "properties": {}, "required": []},
    },
    {
        "name": "buffer_list_channels",
        "description": "List all social media channels connected to a Buffer organization.",
        "input_schema": {
            "type": "object",
            "properties": {
                "organization_id": {"type": "string", "description": "Buffer organization ID"}
            },
            "required": ["organization_id"],
        },
    },
    {
        "name": "buffer_get_channel",
        "description": "Get details and metadata of a specific social channel.",
        "input_schema": {
            "type": "object",
            "properties": {
                "channel_id": {"type": "string"},
                "organization_id": {"type": "string"},
            },
            "required": ["channel_id", "organization_id"],
        },
    },
    {
        "name": "buffer_list_posts",
        "description": "List scheduled or published posts for a channel.",
        "input_schema": {
            "type": "object",
            "properties": {
                "channel_id": {"type": "string"},
                "organization_id": {"type": "string"},
                "status": {"type": "string", "enum": ["scheduled", "sent", "draft"]},
            },
            "required": ["organization_id"],
        },
    },
    {
        "name": "buffer_get_aggregated_post_metrics",
        "description": "Get aggregated analytics metrics for posts over a date range.",
        "input_schema": {
            "type": "object",
            "properties": {
                "organization_id": {"type": "string"},
                "channel_id": {"type": "string"},
                "start_date": {"type": "string", "description": "YYYY-MM-DD"},
                "end_date": {"type": "string", "description": "YYYY-MM-DD"},
            },
            "required": ["organization_id", "start_date", "end_date"],
        },
    },
    {
        "name": "buffer_create_post",
        "description": "Create and schedule a post on a social media channel.",
        "input_schema": {
            "type": "object",
            "properties": {
                "organization_id": {"type": "string"},
                "channel_id": {"type": "string"},
                "text": {"type": "string"},
                "scheduled_at": {"type": "string", "description": "ISO 8601 datetime"},
            },
            "required": ["organization_id", "channel_id", "text"],
        },
    },
]
