/**
 * ProbabilityTree with a third level (docs/exercises/3S-SE-PROBABILITES-EX2.md,
 * «What is new» 8 and the mockup): three games won (G) or lost (P), 8 paths.
 * The schema, the model, the layout (full, compact, interactive) and the view.
 */
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import i18n from '../../i18n';
import { pathProbability } from '../../engine/tree';
import { theme } from '../../theme';
import { ComponentHost } from '../ComponentHost';
import type { ComponentEvent, ComponentSpec, JsonObject } from '../contract';
import { resolveSpec } from '../registry';
import {
  MAX_DEEP_TREE_PATHS,
  ProbabilityTreePropsSchema,
  engineTree,
  treeDepth,
} from './schemas';
import { treeLayout, type Box, type TreeLayout } from './treeLayout';
import {
  allEdges,
  describeTree,
  leafIds,
  pathLatex,
  pathName,
  pathOf,
  showsPathNames,
} from './treeModel';

const T = theme.tree;

/** Three games: G (2/5) or P (3/5) each time; `over` changes a branch by its id. */
const games = (over: Record<string, JsonObject> = {}, top: JsonObject = {}): JsonObject => {
  const level = (prefix: string, depth: number): JsonObject[] =>
    (['g', 'p'] as const).map(x => {
      const id = prefix === '' ? x : `${prefix}.${x}`;
      return {
        id,
        latex: x.toUpperCase(),
        p: x === 'g' ? '2/5' : '3/5',
        ...over[id],
        ...(depth > 1 && { children: level(id, depth - 1) }),
      };
    });
  return { ...top, branches: level('', 3) };
};
const P = (raw: JsonObject) => ProbabilityTreePropsSchema.parse(raw);
const issues = (raw: unknown) => {
  const r = ProbabilityTreePropsSchema.safeParse(raw);
  return r.success ? [] : r.error.issues.map(i => `${i.path.join('.')}: ${i.message}`);
};
const LEAVES = ['g.g.g', 'g.g.p', 'g.p.g', 'g.p.p', 'p.g.g', 'p.g.p', 'p.p.g', 'p.p.p'];
const GGG = ['g', 'g.g', 'g.g.g'];

describe('a third level: the schema', () => {
  it('accepts children on a branch of the second level, and the engine reads every level', () => {
    const p = P(games());
    expect(treeDepth(p.branches)).toBe(3);
    expect(pathProbability(engineTree(p.branches), 'g.g.g')).toEqual([8, 125]);
    expect(pathProbability(engineTree(p.branches), 'g.p.p')).toEqual([18, 125]);
    expect(resolveSpec({ component: 'ProbabilityTree', props: games() }).ok).toBe(true);
  });

  it('checks the sum and the ids at the third level, with the path of the faulty node', () => {
    expect(issues(games({ 'g.p.g': { p: '1/5' } }))).toEqual([
      'branches.0.children.1.children: the branches leaving one node must add up to 1',
    ]);
    expect(issues(games({ 'p.p.p': { id: 'g.g.g' } }))).toEqual([
      'branches.1.children.1.children.1: duplicate branch id g.g.g',
    ]);
    expect(issues(games({ 'g.g.p': { show: 'found', p: undefined as never } }))).toEqual([
      'branches.0.children.0.children.1: a shown branch needs its probability',
    ]);
  });

  it('stops at three levels and at 8 paths', () => {
    const fourth = games({
      'g.g.g': {
        children: [
          { id: 'x', latex: 'X', p: '1/2' },
          { id: 'y', latex: 'Y', p: '1/2' },
        ],
      },
    });
    expect(issues(fourth).join(' ')).toMatch(/children/);
    const wide = {
      branches: ['a', 'b', 'c'].map(x => ({
        id: x,
        latex: x.toUpperCase(),
        children: ['e', 'f', 'g'].map(y => ({
          id: `${x}.${y}`,
          latex: y.toUpperCase(),
          children: [
            { id: `${x}.${y}.u`, latex: 'U' },
            { id: `${x}.${y}.v`, latex: 'V' },
          ],
        })),
      })),
    };
    expect(issues(wide)).toContain(
      `branches: a tree of three levels has at most ${MAX_DEEP_TREE_PATHS} paths`,
    );
  });

  it('counts mode: the counts of the third level are checked against their node', () => {
    const n: Record<string, number> = {
      g: 10, p: 15, 'g.g': 4, 'g.p': 6, 'p.g': 6, 'p.p': 9,
      'g.g.g': 2, 'g.g.p': 2, 'g.p.g': 3, 'g.p.p': 3, 'p.g.g': 3, 'p.g.p': 3, 'p.p.g': 4, 'p.p.p': 5,
    };
    const counted = (over: Record<string, number>) =>
      games(
        Object.fromEntries(Object.entries({ ...n, ...over }).map(([id, count]) => [id, { count }])),
        { rootCount: 25 },
      );
    expect(issues(counted({}))).toEqual([]);
    expect(issues(counted({ 'g.g.g': 3 }))).toEqual([
      'branches.0.children.0.children: the counts (5) exceed the 4 they are taken from',
    ]);
    expect(issues(counted({ 'p.p.p': 4 }))).toEqual([
      'branches.1.children.1.children: the counts add up to 8, not 9',
    ]);
  });
});

