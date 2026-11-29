/**
 * A read step asks him to find, in the exam's sentence, the word that says
 * what to do. Its header, its prompt and its hints before the last never name
 * that word, in derja or in their French twin (D114). Writing the class words
 * in French made it easy to give it away: «Ensuite : l'espérance» above
 * « Calculer l'espérance… », where the word to tap was « espérance »
 * (2026-11-28). The last hint names it on purpose.
 */
import { CATALOG } from '../app/exercises';

interface RichLike {
  ar?: unknown;
  simple?: unknown;
}

interface ReadLike {
  targets?: { token: string }[];
  header?: Record<string, RichLike>;
  prompt?: RichLike;
  hints?: RichLike[];
}

/** The words of a sentence: its derja runs and its French twin. */
function textOf(r: RichLike | undefined): string {
  if (!r) {
    return '';
  }
  const runs = Array.isArray(r.ar)
    ? (r.ar as Record<string, unknown>[])
        .map(x =>
          typeof x.fr === 'string'
            ? x.fr
            : typeof x.ar === 'string'
            ? x.ar
            : '',
        )
        .join(' ')
    : typeof r.ar === 'string'
    ? r.ar
    : '';
  return `${runs} ${typeof r.simple === 'string' ? r.simple : ''}`;
}

const plain = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

/** Every read step of an exercise's content, with where it is. */
function readSteps(raw: unknown): { at: string; read: ReadLike }[] {
  const out: { at: string; read: ReadLike }[] = [];
  const parts = (raw as { parts?: unknown[] }).parts ?? [];
  for (const p of parts as {
    id: string;
    groups?: { steps?: { id: string; read?: ReadLike }[] }[];
  }[]) {
    for (const g of p.groups ?? []) {
      for (const s of g.steps ?? []) {
        if (s.read) {
          out.push({ at: `${p.id}/${s.id}`, read: s.read });
        }
      }
    }
  }
  return out;
}

it('no read step names the word he has to find before its last hint', () => {
  const leaks: string[] = [];
  let checked = 0;
  for (const e of CATALOG) {
    for (const { at, read } of readSteps(e.raw)) {
      checked += 1;
      const early: [string, RichLike | undefined][] = [
        ...Object.entries(read.header ?? {}).map(
          ([k, v]) => [`header.${k}`, v] as [string, RichLike],
        ),
        ['prompt', read.prompt],
        ...(read.hints ?? [])
          .slice(0, -1)
          .map((h, i) => [`hint ${i + 1}`, h] as [string, RichLike]),
      ];
      for (const { token } of read.targets ?? []) {
        // Short tokens («de», «f») are inside every sentence.
        if (token.length < 4) {
          continue;
        }
        for (const [where, r] of early) {
          if (plain(textOf(r)).includes(plain(token))) {
            leaks.push(`${e.id} ${at}: «${token}» in ${where}`);
          }
        }
      }
    }
  }
  expect(checked).toBeGreaterThan(20);
  expect(leaks).toEqual([]);
});
