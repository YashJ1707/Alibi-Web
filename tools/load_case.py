#!/usr/bin/env python3
"""Sets up a fresh game. Run it in a normal terminal, before starting Claude Code.

  python3 tools/load_case.py haldi-night

It copies the case's suspect agents into .claude/agents/case/ (Claude Code reads
.claude/agents/ when a session starts), and writes a clean state/ folder.
"""
import json
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit("Usage: python3 tools/load_case.py <case-folder-name>")
    case = sys.argv[1]
    cdir = ROOT / "cases" / case
    if not cdir.is_dir():
        sys.exit(f"No case folder at {cdir}")
    rules = json.loads((cdir / "private" / "rules.json").read_text())
    ev = json.loads((cdir / "private" / "evidence.json").read_text())

    agents = ROOT / ".claude" / "agents" / "case"
    shutil.rmtree(agents, ignore_errors=True)
    agents.mkdir(parents=True)
    for f in (cdir / "agents").glob("*.md"):
        shutil.copy(f, agents / f.name)

    state = ROOT / "state"
    shutil.rmtree(state, ignore_errors=True)
    (state / "minds").mkdir(parents=True)
    (state / "active_case.json").write_text(json.dumps({"case": case, "suspects": rules["suspects"]}, indent=2) + "\n")
    game = {
        "case": case,
        "clock": rules["start_clock"],
        "questions_left": rules["question_budget"],
        "accusations_left": rules["max_accusations"],
        "notebook": {"evidence": list(ev.get("start_notebook", [])), "testimony": []},
        "shown": {},
        "flags": {},
        "solved": False,
        "log": [],
    }
    (state / "game.json").write_text(json.dumps(game, indent=2) + "\n")
    for name in rules["suspects"]:
        mind = {"name": name, "known": [], "heard": [], "said": [], "intents": [], "stress": 0,
                "flags": {"may_confess": False}}
        (state / "minds" / f"{name}.json").write_text(json.dumps(mind, indent=2) + "\n")

    print(f"Loaded '{case}' with suspects: {', '.join(rules['suspects'])}.")
    print("Now start Claude Code in this folder with `claude` (restart it if it's already open).")


if __name__ == "__main__":
    main()
