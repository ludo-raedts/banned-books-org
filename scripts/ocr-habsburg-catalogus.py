#!/usr/bin/env python3
"""OCR page images of the Habsburg "Catalogus librorum a Commissione Caes. Reg. Aulica prohibitorum"
(Vienna: Kaliwoda, 1774) — feasibility pilot 2026-12-22, READ-ONLY (no DB).

Source: Wienbibliothek im Rathaus, urn:nbn:at:AT-WBR-45513 (Public Domain Mark 1.0), 364 images.
  IIIF manifest  https://www.digital.wienbibliothek.at/i3f/v20/1444087/manifest
  page image     <canvas image service>/full/full/0/default.jpg   (1510x2518, native)
Their robots.txt allows /i3f/ and /content/, disallows /id/, /download/, /oai/ → fetch via IIIF only,
>= 1 s between requests. (The HLB Fulda copy of the same edition disallows all robots: do not fetch.)

The page is one column with a hanging indent, Fraktur and antiqua mixed inside single entries.
Two passes per page:
  A  deu_latf, native size, TSV  -> layout text (indent 0 = entry start, 2 = "— —" ditto entry,
                                    8 = continuation line), like scripts/ocr-hungary-mek.py
  B  Fraktur+deu_latf+fra, 2x    -> plain text, used only to cross-check the 4-digit years of pass A
Models: tessdata_best deu_latf, fra, script/Fraktur in a dir used as TESSDATA_PREFIX (+ a copy of
tesseract's configs/ dir so `tsv` is found).

  TESSDATA_PREFIX=data/source-research/habsburg-catalogus-1774/tessdata \
    python3 scripts/ocr-habsburg-catalogus.py

Resumable: per-page results are kept in ocr/ (delete that folder after changing run_a/run_b).
Input : data/source-research/habsburg-catalogus-1774/pages/c<canvas>.jpg   (gitignored)
Output: data/source-research/habsburg-catalogus-1774/ocr-a.txt, ocr-b.txt  (pages separated by form
        feed, each page starts with a line "@@ c<canvas>")
"""
import csv
import os
import re
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

DIR = Path('data/source-research/habsburg-catalogus-1774')
DASH = re.compile(r'^[\-—–=~_.“”"\'‘’,]*[\-—–=]{1,4}[“”"\'‘’]?\s*[\-—–=]{1,4}')  # "— —", OCR'd as "-- =-", "--“- =-" …


def run_a(jpg: Path, tmp: str) -> str:
    base = f'{tmp}/{jpg.stem}_a'
    subprocess.run(['tesseract', str(jpg), base, '-l', 'deu_latf', '--psm', '4', 'tsv'], check=True,
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    lines: dict[tuple[str, str, str], list[tuple[int, str]]] = {}
    tops: dict[tuple[str, str, str], list[int]] = {}
    with open(base + '.tsv', encoding='utf8', newline='') as fh:
        for r in csv.DictReader(fh, delimiter='\t', quoting=csv.QUOTE_NONE):
            if r['level'] == '5' and r['text'].strip():
                k = (r['block_num'], r['par_num'], r['line_num'])
                lines.setdefault(k, []).append((int(r['left']), r['text']))
                tops.setdefault(k, []).append(int(r['top']))
    rows = []
    for k, words in lines.items():
        words.sort()
        # a speck read as "-" / "." / "'" at the margin must not turn a continuation line into an entry start
        while len(words) > 1 and not re.search(r'[\w—–=-]{2}|\w', words[0][1]):
            words.pop(0)
        if len(words) > 1 and re.fullmatch(r'[-.,\'’‘:;*]', words[0][1]) and words[1][0] - words[0][0] > 45:
            words.pop(0)
        rows.append((sorted(tops[k])[len(tops[k]) // 2], words[0][0], ' '.join(t for _, t in words)))
    rows.sort()
    # drop the running head (ornament + page number: median word top < 130 on the 2518px page);
    # the catchword (bottom right) is dropped below
    body = [(top, left, text) for top, left, text in rows if top > 130]
    if not body:
        return ''
    lefts = sorted(left for _, left, _ in body)
    base_left = lefts[max(0, len(lefts) // 10)]  # robust left margin of entry starts
    out = []
    for i, (top, left, text) in enumerate(body):
        rel = left - base_left
        last = i == len(body) - 1
        if last and rel > 600 and len(text) < 12:  # catchword, bottom right
            continue
        if DASH.match(text) and rel < 60:
            out.append('  ' + text)
        elif rel < 32:
            out.append(text)
        else:
            out.append(' ' * 8 + text)
    return '\n'.join(out)


def run_b(jpg: Path, tmp: str) -> str:
    png = f'{tmp}/{jpg.stem}_2x.png'
    subprocess.run(['sips', '-s', 'format', 'png', '-Z', '5036', str(jpg), '--out', png], check=True,
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    base = f'{tmp}/{jpg.stem}_b'
    subprocess.run(['tesseract', png, base, '-l', 'Fraktur+deu_latf+fra', '--psm', '4'], check=True,
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    return Path(base + '.txt').read_text(encoding='utf8')


def cached(run, jpg: Path, kind: str, tmp: str) -> str:
    out = DIR / 'ocr' / f'{jpg.stem}.{kind}.txt'
    if not out.exists():
        text = run(jpg, tmp)
        part = out.with_suffix('.part')
        part.write_text(text, encoding='utf8')
        part.rename(out)
    return out.read_text(encoding='utf8')


def main() -> None:
    # optional argument: last canvas to process (useful while the download is still running)
    upto = int(sys.argv[1]) if len(sys.argv) > 1 else 10_000
    jpgs = [p for p in sorted((DIR / 'pages').glob('c*.jpg')) if int(p.stem[1:]) <= upto]
    (DIR / 'ocr').mkdir(exist_ok=True)
    os.environ['OMP_THREAD_LIMIT'] = '1'  # one core per tesseract process; we parallelise per page
    with tempfile.TemporaryDirectory() as tmp:
        with ThreadPoolExecutor(max_workers=6) as ex:
            a = list(ex.map(lambda p: cached(run_a, p, 'a', tmp), jpgs))
            b = list(ex.map(lambda p: cached(run_b, p, 'b', tmp), jpgs))
    (DIR / 'ocr-a.txt').write_text('\f'.join(f'@@ {p.stem}\n{t}' for p, t in zip(jpgs, a)), encoding='utf8')
    (DIR / 'ocr-b.txt').write_text('\f'.join(f'@@ {p.stem}\n{t}' for p, t in zip(jpgs, b)), encoding='utf8')
    print(len(jpgs), 'pages ->', DIR / 'ocr-a.txt', DIR / 'ocr-b.txt')


if __name__ == '__main__':
    if 'TESSDATA_PREFIX' not in os.environ:
        sys.exit('set TESSDATA_PREFIX (see header)')
    main()
