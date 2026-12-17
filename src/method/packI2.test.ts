/**
 * Pack I2 (docs/content/PACK_I2_PLAN.md): the space reason cards bound to a
 * solid (`reasons: [{ card, bind }]` in `tpl.space`), and the pilot 2s-par-1
 * «Droites et plans parallèles dans un cube», part by part, through the
 * board's own judge (`evaluateLine`). The build refuses a card whose
 * condition or conclusion is false on the cube, so each part below proves
 * that the theorem the student picks applies there.
 */
import { buildGraphFor } from './templates';
import { evaluateLine } from './frame';
import type { Graph } from './graph';
import { mutationsFor } from './mutations';
import './library';

const build = (template: string, args: object): Graph => buildGraphFor({ template, args: args as never }, { inputs: {} });

function play(g: Graph, card: string, lines: string[]): string[] {
  const table = mutationsFor(g);
  const accepted: string[] = [];
  const credited = new Set<string>();
  return lines.map(raw => {
    const o = evaluateLine({ raw, graph: g, table, card, credited, accepted }).outcome;
    if (o.kind === 'support' || o.kind === 'credit') {
      accepted.push(raw);
    }
    if (o.kind === 'credit') {
      credited.add(o.node.id);
    }
    const code = o.kind === 'mutation' ? o.id : o.kind === 'mismatch' ? String(o.at) : undefined;
    return code ? `${o.kind}:${code}` : o.kind;
  });
}

/** The cube of 2s-par-1 and every point of the exercise (each part shows its own). */
export const PAR1 = {
  solid: { kind: 'cube' },
  points: [
    { id: 'I', mid: ['A', 'B'] },
    { id: 'J', mid: ['A', 'D'] },
    { id: 'K', mid: ['A', 'E'] },
    { id: 'X', along: ['A', 'B'], k: 2 },
    { id: 'U', centre: ['A', 'D', 'H', 'E'] },
    { id: 'V', centre: ['B', 'C', 'G', 'F'] },
    // The second point of δ = (ABC) ∩ (CFH): C + →BD (the engine's, never shown).
    { id: 'W', combo: { from: 'C', terms: [[1, 'B', 'D']] }, hidden: true },
  ],
};
const CUBE8 = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

type Part = { show: string[]; claims: object[]; reasons: object[]; lines: string[][]; wrong: [string, string][] };

