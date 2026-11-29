/**
 * Proof chains of real questions, one per shape (the mockups of D115). Used
 * by the engine's tests and the ProofChain demo. Line claims name plan
 * cards; in tests their verdict is given (the line judges are tested on
 * their own). reviewed: false (wording to be read by a teacher).
 */
import { ProofSpecSchema, type ProofSpec } from './schema';

const pick = (
  id: string,
  right: string,
  wrong: readonly [string, string],
) => ({
  kind: 'pick' as const,
  cards: [
    { id: `${id}.a`, text: right, truth: 'true' as const },
    { id: `${id}.b`, text: wrong[0], truth: 'false' as const },
    { id: `${id}.c`, text: wrong[1], truth: 'false' as const },
  ],
});

/** 4s-m-ln-ex1 B3: unique α with 0,47 < α < 0,48 (the pilot). */
export const LN_ALPHA: ProofSpec = ProofSpecSchema.parse({
  id: 'ln1B3.proof',
  shape: 'chain',
  goal: 'Donc l’équation f(x) = 0 admet une unique solution α dans ]0, +∞[, et 0,47 < α < 0,48.',
  steps: [
    {
      id: 's1',
      claim: pick('s1', 'f est continue sur ]0, +∞[', [
        'f est décroissante sur ]0, +∞[',
        'f(1) = 0',
      ]),
      reasons: {
        sets: [['an.continuite-usuelles'], ['an.derivable-continue']],
        distractors: [{ ref: 'an.tvi' }, { ref: 'q:2.b' }],
      },
      copy: 'La fonction f est continue sur ]0, +∞[ {car}.',
    },
    {
      id: 's2',
      claim: pick('s2', 'f est strictement croissante sur ]0, +∞[', [
        'f est strictement décroissante sur ]0, +∞[',
        'f est constante sur ]0, +∞[',
      ]),
      reasons: { sets: [['q:2.b']], distractors: [{ ref: 'an.tvi' }] },
      copy: 'f est strictement croissante sur ]0, +∞[ {car}.',
    },
    {
      id: 's3',
      claim: pick('s3', 'f réalise une bijection de ]0, +∞[ sur ℝ', [
        'f réalise une bijection de ]0, +∞[ sur ]0, +∞[',
        'f s’annule deux fois sur ]0, +∞[',
      ]),
      reasons: {
        sets: [['step:s1', 'step:s2', 'an.bijection']],
        distractors: [{ ref: 'an.tvi', misconceptionId: 'proof.tvi_for_unique' }],
      },
      copy: 'Donc f réalise une bijection de ]0, +∞[ sur ℝ {car} ; comme 0 ∈ ℝ, l’équation f(x) = 0 admet une unique solution α.',
    },
    {
      id: 's4',
      claim: { kind: 'line', card: 'alpha_bracket' },
      copy: 'De plus f(0,47) < 0 < f(0,48), donc f(0,47) < f(α) < f(0,48) et, f étant croissante, 0,47 < α < 0,48.',
    },
  ],
});

/** 2024 P Ex4 2a: the residues of x² − x modulo 5, by cases. */
export const RESIDUES_CASES: ProofSpec = ProofSpecSchema.parse({
  id: '2024p.ex4.2a.proof',
  shape: 'cases',
  by: 'Selon le reste de x modulo 5',
  goal: 'Donc les restes possibles de x² − x modulo 5 sont 0, 1 et 2.',
  cases: [0, 1, 2, 3, 4].map(r => ({
    label: `x ≡ ${r} [5]`,
    step: {
      id: `c${r}`,
      claim: { kind: 'line', card: `case_${r}` },
      copy: `x² − x ≡ ${[0, 0, 2, 1, 2][r]} [5]`,
    },
  })),
});

