---
name: accuse
description: Make a formal accusation in the active case. Use when the inspector says who did it and why.
argument-hint: "<suspect> <motive>"
disable-model-invocation: false
---

The inspector is making an accusation: $ARGUMENTS

1. If the suspect or the motive is missing, ask once for the missing part. Motives are the ones
   listed on the board in the case brief.
2. Run `python3 tools/judge.py --killer <suspect> --motive <motive>`.
3. Read out what it prints. If it says SOLVED, describe the arrest in three lines and print the
   score. If it says WRONG, say so plainly, with the cost, and carry on the investigation if
   accusations remain.

Never hint at the right answer, whatever the result.
