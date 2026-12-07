#!/usr/bin/env python3
"""Check that the page build id and the service-worker cache version agree.

sage/ds.js carries DS.BUILD, which versions every content fetch the shell makes.
sw.js carries CACHE, which must change on the same deploy so a new build replaces
the old cached shell. Bump both together, then run this from the repo root:

    python3 tools/check_build.py
"""
import re
import sys


def main():
    try:
        ds = open('sage/ds.js', encoding='utf-8').read()
        sw = open('sw.js', encoding='utf-8').read()
    except OSError as e:
        print('check_build: cannot read %s' % e)
        return 2
    b = re.search(r"DS\.BUILD\s*=\s*'([^']+)'", ds)
    c = re.search(r"const CACHE\s*=\s*'english-savant-([^-']+)-pwa'", sw)
    if not b or not c:
        print('check_build: could not find DS.BUILD in sage/ds.js or CACHE in sw.js')
        return 2
    if b.group(1) != c.group(1):
        print('check_build: MISMATCH sage/ds.js=%s sw.js=%s' % (b.group(1), c.group(1)))
        return 1
    print('check_build: ok %s' % b.group(1))
    return 0


if __name__ == '__main__':
    sys.exit(main())
