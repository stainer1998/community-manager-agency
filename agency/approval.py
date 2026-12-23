"""Human-in-the-loop approval gate."""

import json


def ask_approval(action: str, payload: dict) -> bool:
    """Print proposed action and require explicit y/n."""
    print(f"\n{'='*60}")
    print(f"ACCIÓN PROPUESTA: {action}")
    print(json.dumps(payload, indent=2, ensure_ascii=False))
    print("="*60)
    answer = input("¿Aprobar? [y/N] ").strip().lower()
    return answer == "y"
