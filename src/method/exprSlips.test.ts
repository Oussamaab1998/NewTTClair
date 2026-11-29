/**
 * Every slip a step written with a letter can name (its `knownWrong` lines)
 * has its words as `mut.<id>`, for every method question of every exercise
 * and for their similar questions: the board names it, the words say it.
 * The words live in the shared slip library or, like the 3ème exercises'
 * slips, in the exercise's own misconceptions file: the loader joins the two,
 * and the board looks `mut.<id>` up in that joined map. A bare id (no
 * `mut.`) in the exercise's file is not found by the board.
 */
import { CATALOG } from '../app/exercises';
import type { MethodStep } from '../content/schema';
import { mutationLibrary } from './library';
import { buildGraphFor } from './templates';

const library = new Set((mutationLibrary() as { id: string }[]).map(m => m.id));

describe('slips of the lines written with a letter', () => {
  it('all have their words, in the library or in the exercise', () => {
    let seen = 0;
    const missing: string[] = [];
    for (const e of CATALOG) {
      const raw = e.raw as {
        parts: { groups: { steps: { kind: string }[] }[] }[];
      };
      const own = e.result.ok ? e.result.loaded.misconceptions : null;
      const methods = raw.parts
        .flatMap(p => p.groups.flatMap(g => g.steps))
        .filter(s => s.kind === 'method') as unknown as MethodStep[];
      for (const m of methods) {
        for (const g of [m.graph, ...(m.similar ?? []).map(s => s.graph)]) {
          let graph;
          try {
            graph = buildGraphFor(g, { inputs: {} });
          } catch {
            // An urn template needs its exercise's urn: it has no letter steps.
            continue;
          }
          for (const n of graph.nodes) {
            for (const w of n.expr?.knownWrong ?? []) {
              seen++;
              const id = `mut.${w.id}`;
              if (!library.has(id) && !own?.has(id)) {
                missing.push(`${e.id}: ${id}`);
              }
            }
          }
        }
      }
    }
    expect([...new Set(missing)]).toEqual([]);
    expect(seen).toBeGreaterThan(10);
  });
});