/** The pilot's parts: his claim lines per card, the bound cards, a known wrong line per part. */
export const PAR1_PARTS: Record<string, Part> = {
  p1Q1a: {
    show: [...CUBE8, 'I', 'J', 'K'],
    claims: [{ claim: '(IJ) // (BD)', knownWrong: [{ claim: '(IJ) // (BC)', id: 'p1_milieux_cote' }] }, { claim: '(IK) // (BE)' }],
    reasons: [
      { card: 'gl.droite-milieux', bind: { A: 'A', B: 'B', C: 'D', M: 'I', N: 'J' } },
      { card: 'gl.droite-milieux', bind: { A: 'A', B: 'B', C: 'E', M: 'I', N: 'K' } },
    ],
    lines: [['(IJ) // (BD)'], ['(IK) // (BE)']],
    wrong: [['claim', '(IJ) // (BC)']],
  },
  p1Q1b: {
    show: [...CUBE8, 'I', 'J', 'K'],
    claims: [{ claim: '(IJK) // (BDE)', knownWrong: [{ claim: '(IJK) // (ABC)', id: 'p1_plan_face' }] }],
    reasons: [{ card: 'es.plans-paralleles-secantes', bind: { A: 'I', B: 'J', C: 'K', D: 'B', E: 'D', F: 'E' } }],
    lines: [['(IJK) // (BDE)']],
    wrong: [['claim', '(IJK) // (ABC)']],
  },
  p1Q2a: {
    show: CUBE8,
    claims: [
      { claim: '(BF) // (DH)' },
      { claim: 'BFHD parallélogramme', knownWrong: [{ claim: 'BFDH parallélogramme', id: 'p1_ordre_sommets' }] },
      { claim: '(BD) // (FH)' },
    ],
    reasons: [
      { card: 'es.paralleles-transitivite', bind: { A: 'B', B: 'F', C: 'A', D: 'E', E: 'D', F: 'H' } },
      { card: 'es.paralleles-coplanaires', bind: { A: 'B', B: 'F', C: 'D', D: 'H' } },
      { card: 'gl.parallelogramme-cotes-egaux', bind: { A: 'B', B: 'F', C: 'H', D: 'D' } },
      { card: 'gl.parallelogramme-proprietes', bind: { A: 'B', B: 'F', C: 'H', D: 'D' } },
    ],
    lines: [['(BF) // (DH)'], ['BFHD parallélogramme'], ['(BD) // (FH)']],
    wrong: [['claim2', 'BFDH parallélogramme']],
  },
  p1Q2b: {
    show: CUBE8,
    claims: [
      { claim: '(BC) // (EH)' },
      { claim: 'BCHE parallélogramme', knownWrong: [{ claim: 'BCEH parallélogramme', id: 'p1_ordre_sommets' }] },
      { claim: '(BE) // (CH)' },
    ],
    reasons: [
      { card: 'es.paralleles-transitivite', bind: { A: 'B', B: 'C', C: 'A', D: 'D', E: 'E', F: 'H' } },
      { card: 'gl.parallelogramme-cotes-egaux', bind: { A: 'B', B: 'C', C: 'H', D: 'E' } },
      { card: 'gl.parallelogramme-proprietes', bind: { A: 'B', B: 'C', C: 'H', D: 'E' } },
    ],
    lines: [['(BC) // (EH)'], ['BCHE parallélogramme'], ['(BE) // (CH)']],
    wrong: [['claim2', 'BCEH parallélogramme']],
  },
  p1Q2c: {
    show: [...CUBE8, 'I', 'J', 'K'],
    claims: [{ claim: '(BDE) // (CFH)', knownWrong: [{ claim: '(BDE) // (CGH)', id: 'p1_plan_face' }] }, { claim: '(IJK) // (CFH)' }],
    reasons: [
      { card: 'es.plans-paralleles-secantes', bind: { A: 'B', B: 'D', C: 'E', D: 'H', E: 'F', F: 'C' } },
      { card: 'es.plans-paralleles-transitivite', bind: { A: 'I', B: 'J', C: 'K', D: 'B', E: 'D', F: 'E', G: 'C', H: 'F', I: 'H' } },
    ],
    lines: [['(BDE) // (CFH)'], ['(IJK) // (CFH)']],
    wrong: [['claim', '(BDE) // (CGH)']],
  },
  p1Q3a: {
    show: [...CUBE8, 'I', 'J', 'K'],
    claims: [{ claim: '(JK) // (CFH)', knownWrong: [{ claim: '(JK) // (FH)', id: 'p1_droite_plan' }] }],
    reasons: [{ card: 'es.plans-paralleles-droite', bind: { A: 'I', B: 'J', C: 'K', D: 'C', E: 'F', F: 'H', M: 'J', N: 'K' } }],
    lines: [['(JK) // (CFH)']],
    wrong: [['claim', '(JK) // (FH)']],
  },
  p1Q3b: {
    show: CUBE8,
    claims: [{ claim: '(ABC) ∩ (BDE) = (BD)', knownWrong: [{ claim: '(ABC) ∩ (BDE) = (BE)', id: 'p1_intersection' }] }],
    reasons: [
      { card: 'es.deux-points-communs', bind: { A: 'A', B: 'B', C: 'C', D: 'B', E: 'D', F: 'E', M: 'B', N: 'D' } },
      {
        card: 'es.plan-coupe-paralleles',
        bind: { A: 'B', B: 'D', C: 'E', D: 'C', E: 'F', F: 'H', P: 'A', Q: 'B', R: 'C', M: 'B', N: 'D', K: 'C', L: 'W' },
      },
    ],
    lines: [['(ABC) ∩ (BDE) = (BD)']],
    wrong: [['claim', '(ABC) ∩ (BDE) = (BE)']],
  },
  p1Q3c: {
    show: [...CUBE8, 'X'],
    claims: [
      { claim: 'BDCX parallélogramme' },
      { claim: 'B milieu de [AX]', knownWrong: [{ claim: 'X milieu de [AB]', id: 'p1_milieu' }] },
      { claim: '(AB) ∩ (CFH) = {X}', knownWrong: [{ claim: '(AB) ∩ (CFH) = {B}', id: 'p1_perce' }] },
    ],
    reasons: [
      { card: 'gl.parallelogramme-cotes', bind: { A: 'B', B: 'D', C: 'C', D: 'X' } },
      { card: 'es.droite-perce-plan', bind: { M: 'A', N: 'B', A: 'C', B: 'X', C: 'F', K: 'X' } },
    ],
    lines: [['BDCX parallélogramme'], ['B milieu de [AX]'], ['(AB) ∩ (CFH) = {X}']],
    wrong: [
      ['claim2', 'X milieu de [AB]'],
      ['claim3', '(AB) ∩ (CFH) = {B}'],
    ],
  },
  p1Q4a: {
    show: CUBE8,
    claims: [{ claim: '(AB) // (HG)' }, { claim: 'A, B, G, H coplanaires', knownWrong: [{ claim: 'A, B, G, E coplanaires', id: 'p1_coplanaires' }] }, { claim: 'C, D, E, F coplanaires' }],
    reasons: [
      { card: 'es.paralleles-transitivite', bind: { A: 'A', B: 'B', C: 'D', D: 'C', E: 'H', F: 'G' } },
      { card: 'es.paralleles-coplanaires', bind: { A: 'A', B: 'B', C: 'H', D: 'G' } },
      { card: 'es.paralleles-coplanaires', bind: { A: 'D', B: 'C', C: 'E', D: 'F' } },
    ],
    lines: [['(AB) // (HG)'], ['A, B, G, H coplanaires'], ['C, D, E, F coplanaires']],
    wrong: [['claim2', 'A, B, G, E coplanaires']],
  },
  p1Q4b: {
    show: [...CUBE8, 'U', 'V'],
    claims: [{ claim: 'U ∈ (ABG)', knownWrong: [{ claim: 'U ∈ (ABC)', id: 'p1_point_plan' }] }, { claim: 'U ∈ (CDE)' }],
    reasons: [
      { card: 'es.point-droite-plan', bind: { M: 'U', A: 'A', B: 'H', P: 'A', Q: 'B', R: 'G' } },
      { card: 'es.point-droite-plan', bind: { M: 'U', A: 'D', B: 'E', P: 'C', Q: 'D', R: 'E' } },
    ],
    lines: [['U ∈ (ABG)'], ['U ∈ (CDE)']],
    wrong: [['claim', 'U ∈ (ABC)']],
  },
  p1Q4b2: {
    show: [...CUBE8, 'U', 'V'],
    claims: [{ claim: 'V ∈ (ABG)', knownWrong: [{ claim: 'V ∈ (ABC)', id: 'p1_point_plan' }] }, { claim: 'V ∈ (CDE)' }],
    reasons: [
      { card: 'es.point-droite-plan', bind: { M: 'V', A: 'B', B: 'G', P: 'A', Q: 'B', R: 'G' } },
      { card: 'es.point-droite-plan', bind: { M: 'V', A: 'C', B: 'F', P: 'C', Q: 'D', R: 'E' } },
    ],
    lines: [['V ∈ (ABG)'], ['V ∈ (CDE)']],
    wrong: [['claim', 'V ∈ (ABC)']],
  },
  p1Q4c: {
    show: [...CUBE8, 'U', 'V'],
    claims: [
      { claim: '(ABG) et (CDE) distincts' },
      { claim: '(ABG) ∩ (CDE) = (UV)' },
      { claim: '(UV) // (AB)', knownWrong: [{ claim: '(UV) // (AE)', id: 'p1_toit' }] },
    ],
    reasons: [
      { card: 'es.deux-points-communs', bind: { A: 'A', B: 'B', C: 'G', D: 'C', E: 'D', F: 'E', M: 'U', N: 'V' } },
      { card: 'es.toit', bind: { A: 'A', B: 'B', C: 'C', D: 'D', E: 'G', F: 'E', M: 'U', N: 'V' } },
    ],
    lines: [['(ABG) et (CDE) distincts'], ['(ABG) ∩ (CDE) = (UV)'], ['(UV) // (AB)']],
    wrong: [['claim3', '(UV) // (AE)']],
  },
};

