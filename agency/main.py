"""Entry point — interactive CLI."""

import os
import sys
from dotenv import load_dotenv
from . import orchestrator

load_dotenv()

MENU = """
╔════════════════════════════════════════╗
║   AGENCIA DE COMUNICACIÓN DIGITAL      ║
╠════════════════════════════════════════╣
║  1. Análisis completo + plan + contenido
║  2. Sugerir mejoras (últimos 30 días)
║  q. Salir
╚════════════════════════════════════════╝
"""


def main():
    if not os.getenv("ANTHROPIC_API_KEY"):
        print("ERROR: define ANTHROPIC_API_KEY en .env")
        sys.exit(1)

    print(MENU)
    org_id = input("Organization ID de Buffer (déjalo vacío para auto-detectar): ").strip()
    if not org_id:
        # Auto-detect via orchestrator tool call
        from .orchestrator import _fetch_buffer_data
        result = _fetch_buffer_data("Get my Buffer account info and return the organization ID.")
        org_id = result.get("buffer_get_account", {}).get("organization_id", "")
        if not org_id:
            print("No se pudo detectar el org_id. Ingrésalo manualmente.")
            sys.exit(1)

    choice = input("Opción: ").strip()

    if choice == "1":
        niche = input("Describe tu nicho objetivo: ").strip()
        goals = input("¿Cuáles son tus objetivos de comunicación? ").strip()
        orchestrator.run_full_analysis(org_id, niche, goals)

    elif choice == "2":
        orchestrator.run_suggest_improvements(org_id)

    elif choice == "q":
        print("Hasta luego.")
    else:
        print("Opción inválida.")


if __name__ == "__main__":
    main()
