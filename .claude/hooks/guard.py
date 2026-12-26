#!/usr/bin/env python3
"""PreToolUse guard: keeps each agent inside its own information boundary.

Claude Code passes the tool call as JSON on stdin. Inside a subagent the input carries
agent_type (the subagent's name). We deny by printing a permissionDecision of "deny".

Suspect agents (suspect-<name>):
  read   only their character file, their mind file and the public brief
  write  only their own mind file
  nothing else (no Bash, Glob, Grep, web)
Main session / game-master:
  never read cases/*/private/**, state/minds/**, or a solution file
  Bash only for `python3 tools/tick.py ...` and `python3 tools/judge.py ...`
  no direct edits to state/ or cases/ during play
"""
import json
import os
import re
import sys
from pathlib import Path

ROOT = Path(os.environ.get("CLAUDE_PROJECT_DIR") or os.getcwd()).resolve()


def deny(reason: str) -> None:
    print(json.dumps({
        "hookSpecificOutput": {
            "hookEventName": "PreToolUse",
            "permissionDecision": "deny",
            "permissionDecisionReason": reason,
        }
    }))
    sys.exit(0)


def rel(p: str) -> str:
    """Path relative to the project root, or '' if it is outside it."""
    if not p:
        return ""
    path = Path(p)
    if not path.is_absolute():
        path = ROOT / path
    try:
        return path.resolve().relative_to(ROOT).as_posix()
    except ValueError:
        return "<outside>"


def active_case() -> str:
    try:
        return json.loads((ROOT / "state/active_case.json").read_text())["case"]
    except Exception:
        return ""


def main() -> None:
    data = json.load(sys.stdin)
    tool = data.get("tool_name", "")
    tin = data.get("tool_input", {}) or {}
    agent = data.get("agent_type") or ""
    path = rel(tin.get("file_path") or tin.get("notebook_path") or tin.get("path") or "")

    if agent.startswith("suspect-"):
        name = agent[len("suspect-"):]
        case = active_case()
        readable = {
            f"cases/{case}/private/characters/{name}.md",
            f"state/minds/{name}.json",
            f"cases/{case}/public/brief.md",
        }
        writable = {f"state/minds/{name}.json"}
        if tool == "Read" and path in readable:
            return
        if tool in ("Write", "Edit", "MultiEdit") and path in writable:
            return
        deny(f"{agent} may only read its own character and mind files and write its own mind file.")

    # Main session (game-master) or any other agent.
    secret = re.compile(r"(^|/)(private|minds)(/|$)|solution\.sha256$|truth\.md$")
    if tool in ("Read", "Glob", "Grep"):
        if tool in ("Glob", "Grep"):
            # Searches can sweep up hidden files, so the game master doesn't search at all.
            deny("Searching the repo could reveal case secrets. Use tools/tick.py instead.")
        if secret.search(path):
            deny("That file is part of the hidden case. The game master can't see it.")
        return
    if tool in ("Write", "Edit", "MultiEdit", "NotebookEdit"):
        if path.startswith(("state/", "cases/", ".claude/")):
            deny("Game state changes only through tools/tick.py during play.")
        return
    if tool == "Bash":
        cmd = (tin.get("command") or "").strip()
        if re.fullmatch(r"python3 tools/(tick|judge)\.py( [A-Za-z0-9_\-,.: ]*)?", cmd):
            return
        deny("During play the game master may only run tools/tick.py and tools/judge.py.")
    if tool in ("WebFetch", "WebSearch"):
        deny("No web access during play.")


if __name__ == "__main__":
    main()