describe('a third level: the model', () => {
  const p = P(games());

  it('walks every level in reading order, and the paths top to bottom', () => {
    expect(allEdges(p)).toHaveLength(14);
    expect(allEdges(p).slice(0, 4).map(e => e.id)).toEqual(['g', 'g.g', 'g.g.g', 'g.g.p']);
    expect(leafIds(p)).toEqual(LEAVES);
    expect(pathOf(p, 'g.p.g')?.map(e => e.id)).toEqual(['g', 'g.p', 'g.p.g']);
  });

  it('writes a path as its three values with a times sign, never the product', () => {
    expect(pathLatex(p, 'g.g.g')).toBe('\\frac{2}{5} \\times \\frac{2}{5} \\times \\frac{2}{5}');
  });

  it('names a path by its labels (GGP), not when a label is under a bar', () => {
    expect(LEAVES.map(id => pathName(p, id))).toEqual([
      'GGG', 'GGP', 'GPG', 'GPP', 'PGG', 'PGP', 'PPG', 'PPP',
    ]);
    const barred = P(games({ 'g.g': { latex: '\\overline{G}' } }));
    expect(pathName(barred, 'g.g.g')).toBeNull();
    expect(pathName(barred, 'p.g.g')).toBe('PGG');
    expect(pathName(p, 'nope')).toBeNull();
  });

  it('names its paths by default at three levels only; pathNames says otherwise', () => {
    expect(showsPathNames(p)).toBe(true);
    expect(showsPathNames(P(games({}, { pathNames: false })))).toBe(false);
    const two = P({
      branches: [
        { id: 'a', latex: 'A', p: '1/2', children: [{ id: 'a.f', latex: 'F', p: '1/2' }, { id: 'a.g', latex: 'G', p: '1/2' }] },
        { id: 'b', latex: 'B', p: '1/2' },
      ],
    });
    expect(showsPathNames(two)).toBe(false);
    expect(showsPathNames({ ...two, pathNames: true })).toBe(true);
  });

  it('says each branch after the way there, and the name of each path', () => {
    const said = describeTree(P(games({}, { mark: GGG })), i18n.getFixedT('fr'));
    expect(said).toContain('Après G, G, branche G : 2/5. Issue GGG. C\'est l\'étape en cours.');
    expect(said).toContain('Après P, branche P : 3/5.');
    expect(said.match(/Issue /g)).toHaveLength(8);
  });
});

/** Two boxes overlap (a little air allowed). */
const overlaps = (a: Box, b: Box) =>
  a.x < b.x + b.w - 0.5 && b.x < a.x + a.w - 0.5 && a.y < b.y + b.h - 0.5 && b.y < a.y + a.h - 0.5;
const written = (l: TreeLayout): Box[] =>
  l.edges.flatMap(e => [e.label.box, ...(e.value ? [e.value.box] : []), ...(e.name ? [e.name.box] : [])]);

