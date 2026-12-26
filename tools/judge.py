#!/usr/bin/env python3
"""Checks an accusation against the case's hashed solution.

  python3 tools/judge.py --killer meera --motive plot-forgery

The solution is stored only as sha256("<killer>|<motive>"), so no agent, and no
curious player, can read the answer out of the repo.
"""
import argparse
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
STATE = ROOT / "state"


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--killer", required=True)
    ap.add_argument("--motive", required=True)
    a = ap.parse_args()

    case = json.loads((STATE / "active_case.json").read_text())["case"]
    rules = json.loads((ROOT / "cases" / case / "private" / "rules.json").read_text())
    game_path = STATE / "game.json"
    g = json.loads(game_path.read_text())

    if g.get("solved"):
        print("This case is already closed.")
        return
    if g["accusations_left"] <= 0:
        print("You have no accusations left. The case goes cold.")
        return

    guess = f"{a.killer.strip().lower()}|{a.motive.strip().lower()}"
    digest = hashlib.sha256(guess.encode()).hexdigest()
    answer = (ROOT / "cases" / case / "solution.sha256").read_text().strip()
    g["accusations_left"] -= 1

    if digest == answer:
        used = rules["question_budget"] - g["questions_left"]
        g["solved"] = True
        stars = 3 if used <= 25 else 2 if used <= 35 else 1
        print(f"SOLVED at {g['clock']}. Questions used: {used}. Rating: {'*' * stars}")
    else:
        cost = rules["wrong_accusation_cost"]
        g["questions_left"] = max(0, g["questions_left"] - cost)
        print(f"WRONG. The accusation doesn't hold. You lose {cost} questions. "
              f"Accusations left: {g['accusations_left']}. Questions left: {g['questions_left']}.")
    g.setdefault("log", []).append({"at": g["clock"], "accuse": guess, "result": digest == answer})
    game_path.write_text(json.dumps(g, indent=2) + "\n")


if __name__ == "__main__":
    main()