/** 2023 P Ex1 3: the points M with M = M′, by equivalences. */
export const FIXED_POINTS_EQUIV: ProofSpec = ProofSpecSchema.parse({
  id: '2023p.ex1.3.proof',
  shape: 'equiv',
  goal: 'Donc l’ensemble des points M tels que M = M′ est {B, C}.',
  steps: [
    {
      id: 'e1',
      claim: { kind: 'line', card: 'same_affix' },
      reasons: { sets: [['given:affix']], distractors: [] },
      copy: 'M = M′ ⇔ z′ − i = z − i',
    },
    {
      id: 'e2',
      claim: { kind: 'line', card: 'by_q1' },
      reasons: { sets: [['q:1']], distractors: [{ ref: 'cx.carre-reel' }] },
      copy: '1/(z − i) = z − i {car}',
    },
    {
      id: 'e3',
      claim: { kind: 'line', card: 'square_one' },
      copy: '(z − i)² = 1',
    },
    {
      id: 'e4',
      claim: { kind: 'line', card: 'two_roots' },
      copy: 'z − i = 1 ou z − i = −1, soit z = 1 + i ou z = −1 + i',
    },
  ],
  links: ['iff', 'iff', 'iff'],
});

/** 2021 C Ex1 3a: a^{2n+1} ≡ a (mod 6) for every n, by induction. */
export const INDUCTION_MOD6: ProofSpec = ProofSpecSchema.parse({
  id: '2021c.ex1.3a.proof',
  shape: 'induction',
  goal: 'Donc pour tout n ∈ ℕ, a^{2n+1} ≡ a (mod 6).',
  init: {
    id: 'i0',
    claim: { kind: 'line', card: 'init' },
    copy: 'Pour n = 0 : a¹ = a ≡ a (mod 6).',
  },
  hypothesis: 'Supposons a^{2n+1} ≡ a (mod 6).',
  heredity: [
    {
      id: 'h1',
      claim: { kind: 'line', card: 'split' },
      copy: 'a^{2n+3} = a^{2n+1} × a²',
    },
    {
      id: 'h2',
      claim: { kind: 'line', card: 'use_hr' },
      reasons: {
        sets: [['hr', 'ar.operations-congruences']],
        distractors: [{ ref: 'q:2' }],
      },
      copy: '≡ a × a² (mod 6) {car}',
    },
    {
      id: 'h3',
      claim: { kind: 'line', card: 'use_q2' },
      reasons: { sets: [['q:2']], distractors: [{ ref: 'hr' }] },
      copy: '= a³ ≡ a (mod 6) {car}',
    },
  ],
});

/** 2025 C Ex4 4b: no integer point on the parabola, by contradiction. */
export const NO_INTEGER_POINT: ProofSpec = ProofSpecSchema.parse({
  id: '2025c.ex4.4b.proof',
  shape: 'contradiction',
  goal: 'Donc Γ ne contient aucun point à coordonnées entières.',
  negation: [
    {
      id: 'n.a',
      text: 'Supposons qu’il existe un point M(x, y) de Γ avec x et y entiers.',
      truth: 'true',
    },
    {
      id: 'n.b',
      text: 'Supposons que tous les points de Γ sont à coordonnées entières.',
      truth: 'false',
      misconceptionId: 'proof.negation_wrong',
    },
    {
      id: 'n.c',
      text: 'Supposons que Γ ne contient aucun point à coordonnées entières.',
      truth: 'false',
      misconceptionId: 'proof.negation_wrong',
    },
  ],
  steps: [
    {
      id: 'a1',
      claim: { kind: 'line', card: 'on_e' },
      reasons: { sets: [['q:4.a']], distractors: [{ ref: 'q:1.b' }] },
      copy: 'Alors 5x² − 3y = 1 {car}.',
    },
    {
      id: 'a2',
      claim: { kind: 'line', card: 'mod3' },
      reasons: { sets: [['ar.operations-congruences']], distractors: [] },
      copy: 'Donc 2x² ≡ 1 (mod 3) {car}, puis x² ≡ 2 (mod 3).',
    },
  ],
  contradicts: {
    sets: [['q:2.b']],
    distractors: [{ ref: 'q:1.b' }, { ref: 'q:3' }],
  },
});

