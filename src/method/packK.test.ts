/**
 * Pack K templates (`ar_lines`): the graph of each kind of step, the engine's
 * model line finishing its own step, content mistakes refused at build, the
 * pad, the slips library, and the drawing of the lines.
 */
import arithLibrary from '../content/methodMutations.arith.misconceptions.json';
import { padLayers } from '../lesson/worksheet/keys';
import { ARITH_LINE_SLIPS } from './arithLine';
import { judgeExprLine } from './exprLine';
import { graphNotationOf, notationOf } from './graph';
import { lineLatex } from './lineChain';
import './library';
import { buildGraphFor } from './templates';

const ctx = { inputs: {} };
const g = (steps: unknown[], cards = ['idea', 'step1', 'step2', 'step3', 'conclude']) =>
  buildGraphFor({ template: 'ar_lines', args: { cards, steps } }, ctx);
const node = (steps: unknown[], card = 'step1') => g(steps).nodes.find(n => n.planCard === card)!;
const judge = (steps: unknown[], raw: string, earlier: string[] = []) => judgeExprLine(node(steps).expr!, earlier, raw);
const ok = { kind: 'accepted', final: true, jumped: false };

describe('ar_lines: 3s-discret-ari-1', () => {
  it('builds every step from the operation, never from a written answer', () => {
    const graph = g([
      { card: 'step1', kind: 'division', a: 2024, b: 17 },
      { card: 'step2', kind: 'euclid', a: 1386, b: 588 },
      { card: 'step3', kind: 'gcd', a: 1386, b: 588 },
    ]);
    expect(graph.nodes.map(n => n.expr!.goals[0])).toEqual([
      '2024=17*119+1',
      '1386=588*2+210 ; 588=210*2+168 ; 210=168*1+42 ; 168=42*4+0',
      'PGCD(1386;588)=42',
    ]);
    expect(graph.nodes.find(n => n.planCard === 'step3')!.role).toBe('result');
  });
  it('adds the pack slips of a PGCD and a PPCM', () => {
    expect(judge([{ card: 'step1', kind: 'gcd', a: 1386, b: 588 }], '19404')).toMatchObject({ slip: 'ar_gcd_lcm_swap' });
    expect(judge([{ card: 'step1', kind: 'lcm', a: 12, b: 18 }], 'PPCM(12;18)=216')).toMatchObject({ slip: 'ar_lcm_product' });
    expect(judge([{ card: 'step1', kind: 'lcm', a: 1386, b: 588 }], '1386\u2228588=19404')).toEqual(ok);
    expect(judge([{ card: 'step1', kind: 'lcm', a: 1386, b: 588 }], 'PPCM(1386;588)=(1386*588)/(42)=19404')).toEqual(ok);
  });
  it('the divisors, the common divisors, a fraction', () => {
    expect(judge([{ card: 'step1', kind: 'divisors', n: 42 }], 'D(42)={1;2;3;6;7;14;21;42}')).toEqual(ok);
    expect(judge([{ card: 'step1', kind: 'common_divisors', a: 1386, b: 588 }], '{1;2;3;6;7;14;21;42}')).toEqual(ok);
    const f = [{ card: 'step1', kind: 'fraction', p: 588, q: 1386 }];
    expect(judge(f, '588/1386=(42*14)/(42*33)=14/33')).toEqual(ok);
    expect(judge(f, '588/1386=294/693')).toEqual({ kind: 'accepted', final: false, jumped: false });
    expect(judge(f, '588/1386=14/31')).toMatchObject({ kind: 'mismatch' });
  });
  it('n = 6q + 5: the rest of n² by 6 from the engine', () => {
    const s = [
      {
        card: 'step1',
        kind: 'identity',
        letters: [{ name: 'q' }, { name: 'n', is: '6q+5' }],
        ref: 'n^2',
        mult: 6,
        goal: '6(6q^2+10q+4)+1',
      },
    ];
    expect(node(s).expr!.arith).toMatchObject({ rest: 1 });
    expect(judge(s, 'n^(2)=36q^(2)+60q+25=6(6q^(2)+10q+4)+1')).toEqual(ok);
    expect(() => g([{ ...s[0], goal: '6(6q^2+10q+3)+7' }])).toThrow(/does not finish/);
  });
});

