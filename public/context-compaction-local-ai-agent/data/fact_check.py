"""How many exact facts survived your agent's context summary?

Usage: python fact_check.py facts.txt summary.txt
facts.txt holds one exact value per line that the agent had already read.
"""
import re
import sys

facts = [line.strip() for line in open(sys.argv[1], encoding="utf-8") if line.strip()]
summary = open(sys.argv[2], encoding="utf-8").read()

def survived(fact):
    # Whole values only, so 64 doesn't match 640 and 1.75 doesn't match 11.75
    return re.search(r"(?<![\w.])" + re.escape(fact) + r"(?!\w|\.\d)", summary, re.I)

kept = [f for f in facts if survived(f)]
print(f"Kept {len(kept)} of {len(facts)}")
print("Lost:", ", ".join(f for f in facts if f not in kept) or "nothing")