/** 2024 P Ex4 1b: solving 5u − 53v = 24, analyse then synthèse. */
export const BEZOUT_AS: ProofSpec = ProofSpecSchema.parse({
  id: '2024p.ex4.1b.proof',
  shape: 'analysis_synthesis',
  goal: 'Donc S = {(26 + 53k, 2 + 5k), k ∈ ℤ}.',
  analysis: [
    {
      id: 'an1',
      claim: { kind: 'line', card: 'shift' },
      reasons: { sets: [['q:1.a']], distractors: [] },
      copy: 'Si (u, v) est solution, 5u − 53v = 5 × 26 − 53 × 2 {car}, donc 5(u − 26) = 53(v − 2).',
    },
    {
      id: 'an2',
      claim: { kind: 'line', card: 'gauss' },
      reasons: {
        sets: [['ar.gauss']],
        distractors: [{ ref: 'ar.fermat' }],
      },
      copy: '53 divise 5(u − 26) et 5 ∧ 53 = 1, donc 53 divise u − 26 {car} : u = 26 + 53k et v = 2 + 5k.',
    },
  ],
  synthesis: [
    {
      id: 'sy1',
      claim: { kind: 'line', card: 'check_back' },
      copy: 'Réciproquement, 5(26 + 53k) − 53(2 + 5k) = 130 − 106 = 24.',
    },
  ],
});

/** 2019 C Ex1 3: « Vrai ou faux » with one counter-example (Faux). */
export const TRUE_FALSE_ISOMETRY: ProofSpec = ProofSpecSchema.parse({
  id: '2019c.ex1.3.proof',
  shape: 'true_false',
  verdict: false,
  justify: 'counterexample',
  goal: 'Donc l’affirmation est fausse.',
  steps: [
    {
      id: 't1',
      claim: pick('t1', 'Prenons f = id, l’identité du plan : elle fixe A et B.', [
        'Prenons f = S(AB) : elle échange A et B.',
        'Prenons f une rotation de centre A.',
      ]),
      copy: 'Prenons f = id, l’identité du plan : elle fixe A et B.',
    },
    {
      id: 't2',
      claim: pick('t2', 'f⁻¹ ∘ S_Δ ∘ f = S_Δ', [
        'f⁻¹ ∘ S_Δ ∘ f = id',
        'f⁻¹ ∘ S_Δ ∘ f = S(AB)',
      ]),
      copy: 'Alors f⁻¹ ∘ S_Δ ∘ f = S_Δ.',
    },
    {
      id: 't3',
      claim: pick('t3', 'S_Δ n’est pas une symétrie glissante', [
        'S_Δ est une symétrie glissante',
        'S_Δ est un déplacement',
      ]),
      reasons: {
        sets: [['tr.classification-isometries'], ['tr.symetrie-orthogonale']],
        distractors: [{ ref: 'tr.isometrie-deux-points' }],
      },
      copy: 'Or S_Δ est une symétrie orthogonale, pas une symétrie glissante {car}.',
    },
  ],
});

/** 2019 C Ex1 1: two right routes (the official correction gives both). */
export const TWO_ROUTES: ProofSpec = ProofSpecSchema.parse({
  id: '2019c.ex1.1.proof',
  shape: 'chain',
  goal: 'Donc t_BC ∘ S_Δ = t_AC ∘ S_(AC) : l’affirmation est vraie.',
  steps: [
    {
      id: 'r1',
      claim: { kind: 'line', card: 'chasles_t' },
      reasons: { sets: [['in.chasles'], ['ge.chasles-angles']], distractors: [] },
      copy: 't_BC = t_AC ∘ t_BA {car}',
    },
    {
      id: 'r2',
      claim: { kind: 'line', card: 'slide_axis' },
      copy: 't_BA ∘ S_Δ = S_(AC), car BA ⊥ Δ et l’axe glisse de ½ BA.',
    },
  ],
  routes: [
    [
      {
        id: 'p1',
        claim: { kind: 'line', card: 'parallel_axes' },
        copy: 'Δ ∥ (AC), donc S_Δ ∘ S_(AC) = t_AB.',
      },
      {
        id: 'p2',
        claim: { kind: 'line', card: 'sum_vectors' },
        copy: 't_BC ∘ t_AB = t_AC.',
      },
    ],
  ],
});

export const ALL_FIXTURES: readonly ProofSpec[] = [
  LN_ALPHA,
  RESIDUES_CASES,
  FIXED_POINTS_EQUIV,
  INDUCTION_MOD6,
  NO_INTEGER_POINT,
  BEZOUT_AS,
  TRUE_FALSE_ISOMETRY,
  TWO_ROUTES,
];
