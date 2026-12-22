/**
 * Habsburg Catalogus 1774 — vision-model transcription of page images (PILOT 2026-12-22, READ-ONLY, no DB).
 * Alternative to scripts/ocr-habsburg-catalogus.py (tesseract), writing the same layout format, so
 * build-habsburg-catalogus-stage0.ts can parse either. Images are the public-domain Wienbibliothek scans.
 *
 *   npx tsx --env-file=.env.local scripts/transcribe-habsburg-catalogus-llm.ts --pages=18,60,143,311
 *
 * Resumable: each page is checkpointed in llm-<model>/c<canvas>.json; reruns only do missing pages.
 * Output: data/source-research/habsburg-catalogus-1774/llm-<model>.txt (gitignored). A line starting
 * "…" is the tail of the previous page's last entry; build-habsburg-catalogus-stage0.ts rejoins it.
 */
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs'
import OpenAI from 'openai'
import { GoogleGenAI } from '@google/genai'
import { flagValue } from './lib/cli'
import { OPENAI_STRONG } from '../src/lib/llm-models'

const DIR = 'data/source-research/habsburg-catalogus-1774'
const MODEL = flagValue('model') ?? OPENAI_STRONG
const only = flagValue('pages')?.split(',').map((n) => `c${n.trim().padStart(3, '0')}`)

const PROMPT = `This is one page of an 18th-century printed catalogue of prohibited books (Vienna, 1774), set in a mix of Fraktur and roman type, in German, Latin, French, Italian and English.

Transcribe it diplomatically, exactly as printed. Do not correct, modernise, translate or complete anything; keep the printed spelling. Only normalise the long s (ſ) to s. If a character is unreadable write [?].

Output format, plain text only:
- one line per catalogue entry (join the entry's wrapped lines into one line, and join words hyphenated at a line end);
- an entry that begins with the ditto dashes starts with "— — ";
- omit the running head, the page number, the catchword at the bottom right and printer's signature marks;
- if the page starts with the tail of an entry from the previous page (an indented line with no entry start), output that tail as a line beginning with "… ".`

async function transcribe(jpg: Buffer): Promise<{ text: string; input: number; output: number }> {
  const b64 = jpg.toString('base64')
  if (MODEL.startsWith('gemini')) {
    const ai = new GoogleGenAI({ apiKey: process.env.GOOGLE_AI_API_KEY! })
    const r = await ai.models.generateContent({
      model: MODEL,
      contents: [{ role: 'user', parts: [{ inlineData: { mimeType: 'image/jpeg', data: b64 } }, { text: PROMPT }] }],
    })
    const u = r.usageMetadata
    return { text: r.text ?? '', input: u?.promptTokenCount ?? 0, output: (u?.candidatesTokenCount ?? 0) + (u?.thoughtsTokenCount ?? 0) }
  }
  const openai = new OpenAI()
  const r = await openai.chat.completions.create({
    model: MODEL,
    reasoning_effort: 'none',
    messages: [{ role: 'user', content: [{ type: 'text', text: PROMPT }, { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${b64}`, detail: 'high' } }] }],
  })
  return { text: r.choices[0]?.message.content ?? '', input: r.usage?.prompt_tokens ?? 0, output: r.usage?.completion_tokens ?? 0 }
}

async function main() {
  const pages = readdirSync(`${DIR}/pages`).filter((f) => f.endsWith('.jpg')).map((f) => f.slice(0, -4)).filter((p) => !only || only.includes(p)).sort()
  const cache = `${DIR}/llm-${MODEL}`
  mkdirSync(cache, { recursive: true })
  const todo = pages.filter((p) => !existsSync(`${cache}/${p}.json`))
  console.log(`${pages.length} pages, ${todo.length} to transcribe`)
  let next = 0
  let done = 0
  const failed: string[] = []
  async function worker() {
    while (next < todo.length && failed.length < 8) {
      const p = todo[next++]
      for (let attempt = 1; ; attempt++) {
        try {
          const r = await transcribe(readFileSync(`${DIR}/pages/${p}.jpg`))
          if (!r.text.trim()) throw new Error('empty answer')
          writeFileSync(`${cache}/${p}.json`, JSON.stringify(r))
          if (++done % 25 === 0) console.log(`… ${done}/${todo.length}`)
          break
        } catch (e) {
          const status = (e as { status?: number }).status
          if (attempt < 4 && (!status || status === 429 || status >= 500)) {
            await new Promise((res) => setTimeout(res, 5000 * attempt * attempt))
            continue
          }
          failed.push(p)
          console.log(`${p} failed: ${status ?? ''} ${(e as Error).message.slice(0, 200)}`)
          break
        }
      }
    }
  }
  await Promise.all(Array.from({ length: 6 }, worker))

  const out: string[] = []
  let input = 0
  let output = 0
  let missing = 0
  for (const p of pages) {
    if (!existsSync(`${cache}/${p}.json`)) { missing++; continue }
    const r = JSON.parse(readFileSync(`${cache}/${p}.json`, 'utf8')) as { text: string; input: number; output: number }
    input += r.input
    output += r.output
    const lines = r.text.replace(/^```\w*\n?|```$/gm, '').split('\n').map((l) => l.trim()).filter(Boolean)
    out.push(`@@ ${p}\n${lines.map((l) => (/^[—–-]\s?[—–-]/.test(l) ? `  ${l}` : l)).join('\n')}`)
  }
  const file = `${DIR}/llm-${MODEL}.txt`
  writeFileSync(file, out.join('\f'))
  console.log(`${out.length}/${pages.length} pages · ${input} input + ${output} output tokens → ${file}`)
  if (missing) process.exitCode = 1
}

void main()
