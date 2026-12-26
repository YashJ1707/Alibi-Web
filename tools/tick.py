#!/usr/bin/env python3
"""The referee. Every change to game state goes through this script.

Usage (run by the game master):
  python3 tools/tick.py notebook
  python3 tools/tick.py search --place study
  python3 tools/tick.py ask --to meera --show E3,T-kusum-shawl
  python3 tools/tick.py sync --with meera     # after each suspect reply
  python3 tools/tick.py end --with meera      # when an interview ends

It prints only what the inspector is allowed to know: CLOCK, LEFT, NEW: and HINT: lines.
"""
import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
STATE = ROOT / "state"


def load(p: Path):
    return json.loads(p.read_text())


def save(p: Path, data) -> None:
    p.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n")


class Game:
    def __init__(self):
        self.case = load(STATE / "active_case.json")["case"]
        cdir = ROOT / "cases" / self.case / "private"
        self.rules = load(cdir / "rules.json")
        ev = load(cdir / "evidence.json")
        self.evidence = ev["evidence"]
        self.places = ev["places"]
        self.testimony = load(cdir / "testimony.json")["testimony"]
        self.g = load(STATE / "game.json")

    # ---- helpers -------------------------------------------------------
    def text(self, item_id: str) -> str:
        if item_id in self.evidence:
            e = self.evidence[item_id]
            return f"{e['name']}. {e['text']}"
        return self.testimony.get(item_id, item_id)

    def mind_path(self, name: str) -> Path:
        return STATE / "minds" / f"{name}.json"

    def mind(self, name: str) -> dict:
        m = load(self.mind_path(name))
        for key, default in (("known", []), ("heard", []), ("said", []), ("intents", []),
                             ("stress", 0), ("flags", {})):
            m.setdefault(key, default)
        return m

    def advance(self, minutes: int) -> None:
        h, m = map(int, self.g["clock"].split(":"))
        total = h * 60 + m + minutes
        self.g["clock"] = f"{(total // 60) % 24:02d}:{total % 60:02d}"

    def spend(self, n: int = 1) -> bool:
        if self.g["questions_left"] < n:
            print("LEFT 0. The guests are arriving. No more questions or searches; make your accusation with /accuse.")
            return False
        self.g["questions_left"] -= n
        return True

    def note(self, kind: str, item_id: str) -> bool:
        book = self.g["notebook"][kind]
        if item_id in book:
            return False
        book.append(item_id)
        print(f"NEW: [{item_id}] {self.text(item_id)}")
        return True

    def in_notebook(self, item_id: str) -> bool:
        nb = self.g["notebook"]
        return item_id in nb["evidence"] or item_id in nb["testimony"]

    def check_confessions(self) -> None:
        for killer, need in self.rules.get("confession", {}).items():
            shown = set(self.g["shown"].get(killer, []))
            if set(need.get("all", [])) <= shown and (not need.get("any") or shown & set(need["any"])):
                m = self.mind(killer)
                if not m["flags"].get("may_confess"):
                    m["flags"]["may_confess"] = True
                    save(self.mind_path(killer), m)

    def footer(self) -> None:
        print(f"CLOCK {self.g['clock']}")
        print(f"LEFT {self.g['questions_left']} questions or searches, {self.g['accusations_left']} accusations")
        save(STATE / "game.json", self.g)

    # ---- commands ------------------------------------------------------
    def cmd_notebook(self, _args) -> None:
        nb = self.g["notebook"]
        print("EVIDENCE")
        for i in nb["evidence"]:
            print(f"  [{i}] {self.text(i)}")
        print("TESTIMONY")
        for i in nb["testimony"] or []:
            print(f"  [{i}] {self.text(i)}")
        if not nb["testimony"]:
            print("  (none yet)")
        print("SHOWN TO")
        for who in self.rules["suspects"]:
            print(f"  {who}: {', '.join(self.g['shown'].get(who, [])) or '-'}")
        self.footer()

    def cmd_search(self, args) -> None:
        place = args.place.lower()
        if place not in self.places:
            print(f"There's no '{place}' to search. Places: {', '.join(self.places)}")
            return self.footer()
        if not self.spend():
            return self.footer()
        self.advance(self.rules["minutes_per_search"])
        p = self.places[place]
        print(f"PLACE {place}: {p['text']}")
        found = [e for e in p["finds"] if self.note("evidence", e)]
        if not found:
            print("Nothing new here.")
        self.g["log"].append({"at": self.g["clock"], "search": place, "found": found})
        self.footer()

    def cmd_ask(self, args) -> None:
        who = args.to.lower()
        if who not in self.rules["suspects"]:
            print(f"Unknown suspect '{who}'. Suspects: {', '.join(self.rules['suspects'])}")
            return self.footer()
        if not self.spend():
            return self.footer()
        self.advance(self.rules["minutes_per_question"])
        shown = [s.strip() for s in (args.show or "").split(",") if s.strip()]
        bad = [s for s in shown if not self.in_notebook(s)]
        if bad:
            print(f"Not in your notebook, so you can't show it: {', '.join(bad)}")
            shown = [s for s in shown if s not in bad]
        m = self.mind(who)
        have = {k["id"] for k in m["known"]}
        for s in shown:
            if s not in have:
                m["known"].append({"id": s, "from": "inspector", "at": self.g["clock"], "text": self.text(s)})
            if s not in self.g["shown"].setdefault(who, []):
                self.g["shown"][who].append(s)
        save(self.mind_path(who), m)
        self.g["log"].append({"at": self.g["clock"], "ask": who, "shown": shown})
        self.check_confessions()
        for s in shown:
            print(f"SHOWN [{s}] {self.text(s)}")
        self.footer()

    def _process(self, who: str, kinds: set) -> None:
        m = self.mind(who)
        keep = []
        for it in m["intents"]:
            t = it.get("type")
            if t not in kinds:
                keep.append(it)
                continue
            if t == "disclose":
                tid = it.get("id", "")
                need = self.rules.get("disclose_requires_flag", {}).get(tid)
                if tid in self.rules["disclose_allowed"].get(who, []) and (not need or self.g["flags"].get(need)):
                    self.note("testimony", tid)
            elif t == "hand_over":
                eid = it.get("item", "")
                if eid in self.rules["handover_allowed"].get(who, []):
                    self.note("evidence", eid)
            elif t == "tell":
                to, item = it.get("to", ""), it.get("item", "")
                knows = item in {k["id"] for k in m["known"]} or item in self.rules["disclose_allowed"].get(who, [])
                if to in self.rules["tell_channels"].get(who, []) and knows:
                    tm = self.mind(to)
                    if item not in {k["id"] for k in tm["known"]}:
                        tm["known"].append({"id": item, "from": who, "at": self.g["clock"], "text": self.text(item)})
                    tm["heard"].append({"from": who, "at": self.g["clock"],
                                        "text": f"{who} quietly told you: {self.text(item)}"})
                    save(self.mind_path(to), tm)
                    hint = self.rules.get("tell_hints", {}).get(f"{who}>{to}")
                    if hint:
                        print(f"HINT: {hint}")
            elif t == "approach":
                key = f"{who}>{it.get('to', '')}:{it.get('about', '')}"
                rule = self.rules.get("approaches", {}).get(key)
                if rule:
                    to = it["to"]
                    tm = self.mind(to)
                    tm["heard"].append({"from": who, "at": self.g["clock"], "text": rule["target_hears"]})
                    flag = rule.get("set_flag")
                    if flag:
                        self.g["flags"][flag] = True
                        tm["flags"][flag.split(".", 1)[1]] = True
                    save(self.mind_path(to), tm)
                    print(f"HINT: {rule['hint']}")
            elif t == "blame":
                target = it.get("target", "")
                if self.rules.get("blame_hearing", {}).get(f"{who}>{target}") and target in self.rules["suspects"]:
                    tm = self.mind(target)
                    tm["heard"].append({"from": who, "at": self.g["clock"],
                                        "text": f"You've heard that {who} is telling the inspector you might have done it."})
                    tm["stress"] = min(3, int(tm.get("stress", 0)) + 1)
                    save(self.mind_path(target), tm)
            self.g["log"].append({"at": self.g["clock"], "intent": who, **it})
        m = self.mind(who) if kinds & {"tell", "approach", "blame"} else m
        m["intents"] = keep
        save(self.mind_path(who), m)

    def cmd_sync(self, args) -> None:
        self._process(args.with_.lower(), {"disclose", "hand_over"})
        self.check_confessions()
        self.footer()

    def cmd_end(self, args) -> None:
        who = args.with_.lower()
        self._process(who, {"disclose", "hand_over", "tell", "approach", "blame"})
        self.advance(5)
        self.check_confessions()
        self.footer()


def main() -> None:
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("notebook")
    s = sub.add_parser("search"); s.add_argument("--place", required=True)
    a = sub.add_parser("ask"); a.add_argument("--to", required=True); a.add_argument("--show", default="")
    for name in ("sync", "end"):
        p = sub.add_parser(name); p.add_argument("--with", dest="with_", required=True)
    args = ap.parse_args()
    if not (STATE / "game.json").exists():
        sys.exit("No game loaded. Run: python3 tools/load_case.py <case>")
    game = Game()
    getattr(game, f"cmd_{args.cmd}")(args)


if __name__ == "__main__":
    main()