describe('a third level: the layout', () => {
  it('full size: 8 even rows, three levels, every value written, the names in one column', () => {
    for (const width of [320, 360, 402]) {
      const l = treeLayout(P(games()), width);
      expect(l.edges.map(e => e.level)).toEqual([1, 2, 3, 3, 2, 3, 3, 1, 2, 3, 3, 2, 3, 3]);
      expect(l.edges.filter(e => e.leaf).map(e => e.id)).toEqual(LEAVES);
      expect(l.rowHeight).toBe(T.rowMin);
      expect(l.height).toBe(8 * T.rowMin + 2 * T.padY);
      expect(l.edges.filter(e => e.value).length).toBe(14);
      const names = l.edges.flatMap(e => (e.name ? [e.name] : []));
      expect(names.map(n => n.text)).toEqual(['GGG', 'GGP', 'GPG', 'GPP', 'PGG', 'PGP', 'PPG', 'PPP']);
      expect(new Set(names.map(n => n.x)).size).toBe(1);
      // the names sit right of every label, and nothing is written past the width
      const labelsEnd = Math.max(...l.edges.map(e => e.label.box.x + e.label.box.w));
      expect(names[0]!.x).toBeGreaterThan(labelsEnd);
      for (const b of written(l)) {
        expect(b.x).toBeGreaterThanOrEqual(0);
        expect(b.x + b.w).toBeLessThanOrEqual(width);
      }
      // nothing written over anything else
      const all = written(l);
      for (let i = 0; i < all.length; i++) {
        for (let j = i + 1; j < all.length; j++) {
          expect(overlaps(all[i]!, all[j]!)).toBe(false);
        }
      }
    }
  });

  it('the step card: short rows, a value on the marked branches only, the marked path named in bold', () => {
    const l = treeLayout(P(games({}, { compact: true, mark: GGG })), 320);
    expect(l.rowHeight).toBe(T.compactDeepRow);
    expect(l.height).toBe(8 * T.compactDeepRow + 2 * T.padY);
    expect(l.edges.filter(e => e.value).map(e => e.id)).toEqual(GGG);
    expect(l.edges.filter(e => e.head).map(e => e.id)).toEqual(GGG);
    expect(l.edges.filter(e => e.name?.bold).map(e => e.id)).toEqual(['g.g.g']);
    expect(l.edges.filter(e => e.name).length).toBe(8);
    // the "?" asked for is written even off the marked branches
    const asked = treeLayout(
      P(games({ 'p.p': { show: 'hidden' } }, { compact: true, mark: GGG, ask: 'p.p' })),
      320,
    );
    expect(asked.edges.filter(e => e.value).map(e => e.id)).toEqual([...GGG, 'p.p']);
    expect(asked.edges.find(e => e.id === 'p.p')!.value).toMatchObject({ kind: 'unknown', ask: true });
    const all = written(l);
    for (let i = 0; i < all.length; i++) {
      for (let j = i + 1; j < all.length; j++) {
        expect(overlaps(all[i]!, all[j]!)).toBe(false);
      }
    }
  });

  it('interactive: every row a touch target, the target reaching the name', () => {
    const l = treeLayout(P(games()), 360, { minRow: theme.size.touch, leafSlot: theme.size.touch });
    expect(l.rowHeight).toBe(theme.size.touch);
    for (const e of l.edges.filter(x => x.leaf)) {
      expect(e.row.h).toBeGreaterThanOrEqual(theme.size.touch);
      expect(e.row.x + e.row.w).toBeGreaterThanOrEqual(e.name!.box.x + e.name!.box.w);
    }
  });

  it('without names: no name column', () => {
    const l = treeLayout(P(games({}, { pathNames: false })), 320);
    expect(l.edges.some(e => e.name)).toBe(false);
  });
});

async function host(spec: ComponentSpec, mode: 'interactive' | 'readonly' = 'readonly') {
  const events: ComponentEvent[] = [];
  const errors: unknown[] = [];
  await render(
    <ComponentHost
      spec={spec}
      defaultInstanceId="t3"
      mode={mode}
      onEvent={e => events.push(e)}
      onError={(...a) => errors.push(a)}
    />,
  );
  return { events, errors };
}
const drawn = (testID: string): string =>
  screen.getByTestId(testID).props.children.props.children;

describe('a third level: the view', () => {
  it('draws the 14 branches and the 8 names', async () => {
    const { errors, events } = await host({ component: 'ProbabilityTree', props: games() });
    expect(errors).toEqual([]);
    expect(events).toEqual([]);
    expect(screen.getAllByTestId(/^tree-edge-/)).toHaveLength(14);
    expect(screen.getAllByTestId(/^tree-name-/)).toHaveLength(8);
    expect(drawn('tree-name-g.p.p')).toBe('GPP');
  });

  it('on a step card: marked branches thick with an arrowhead, their values only, the name in bold', async () => {
    await host({ component: 'ProbabilityTree', props: games({}, { compact: true, mark: GGG }) });
    expect(screen.getAllByTestId(/^tree-mark-/).map(n => n.props.testID)).toEqual(GGG.map(id => `tree-mark-${id}`));
    expect(screen.getAllByTestId(/^tree-value-/).map(n => n.props.testID)).toEqual(GGG.map(id => `tree-value-${id}`));
    expect(screen.getByTestId('tree-name-g.g.g').props.font.fontWeight).toBe(theme.font.weight.bold);
    expect(screen.getByTestId('tree-name-p.p.p').props.font.fontWeight).toBeUndefined();
  });

  it('interactive: a tap writes the three values of the path; every path looked at is explored', async () => {
    const { events } = await host({ component: 'ProbabilityTree', props: games() }, 'interactive');
    for (const id of LEAVES) {
      await fireEvent.press(screen.getByTestId(`tree-leaf-${id}`));
    }
    const first = events.find(e => e.name === 'path_selected')!;
    expect(first.payload).toMatchObject({ leaf: 'g.g.g', path: GGG, known: true });
    expect(events.filter(e => e.name === 'explored')).toHaveLength(1);
    expect(events.find(e => e.name === 'finding')!.payload).toMatchObject({
      numbers: { leaves: '8', known: '8' },
    });
  });
});
