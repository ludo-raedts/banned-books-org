#!/usr/bin/env python3
"""Download the catalogue pages (canvases 5-359: alphabet A-Z + Nachtrag) of the Habsburg Catalogus
1774 from the Wienbibliothek IIIF image service (Public Domain Mark 1.0). READ-ONLY, resumable.

Only /i3f/ is used (allowed by their robots.txt; /id/, /download/ and /oai/ are not), one request
at a time with a 1.5 s pause.

  python3 scripts/fetch-habsburg-catalogus-pages.py
"""
import json
import subprocess
import sys
import time
from pathlib import Path

DIR = Path('data/source-research/habsburg-catalogus-1774')
MANIFEST = 'https://www.digital.wienbibliothek.at/i3f/v20/1444087/manifest'
FIRST, LAST = 5, 359


def main() -> None:
    (DIR / 'pages').mkdir(parents=True, exist_ok=True)
    mf = DIR / 'manifest.json'
    if not mf.exists():
        subprocess.run(['curl', '-sf', '-m', '60', '-o', str(mf), MANIFEST], check=True)
    canvases = json.loads(mf.read_text())['sequences'][0]['canvases']
    failures = 0
    for n in range(FIRST, LAST + 1):
        out = DIR / 'pages' / f'c{n:03d}.jpg'
        if out.exists() and out.stat().st_size > 50_000:
            continue
        url = canvases[n - 1]['images'][0]['resource']['service']['@id'] + '/full/full/0/default.jpg'
        r = subprocess.run(['curl', '-sf', '-m', '90', '-o', str(out), '-w', '%{http_code}', url],
                           capture_output=True, text=True)
        if r.returncode != 0 or r.stdout != '200':
            out.unlink(missing_ok=True)
            failures += 1
            print(f'c{n:03d} failed: HTTP {r.stdout or "-"} (curl {r.returncode})', flush=True)
            if failures >= 5:
                sys.exit('5 failures: stopping (rerun to resume)')
            time.sleep(10)
        time.sleep(1.5)
        if n % 50 == 0:
            print(f'... c{n:03d}', flush=True)
    print(f'{len(list((DIR / "pages").glob("c*.jpg")))} pages on disk, {failures} failures')


if __name__ == '__main__':
    main()
