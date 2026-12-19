#!/usr/bin/env python3
"""Re-OCR the letter-spaced MEK scans of Hungary's 1945–46 lists (I = 16202, IV = 16258).

The MEK text layers of these two PDFs are letter-spaced ("Istv án") and unusable; lists II/III are fine.
This renders each page, runs tesseract (hun) with TSV output and rebuilds a layout text file whose
indentation mirrors the printed hanging indent, so scripts/build-hungary-mek-stage0.ts can parse it:
  entry start      -> indent 0
  "—" same-author  -> indent 2
  continuation     -> indent 8

Needs: pdftoppm (poppler), tesseract with hun.traineddata (brew install tesseract; the Hungarian model:
https://github.com/tesseract-ocr/tessdata_best/raw/main/hun.traineddata into a dir used as TESSDATA_PREFIX,
together with a copy of tesseract's configs/ dir so the `tsv` config is found).

  TESSDATA_PREFIX=/path/to/tessdata python3 scripts/ocr-hungary-mek.py 16202 16258

Output: data/source-research/hungary-mek/<id>.ocr.txt  (pages separated by form feed)
"""
import csv
import os
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

DIR = Path('data/source-research/hungary-mek')


def ocr_page(png: Path) -> None:
    subprocess.run(['tesseract', str(png), str(png), '-l', 'hun', '--psm', '4', 'tsv'], check=True,
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def page_to_text(tsv: Path) -> str:
    lines: dict[tuple[str, str, str], list[tuple[int, str]]] = {}
    with open(tsv, encoding='utf8', newline='') as fh:
        for r in csv.DictReader(fh, delimiter='\t', quoting=csv.QUOTE_NONE):
            if r['level'] == '5' and r['text'].strip():
                lines.setdefault((r['block_num'], r['par_num'], r['line_num']), []).append((int(r['left']), r['text']))
    rows = []
    for words in lines.values():
        words.sort()
        rows.append((words[0][0], ' '.join(t for _, t in words)))
    if not rows:
        return ''
    lefts = sorted(l for l, _ in rows)
    base = lefts[max(0, len(lefts) // 10)]  # robust left margin of entry starts
    out = []
    for left, text in rows:
        rel = left - base
        if text.lstrip().startswith(('—', '–', '-', '■')) and rel < 70:
            out.append('  ' + text)
        elif rel < 25:
            out.append(text)
        else:
            out.append(' ' * 8 + text)
    return '\n'.join(out)


def main(ids: list[str]) -> None:
    for pid in ids:
        pdf = DIR / f'{pid}.pdf'
        with tempfile.TemporaryDirectory() as tmp:
            subprocess.run(['pdftoppm', '-r', '300', '-gray', '-png', str(pdf), f'{tmp}/p'], check=True)
            pngs = sorted(Path(tmp).glob('p-*.png'))
            with ThreadPoolExecutor(max_workers=4) as ex:
                list(ex.map(ocr_page, pngs))
            pages = [page_to_text(Path(str(p) + '.tsv')) for p in pngs]
        (DIR / f'{pid}.ocr.txt').write_text('\f'.join(pages), encoding='utf8')
        print(pid, len(pages), 'pages ->', DIR / f'{pid}.ocr.txt')


if __name__ == '__main__':
    if 'TESSDATA_PREFIX' not in os.environ:
        sys.exit('set TESSDATA_PREFIX (see header)')
    main(sys.argv[1:])
