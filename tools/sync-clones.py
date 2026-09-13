#!/usr/bin/env python3
"""Regenerate every tracking clone of fboptin.html.

NOT a build step: the site still ships as authored and needs no tooling to run.
This exists because the opt-in page has 14 byte-identical clones (/fboptin-b3v1
.. /fboptin-b3v14) plus 5 lettered ones whose copy is now identical too, and
hand-editing 20 files is how they silently drift apart.

Each clone keeps its own header comment and takes its body from fboptin.html.

Usage (from the repo root):   python3 tools/sync-clones.py [--check]
  --check  report drift and exit non-zero instead of rewriting.
"""
import io, os, re, sys

BASE = "fboptin.html"
CLONES = ["fboptin-b3v%d.html" % i for i in range(1, 15)] + \
         ["fboptinaa.html", "fboptinab.html", "fboptinba.html",
          "fboptinca.html", "fboptinda.html"]
HDR = re.compile(r'^<!DOCTYPE html>\n(<!--.*?-->\n)?', re.S)

def split(path):
    s = io.open(path, encoding="utf-8").read()
    m = HDR.match(s)
    if not m:
        raise SystemExit("%s: no <!DOCTYPE html> at the top" % path)
    return m.group(0), s[m.end():]

def main():
    check = "--check" in sys.argv
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    os.chdir(root)
    _, body = split(BASE)
    drift, synced = [], []
    for c in CLONES:
        if not os.path.exists(c):
            drift.append(c + " (missing)"); continue
        head, own = split(c)
        if own == body:
            continue
        if check:
            drift.append(c)
        else:
            io.open(c, "w", encoding="utf-8").write(head + body)
            synced.append(c)
    if check:
        print("drift: " + (", ".join(drift) if drift else "none"))
        return 1 if drift else 0
    print("synced %d of %d clones%s" % (len(synced), len(CLONES),
          (": " + ", ".join(synced)) if synced else " (all already current)"))
    return 0

if __name__ == "__main__":
    sys.exit(main())
