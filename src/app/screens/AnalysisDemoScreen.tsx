import React from 'react';

import type { ComponentSpec, JsonObject } from '../../components/contract';
import { LINES_CASES } from './linesDemo';
import { ComponentDemo, type DemoCase } from './ProbabilityDemoScreen';

// Demo-only sample props (Exercise 4 shapes); not lesson content, unreviewed.
const STEPS_PROPS: JsonObject = {
  steps: [
    { math: 'f(-x)=\\frac{e^{-x}}{1+e^{-2x}}' },
    {
      math: 'f(-x)=\\frac{e^{-x}\\times e^{2x}}{\\left(1+e^{-2x}\\right)e^{2x}}',
      why: { fr: 'On multiplie en haut et en bas par le même nombre.' },
    },
    { math: 'f(-x)=\\frac{e^{x}}{e^{2x}+1}=f(x)' },
  ],
};
const STEPS: ComponentSpec = { component: 'StepThrough', props: STEPS_PROPS };

/** 2 red and 2 black balls, two drawn (twin of the red / black exercise). */
const TWIN_2R2N: JsonObject = {
  balls: [
    { id: 'r1', value: 1, color: 'red' },
    { id: 'r2', value: 1, color: 'red' },
    { id: 'n1', value: 0, color: 'black' },
    { id: 'n2', value: 0, color: 'black' },
  ],
  k: 2,
};

