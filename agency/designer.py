"""Designer: runs the `designer` Claude Code agent in the background, one process per post."""

import os
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "graphics" / "out"
TIMEOUT = 5 * 60


def start(post_text: str, name: str) -> subprocess.Popen | None:
    """Launch the designer without waiting. Returns None if Claude Code is not installed."""
    # Without the API key, Claude Code uses its own login instead of billing the API
    env = {k: v for k, v in os.environ.items() if k != "ANTHROPIC_API_KEY"}
    try:
        proc = subprocess.Popen(
            [
                "claude", "-p", "--agent", "designer",
                "--effort", "low",  # at medium it overran the time limit on illustrations
                "--permission-mode", "acceptEdits",
                "--allowedTools", "Bash(node *)",
                "--strict-mcp-config",
            ],
            cwd=ROOT, env=env, text=True,
            stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
        )
    except FileNotFoundError:
        return None
    proc.stdin.write(f"Nombre base: {name}\n\n<post>\n{post_text}\n</post>\n")
    proc.stdin.close()
    proc.stdin = None  # communicate() would try to flush the closed pipe
    return proc


def finish(proc: subprocess.Popen, name: str) -> str:
    """Wait for the designer and return its report."""
    try:
        report, _ = proc.communicate(timeout=TIMEOUT)
    except subprocess.TimeoutExpired:
        cancel(proc)
        return "ERROR: el diseñador superó el tiempo límite."
    if proc.returncode != 0:
        return f"ERROR del diseñador: {report.strip()}"
    if not (OUT / f"{name}.png").exists():
        return f"(sin PNG) {report.strip()}"
    return report.strip()


def cancel(proc: subprocess.Popen) -> None:
    proc.terminate()
    proc.stdout.close()  # a child may still hold the pipe; do not wait for it
    proc.wait()