const CARDS = ['claim', 'claim2', 'claim3'] as const;

describe('the pilot 2s-par-1 on the board, part by part', () => {
  it.each(Object.entries(PAR1_PARTS))('%s: every card bound applies, every line is credited', (_id, p) => {
    const g = build('sp_claims', { ...PAR1, show: p.show, claims: p.claims, reasons: p.reasons });
    p.lines.forEach((lines, k) => {
      expect(play(g, CARDS[k]!, lines)).toEqual(lines.map(() => 'credit'));
    });
    for (const [card, line] of p.wrong) {
      expect(play(g, card, [line])[0]).not.toBe('credit');
    }
  });

  it('credits a claim written another way (order of the letters, ∥, the plane by other points)', () => {
    const p = PAR1_PARTS.p1Q1b!;
    const g = build('sp_claims', { ...PAR1, show: p.show, claims: p.claims, reasons: p.reasons });
    expect(play(g, 'claim', ['(BDE) ∥ (KJI)'])).toEqual(['credit']);
    const c = PAR1_PARTS.p1Q4c!;
    const h = build('sp_claims', { ...PAR1, show: c.show, claims: c.claims, reasons: c.reasons });
    expect(play(h, 'claim2', ['(CDE) ∩ (ABG) = (VU)'])).toEqual(['credit']);
  });
});

describe('tpl.space refuses a card that does not apply', () => {
  const p = PAR1_PARTS.p1Q1b!;
  const args = (reasons: object[]) => ({ ...PAR1, show: p.show, claims: p.claims, reasons });
  it('the toit bound to two lines that are not parallel', () => {
    expect(() => build('sp_claims', args([{ card: 'es.toit', bind: { A: 'A', B: 'B', C: 'C', D: 'G', E: 'E', F: 'H', M: 'U', N: 'V' } }]))).toThrow(
      /es\.toit does not apply here: its condition «\(AB\) \/\/ \(CG\)»/,
    );
  });
  it('a plane card outside a face', () => {
    expect(() => build('sp_claims', args([{ card: 'gl.droite-milieux', bind: { A: 'A', B: 'B', C: 'G', M: 'I', N: 'K' } }]))).toThrow(/does not apply here/);
  });
  it('a card of the plane that is not accepted in space, and a role on no point', () => {
    expect(() => build('sp_claims', args([{ card: 'gl.thales-trois-rapports', bind: {} }]))).toThrow(/not a space card|not a card/);
    expect(() => build('sp_claims', args([{ card: 'es.paralleles-coplanaires', bind: { A: 'A', B: 'B', C: 'C', D: 'Z' } }]))).toThrow(/not a point of the solid/);
  });
});