const CASES: DemoCase[] = [
  {
    title: 'FunctionPlot (f, asymptote, max point)',
    spec: {
      component: 'FunctionPlot',
      props: {
        fn: 'f_ex4',
        domain: [-4, 4],
        markers: [
          { type: 'asymptote', at: 0, showValue: true },
          { type: 'point', at: 0, label: 'max', showValue: true },
        ],
      },
    },
  },
  {
    title: "FunctionPlot (f' by sign, shaded)",
    spec: {
      component: 'FunctionPlot',
      props: {
        fn: 'f_ex4_prime',
        domain: [-3, 3],
        colorBySign: true,
        shade: { from: -1, to: 1 },
      },
    },
  },
  {
    title: 'FunctionPlot (x/(x+1), pole)',
    spec: {
      component: 'FunctionPlot',
      props: {
        fn: 'quot_demo',
        domain: [-3, 2],
        range: [-6, 6],
        markers: [{ type: 'vline', at: -1, showValue: true }],
      },
    },
  },
  {
    title: 'PointOnCurve (f, compare g)',
    spec: {
      component: 'PointOnCurve',
      props: { fn: 'f_ex4', compareFn: 'sigmoid_demo' },
    },
    replay: { snapshot: { x: 2, comparing: true } },
  },
  {
    title: 'FoldSymmetry (f, compare g)',
    spec: {
      component: 'FoldSymmetry',
      props: { fn: 'f_ex4', compareFn: 'sigmoid_demo' },
    },
    replay: { snapshot: { k: 0.6, comparing: false } },
  },
  {
    title: 'LimitExplorer (f = e^x / (1 + e^2x))',
    spec: {
      component: 'LimitExplorer',
      props: {
        fn: 'f_ex4',
        numerator: 'f_ex4_num',
        denominator: 'f_ex4_den',
        xMax: 20,
      },
    },
    replay: { snapshot: { x: 15, zoomed: true } },
  },
  {
    title: 'LimitExplorer (e^-x)',
    spec: { component: 'LimitExplorer', props: { fn: 'exp_neg' } },
  },
  {
    title: 'SecantToTangent (f, x0 = -1)',
    spec: { component: 'SecantToTangent', props: { fn: 'f_ex4' } },
    replay: { snapshot: { hIndex: 7 } },
  },
  {
    title: 'SecantToTangent (x/(x+1), x0 = 0)',
    spec: {
      component: 'SecantToTangent',
      props: { fn: 'quot_demo', x0: 0, domain: [-0.8, 3.5], range: [-1, 1] },
    },
  },
  {
    title: 'TangentSlope (f, mini table)',
    spec: {
      component: 'TangentSlope',
      props: { fn: 'f_ex4', showTable: true },
    },
    replay: { snapshot: { x: 1.5, visited: [0, 1] } },
  },
  {
    title: 'VariationTableBuilder (task, f)',
    spec: { component: 'VariationTableBuilder', props: { fn: 'f_ex4' } },
    replay: { showSolution: true },
  },
  {
    // Pack C, tpl.curve_draw, mockup A: A(3, f(3)) and B(-1, f(-1)) on f(x) = x^2 - 2x.
    title: 'GridPlacer A (task: place two points)',
    spec: {
      component: 'GridPlacer',
      props: {
        grid: { x: [-3, 4], y: [-2, 5] },
        curves: [{ fn: 'expr:x^2-2*x', name: 'f' }],
        objects: [
          { id: 'A', label: 'A', kind: 'point' },
          { id: 'B', label: 'B', kind: 'point' },
        ],
        targets: [
          { kind: 'point', id: 'A', x: 3, y: 3 },
          { kind: 'point', id: 'B', x: -1, y: 3 },
        ],
      },
    },
    replay: { snapshot: { placed: 'A(3;3) B(-1;1)' } },
  },
  {
    // Mockup C: the tangent at 2, a point then avance 1, monte 2.
    title: 'GridPlacer C (task: a tangent in two steps)',
    spec: {
      component: 'GridPlacer',
      props: {
        grid: { x: [-3, 4], y: [-2, 5] },
        curves: [{ fn: 'expr:x^2-2*x', name: 'f' }],
        objects: [{ id: 'T', label: '(T)', kind: 'line' }],
        targets: [
          { kind: 'line', id: 'T', slope: 2, through: { x: 2, y: 0 }, anchor: 'given' },
        ],
      },
    },
    replay: { snapshot: { placed: '(T):(2;0)(3;2)' } },
  },
  {
    // Pack L, comp.StatsDistribution, mockup A (4s-ps-stat-1 1a): the cloud tapped point by point.
    title: 'StatsDistribution A (task: the cloud)',
    spec: {
      component: 'StatsDistribution',
      props: {
        mode: 'scatter',
        grid: { x: [0, 7], y: [10, 30], stepX: 1, stepY: 1 },
        xLabel: 'x_i',
        yLabel: 'y_i',
        task: { draw: 'cloud', id: 'M', label: 'M', count: 6 },
        targets: {
          cloud: [
            { x: 1, y: 12 },
            { x: 2, y: 15 },
            { x: 3, y: 17 },
            { x: 4, y: 21 },
            { x: 5, y: 24 },
            { x: 6, y: 27 },
          ],
        },
      },
    },
    replay: { snapshot: { placed: 'M1(1;12) M2(2;15) M3(3;17)' } },
  },
  {
    // Pack L, comp.StatsDistribution, mockup A (4s-ps-stat-1 3a): the line by two taps, G drawn.
    title: 'StatsDistribution A (task: the line D by two taps)',
    spec: {
      component: 'StatsDistribution',
      props: {
        mode: 'scatter',
        grid: { x: [0, 7], y: [10, 30], stepX: 1, stepY: 1 },
        cloud: [
          { x: 1, y: 12 },
          { x: 2, y: 15 },
          { x: 3, y: 17 },
          { x: 4, y: 21 },
          { x: 5, y: 24 },
          { x: 6, y: 27 },
        ],
        marks: [{ label: 'G', x: 3.5, y: 19.33 }],
        task: { draw: 'line', id: 'D', label: 'D' },
        targets: { line: { a: 3.03, b: 8.73 } },
      },
    },
    replay: { snapshot: { placed: '(D):(1;12)(6;27)' } },
  },
  {
    // Pack K, comp.ArithBoards, mockup A1 (4s-ea-arith-1 3a): the squares modulo 5, filled from the pad.
    title: 'ArithBoards A1 (task: residues of x² modulo 5)',
    spec: { component: 'ArithBoards', props: { board: 'residues', expr: 'x^(2)', modulus: 5, task: true } },
    replay: { snapshot: { cells: [0, 1, 4, 4, 1] } },
  },
  {
    // Pack K, comp.ArithBoards, mockup A2 (4s-ea-arith-3 1a): Euclid's ladder of 17 and 12, then «Remonter».
    title: 'ArithBoards A2 (ladder 17, 12, Remonter)',
    spec: { component: 'ArithBoards', props: { board: 'ladder', a: 17, b: 12, shown: 1, back: true } },
    replay: { snapshot: { shown: 4, back: 2 } },
  },
  {
    // Pack K, comp.ArithBoards, mockup A3: the cycle of 3^k modulo 5.
    title: 'ArithBoards A3 (cycle of 3^k modulo 5)',
    spec: { component: 'ArithBoards', props: { board: 'cycle', base: 3, modulus: 5, count: 5 } },
  },
  {
    // Pack J4, comp.ComplexPlane (4s-ct-cpx-1 2a): A(2 + 3i), B(1 − 2i), C(−4 − i).
    title: 'ComplexPlane (task: place three affixes)',
    spec: {
      component: 'ComplexPlane',
      props: {
        grid: { re: [-5, 4], im: [-3, 5] },
        points: [{ id: 'O', re: 0, im: 0 }],
        place: [{ id: 'A' }, { id: 'B' }, { id: 'C' }],
        targets: [
          { id: 'A', re: 2, im: 3 },
          { id: 'B', re: 1, im: -2 },
          { id: 'C', re: -4, im: -1 },
        ],
      },
    },
    replay: { snapshot: { placed: 'A(2;3) B(1;-2) C(-4;-1)' } },
  },
  {
    // Pack G0, comp.PointPlacer (1s-repere-1 1a.ii): A, B, C of abscissas −3, 1/2 and 2.
    title: 'PointPlacer (task: a graduated line)',
    spec: {
      component: 'PointPlacer',
      props: {
        axis: 'line',
        line: { from: -4, to: 4, step: 0.5 },
        points: [{ label: 'O', x: 0 }],
        objects: [
          { id: 'A', label: 'A' },
          { id: 'B', label: 'B' },
          { id: 'C', label: 'C' },
        ],
        targets: [
          { id: 'A', x: -3 },
          { id: 'B', x: 0.5 },
          { id: 'C', x: 2 },
        ],
      },
    },
  },
  {
    // Pack D, comp.AreaUnderCurve, mockup A (4sab-int-5 3b): 𝒫 : y = −x² + 3x over D : y = x on [0, 2].
    title: 'AreaUnderCurve A (task: the four borders)',
    spec: {
      component: 'AreaUnderCurve',
      props: {
        window: { x: [-1, 4], y: [-1.5, 3] },
        curves: [
          { id: 'P', label: '\u{1D4AB}', fn: 'expr:-x^2+3*x', print: '−x² + 3x' },
          { id: 'D', label: 'D', fn: 'expr:x', print: 'x' },
        ],
        cuts: [
          { id: '0', label: '0', x: 0 },
          { id: '2', label: '2', x: 2 },
          { id: '3', label: '3', x: 3 },
        ],
        unit: { x: 2, y: 2 },
        target: { top: 'P', bottom: 'D', from: '0', to: '2' },
      },
    },
    replay: { snapshot: { region: 'haut=P; bas=D; x=0..2' } },
  },
  {
    // Mockup B as a mode: tap inside (C) : y = (1 − x)eˣ over the axis on [0, 1].
    title: 'AreaUnderCurve B (task: tap to hatch)',
    spec: {
      component: 'AreaUnderCurve',
      props: {
        mode: 'hatch',
        window: { x: [-1, 2], y: [-1, 1.5] },
        curves: [{ id: 'C', label: '(C)', fn: 'expr:(1-x)*e^x' }],
        cuts: [
          { id: '0', label: '0', x: 0 },
          { id: '1', label: '1', x: 1 },
        ],
        unit: { x: 2, y: 2 },
        target: { top: 'C', bottom: 'axe', from: '0', to: '1' },
      },
    },
    replay: { snapshot: { region: 'haut=C; bas=axe; x=0..1' } },
  },
  {
    // Pack G1, comp.GeometryCanvas, mockup A (1s-thales-2 Q4): P on the cable [BD], Q on the pole [AB].
    title: 'GeometryCanvas A (task: place P and Q; a tap names a point)',
    spec: {
      component: 'GeometryCanvas',
      props: {
        points: [
          { id: 'A', at: [0, 0] },
          { id: 'D', at: [9, 0] },
          { id: 'B', at: [0, 6] },
          { id: 'C', at: [9, 3] },
          { id: 'O', inter: [['B', 'D'], ['A', 'C']] },
          { id: 'H', foot: { of: 'O', on: ['A', 'D'] } },
          { id: 'P', hidden: true, along: ['B', 'D'], k: 1 / 3 },
          { id: 'Q', hidden: true, along: ['A', 'B'], k: 4 / 6 },
        ],
        objects: [
          { segment: ['A', 'B'], style: 'thick' },
          { segment: ['D', 'C'], style: 'thick' },
          { segment: ['A', 'D'] },
          { segment: ['B', 'D'] },
          { segment: ['A', 'C'], style: 'dashed' },
          { segment: ['O', 'H'], style: 'thin' },
        ],
        marks: [
          { right: ['B', 'A', 'D'] },
          { right: ['A', 'D', 'C'] },
          { right: ['A', 'H', 'O'] },
          { text: '6 m', at: ['A', 'B'] },
          { text: '3 m', at: ['D', 'C'] },
          { text: '9 m', at: ['A', 'D'] },
        ],
        place: [
          { id: 'P', on: { segment: ['B', 'D'] } },
          { id: 'Q', on: { segment: ['A', 'B'] } },
        ],
        check: true,
        pick: true,
      },
    },
    replay: { snapshot: { placed: 'P[BD]4/12 Q[AB]8/12' } },
  },
  {
    // A construction one step at a time: the triangle with sides 6, 5 and 4 (compass).
    title: 'GeometryCanvas A (construction steps)',
    spec: {
      component: 'GeometryCanvas',
      props: {
        points: [
          { id: 'A', at: [0, 0] },
          { id: 'B', at: [6, 0] },
          { id: 'C', circles: [{ centre: 'A', radius: 5 }, { centre: 'B', radius: 4 }], side: 'left' },
        ],
        objects: [
          { id: 'ab', segment: ['A', 'B'] },
          { id: 'c1', circle: { centre: 'A', radius: 5 }, style: 'dashed' },
          { id: 'c2', circle: { centre: 'B', radius: 4 }, style: 'dashed' },
          { id: 'tri', polygon: ['A', 'B', 'C'] },
        ],
        steps: [
          { text: 'Tracer [AB] avec AB = 6 cm.', show: ['ab', 'A', 'B'] },
          { text: 'Tracer le cercle de centre A et de rayon 5 cm.', show: ['c1'] },
          { text: 'Tracer le cercle de centre B et de rayon 4 cm.', show: ['c2'] },
          { text: 'C est un point commun aux deux cercles : tracer le triangle ABC.', show: ['C', 'tri'] },
        ],
        folded: false,
      },
    },
    replay: { snapshot: { step: 3 } },
  },
  {
    // Pack V1, mockup A «Flèche sur le pad» (1s-somvec-1 3a): his line →EC = →BA
    // after «Vérifier»: →EC plain, →BA dashed, going the other way.
    title: 'GeometryCanvas A + vectors (V1: →EC = →BA checked)',
    spec: {
      component: 'GeometryCanvas',
      props: {
        points: [
          { id: 'A', at: [0, 0] },
          { id: 'B', at: [6, 0] },
          { id: 'C', at: [2, 4] },
          { id: 'D', translate: { of: 'B', by: ['A', 'C'] } },
          { id: 'E', translate: { of: 'A', by: ['B', 'C'] } },
        ],
        objects: [
          { polygon: ['A', 'B', 'C'] },
          { segment: ['B', 'D'], style: 'dashed' },
          { segment: ['C', 'D'], style: 'dashed' },
          { segment: ['A', 'E'], style: 'dashed' },
          { segment: ['E', 'C'], style: 'dashed' },
        ],
        vectors: [
          { from: 'E', to: 'C', tone: 'ok' },
          { from: 'B', to: 'A', tone: 'off' },
        ],
        pick: true,
        folded: false,
      },
    },
  },
  {
    // Pack V2, mockup A (1s-repere-3 Q2): a repère; →AB right (+4, +2) and
    // →BC after the slip x_B − x_C: dashed, with its true staircase (+2, −4).
    title: 'GeometryCanvas A + grid (V2: components as a staircase)',
    spec: {
      component: 'GeometryCanvas',
      props: {
        points: [
          { id: 'A', at: [-2, 1] },
          { id: 'B', at: [2, 3] },
          { id: 'C', at: [4, -1] },
        ],
        objects: [],
        grid: { x: [-3, 5], y: [-2, 4] },
        vectors: [
          { from: 'A', to: 'B', tone: 'ok' },
          { from: 'B', to: 'C', tone: 'off' },
        ],
        pick: true,
        folded: false,
      },
    },
  },
  {
    // Pack I, comp.SolidViewer, mockup A (3s-esp-vec-1 1a and 2): the cube in
    // the paper's view, a finger turns it; Chasles →AB + →BC + →CG drawn
    // after «Vérifier», →CG dashed, and G's coordinates as a staircase.
    title: 'SolidViewer A (cube: turn by steps, vectors, staircase)',
    spec: {
      component: 'SolidViewer',
      props: {
        solid: { kind: 'cube' },
        points: [
          { id: 'O', mid: ['A', 'G'] },
          { id: 'K', mid: ['B', 'C'] },
          { id: 'J', mid: ['F', 'G'] },
        ],
        segments: [{ segment: ['A', 'G'] }, { segment: ['D', 'F'] }],
        frame: { origin: 'A', axes: [['A', 'B'], ['A', 'D'], ['A', 'E']] },
        vectors: [
          { from: 'A', to: 'B', tone: 'ok' },
          { from: 'B', to: 'C', tone: 'ok' },
          { from: 'C', to: 'G', tone: 'off' },
        ],
        stairs: { point: 'G', tone: 'ok' },
        pick: true,
        folded: false,
      },
    },
    replay: { snapshot: { view: { yaw: 4, tilt: 2 }, folded: false } },
  },
  {
    // Pack H3, comp.LocusTracer, mockup A «Je bouge, ça trace» (3s-gp-rot-3 2b):
    // M on 𝒞 (centre O, radius 2) minus A, N = r(M) with r the rotation of
    // centre A and angle π/3; A's image is the empty ring.
    title: 'LocusTracer A (M on 𝒞 privé de A, N = r(M))',
    spec: {
      component: 'LocusTracer',
      props: {
        points: [
          { id: 'O', at: [0, 0] },
          { id: 'A', polar: { centre: 'O', r: 2, deg: 210 } },
        ],
        objects: [{ circle: { centre: 'O', through: 'A' }, label: '\u{1D49E}' }],
        maps: { r: 'r(A; pi/3)' },
        mover: { id: 'M', on: { circle: { centre: 'O', through: 'A' } }, minus: ['A'] },
        image: { id: 'N', map: 'r' },
      },
    },
    replay: { snapshot: { visited: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20], at: 20, done: false } },
  },
  {
    // Pack B2-line, comp.IntervalBuilder, mockup A (1s-num2-1 6a): [1 ; 7/4] on a line in quarters.
    title: 'IntervalBuilder A (task: [1 ; 7/4])',
    spec: {
      component: 'IntervalBuilder',
      props: { line: { from: 0, to: 2, step: '1/4', labelEvery: 2 }, target: '[1;7/4]' },
    },
    replay: { snapshot: { placed: '[1;7/4[' } },
  },
  {
    // A union of two pieces with ∞ (|x + 1| > 2).
    title: 'IntervalBuilder A (free: a union)',
    spec: {
      component: 'IntervalBuilder',
      props: { line: { from: -4, to: 3 }, maxPieces: 2 },
    },
    replay: { snapshot: { placed: ']-∞;-3[∪]1;+∞[' } },
  },
  {
    // Pack F2, comp.TrigCircle, mockup A (3s-gp-tr-3 Q1): the images of 47π/6, −22π/3, 1001π/4.
    title: 'TrigCircle A (task: A, B, C)',
    spec: {
      component: 'TrigCircle',
      props: { names: ['A', 'B', 'C'], target: 'A(-π/6) B(2π/3) C(π/4)' },
    },
    replay: { snapshot: { placed: 'A(-π/6) B(2π/3) C(π/4)' } },
  },
  {
    // The points of ordinate 1/2, with no names.
    title: 'TrigCircle A (free: two points)',
    spec: {
      component: 'TrigCircle',
      props: { maxPoints: 2 },
    },
    replay: { snapshot: { placed: '(π/6) (5π/6)' } },
  },
  {
    title: 'PredictReveal (reveal: StepThrough)',
    spec: {
      component: 'PredictReveal',
      props: {
        prompt: { fr: 'f(\u2212x) comparé à f(x) ?' },
        options: [
          { id: 'same', label: { math: 'f(-x)=f(x)' } },
          { id: 'opposite', label: { math: 'f(-x)=-f(x)' } },
          { id: 'other', label: { fr: 'autre' } },
        ],
        reveal: { component: 'StepThrough', props: STEPS_PROPS },
        insight: { fr: 'Le calcul le confirme ligne par ligne.' },
      },
    },
    replay: { snapshot: { predicted: 'same', revealed: true } },
  },
  {
    title: 'CompareTwo (twins)',
    spec: {
      component: 'CompareTwo',
      props: {
        leftLabel: { fr: 'cas A' },
        left: {
          component: 'NumericTwin',
          props: {
            symbol: 'u',
            template: 'u/(u*3)',
            compare: '1/3',
            values: [2, 5],
          },
        },
        rightLabel: { fr: 'cas B' },
        right: {
          component: 'NumericTwin',
          props: {
            symbol: 'u',
            template: 'u/(u*3)',
            compare: '0/3',
            values: [2, 5],
          },
        },
      },
    },
  },
  {
    title: 'ExampleGenerator (quotient_linear)',
    spec: {
      component: 'ExampleGenerator',
      props: { templateId: 'quotient_linear' },
    },
    replay: { snapshot: { seed: 5 } },
  },
  {
    title: 'ExampleGenerator (parity_exp)',
    spec: {
      component: 'ExampleGenerator',
      props: { templateId: 'parity_exp' },
    },
  },
  {
    title: 'NumericTwin (cancel leaves 1)',
    spec: {
      component: 'NumericTwin',
      props: {
        symbol: 'u',
        template: 'u/(u*3)',
        compare: '1/3',
        values: [2, 5, 10],
      },
    },
    replay: { snapshot: { value: 5 } },
  },
  {
    title: 'StepThrough',
    spec: STEPS,
    replay: { snapshot: { shown: 3, why: [1] } },
  },
  {
    // The intro of the red / black exercise (docs/exercises/EX_URN_RN.md), on the 2R 2N twin.
    title: 'CompareTwo (2R 2N: at once vs one by one, put back)',
    spec: {
      component: 'CompareTwo',
      props: {
        leftLabel: { ar: [{ ar: 'نجبدو الزوز مع بعض' }] },
        left: {
          component: 'OutcomeSpace',
          props: { ...TWIN_2R2N, draw: 'simultaneous' },
        },
        rightLabel: { ar: [{ ar: 'وحدة بوحدة، ونرجّعو الكورة' }] },
        right: {
          component: 'OutcomeSpace',
          props: { ...TWIN_2R2N, draw: 'ordered_with_replacement' },
        },
      },
    },
  },
];

/** Storybook-like screen for the analysis components and generic primitives. */
export function AnalysisDemoScreen() {
  return (
    <ComponentDemo cases={[...LINES_CASES, ...CASES]} testID="analysis-demo" />
  );
}