describe('ar_lines: residues, Bézout and (E)', () => {
  it('a residue computed by the engine, the same for every n', () => {
    const s = [{ card: 'step1', kind: 'residue', ref: '2^(3n+2)+3', modulus: 7, letters: [{ name: 'n' }] }];
    expect(node(s).expr!.arith).toMatchObject({ target: 0 });
    expect(() => g([{ card: 'step1', kind: 'residue', ref: '2^n', modulus: 7, letters: [{ name: 'n' }] }])).toThrow(/changes/);
    expect(() => g([{ card: 'step1', kind: 'divides', d: 5, ref: '2^(3n+2)+3', letters: [{ name: 'n' }] }])).toThrow(/changes|does not divide/);
  });
  it('a case of a residue table: n \u2261 2 [5]', () => {
    const s = [{ card: 'step1', kind: 'residue', ref: 'n^2+n', modulus: 5, letters: [{ name: 'n', residue: 2, modulus: 5 }] }];
    expect(judge(s, 'n^(2)+n\u22612^(2)+2\u22611[5]')).toEqual(ok);
  });
  it('residues solving ax \u2261 b, and a table on ArithBoards', () => {
    const s = [{ card: 'step1', kind: 'residues', letter: 'k', modulus: 3, zero: '4+17k' }];
    expect(node(s).expr!.arith).toMatchObject({ target: [1] });
    const t = [{ card: 'step1', kind: 'table', expr: 'x^(2)', modulus: 5 }];
    expect(notationOf(node(t))).toEqual({ arithBoard: { board: 'residues', letter: 'x', expr: 'x^(2)', modulus: 5, task: true, reveal: false } });
    expect(judge(t, 'residues(x^(2);5)=0;1;4;4;1')).toEqual(ok);
    expect(judge(t, 'residues(x^(2);5)=0;1;4;3;1')).toMatchObject({ kind: 'wrong' });
  });
  it('Bézout, the solutions of (E) and a window', () => {
    expect(node([{ card: 'step1', kind: 'bezout', a: 17, b: -12 }]).expr!.goals[0]).toBe('1=5*17-7*12');
    expect(node([{ card: 'step1', kind: 'solutions', a: 17, b: -12, c: 3 }]).expr!.goals[0]).toBe('S={(3-12k;4-17k),k\u2208\u2124}');
    const w = [{ card: 'step1', kind: 'couples', a: 17, b: -12, c: 3, xMin: 0, xMax: 50 }];
    expect(node(w).expr!.goals[0]).toBe('S={(3;4);(15;21);(27;38);(39;55)}');
  });
  it('refuses a known wrong line that is right', () => {
    expect(() => g([{ card: 'step1', kind: 'gcd', a: 12, b: 18, knownWrong: [{ expr: '6', id: 'x' }] }])).toThrow(/is right/);
  });
});

describe('the pad and the drawing', () => {
  it('shows only the keys the judge reads', () => {
    const n = node([{ card: 'step1', kind: 'residue', ref: '2^(2026)', modulus: 7 }]);
    const nt = notationOf(n)!;
    expect(nt).toEqual({ arith: { congruence: true } });
    const rows = padLayers({ notation: nt }).flatMap(l => l.rows.flat());
    expect(rows).toEqual(expect.arrayContaining(['\u2261', '[', ']', 'pow']));
    expect(rows).not.toContain('pgcd');
    const v = graphNotationOf(g([{ card: 'step1', kind: 'gcd', a: 4, b: 6 }, { card: 'step2', kind: 'divisors', n: 12 }]))!;
    expect(v.arith).toMatchObject({ gcd: true, sets: true });
  });
  it('draws congruences, PGCD and the residue table', () => {
    expect(lineLatex('2^(2026)\u22612[7]')).toBe('2^{2026} \\equiv 2\\ [7]');
    expect(lineLatex('PGCD(1386;588)=42')).toBe('\\mathrm{PGCD}(1386\\,;588) = 42');
    expect(lineLatex('residues(x^(2);5)=0;1;4;4;1')).toBe('x = 0\\,;1\\,;2\\,;3\\,;4 \\to x^{2} \\equiv 0\\,;1\\,;4\\,;4\\,;1\\ [5]');
    // A pack F angle line keeps its own drawing.
    expect(lineLatex('29\u03C0/3\u2261-\u03C0/3[2\u03C0]')).not.toContain('\\ [');
  });
  it('every slip the judge names is in the library, twinned and unreviewed', () => {
    const ids = new Set((arithLibrary as { id: string }[]).map(m => m.id));
    for (const s of [...ARITH_LINE_SLIPS, 'ar_gcd_lcm_swap', 'ar_lcm_product']) {
      expect(ids.has(`mut.${s}`)).toBe(true);
    }
    for (const m of arithLibrary as { feedback: { ar: unknown[]; simple: string }; trust: { reviewed: boolean } }[]) {
      expect(m.feedback.simple.length).toBeGreaterThan(0);
      expect(m.trust.reviewed).toBe(false);
    }
  });
});
