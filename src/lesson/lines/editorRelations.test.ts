/**
 * The editor's relation and limit notation (docs/LIM_RELATION_LINES_PLAN.md
 * 1.1 to 1.3, D109): < ≤ > ≥ ⇔ at the top level like "=", ∞ and α, the lim
 * node with its subscript, the printed name group f(…); the round trips
 * serialize / deserialize / toLine / fromExpression, and the line reader
 * reading what toLine writes.
 */
import {
  apply,
  deserialize,
  diagnoseLine,
  emptyEditor,
  fromExpression,
  scaffoldEditor,
  serialize,
  toLine,
  type EditorState,
  type Key,
  type Node,
} from './editor';
import { blanks } from '../worksheet/scaffold';
import { readSide, splitLine } from '../../method/lineSides';

const LE = '≤';
const GE = '≥';
const IFF = '⇔';
const INF = '∞';
const ALPHA = 'α';
const TO = '→';
const PLUS_MARK = '⁺';
const MINUS_MARK = '⁻';

const run = (keys: Key[], s: EditorState = emptyEditor()) =>
  keys.reduce(apply, s);
const roundTrip = (nodes: Node[]) => {
  expect(deserialize(serialize(nodes))).toEqual(nodes);
};

describe('relations: top level, like "="', () => {
  it('types a chain with ≥ = >', () => {
    const s = run(['x', 'pow', '2', 'right', '-', 'ln', 'x', 'close', GE, '0']);
    expect(toLine(s.root)).toBe(`x^(2)-ln(x)${GE}0`);
    roundTrip(s.root);
  });
  it('a relation typed in an exponent or a fraction leaves every structure', () => {
    const s = run(['e', 'pow', 'x', '>', '0']);
    expect(toLine(s.root)).toBe('e^(x)>0');
    expect(s.cursor).toEqual({ path: [], at: 4 });
    const f = run(['frac', '1', 'right', 'x', LE, '2']);
    expect(toLine(f.root)).toBe(`1/x${LE}2`);
  });
  it('⇔ joins two statements', () => {
    const s = run(['x', '>', '0', IFF, 'e', 'pow', 'x', 'right', GE, '1']);
    expect(toLine(s.root)).toBe(`x>0${IFF}e^(x)${GE}1`);
    expect(splitLine(toLine(s.root))!.statements).toHaveLength(2);
    roundTrip(s.root);
  });
  it('the fraction key never wraps across a relation', () => {
    const s = run(['x', '>', '1', 'frac', '2']);
    expect(toLine(s.root)).toBe('x>1/2');
  });
  it('an encadrement with α', () => {
    const s = run(['0', ',', '4', '7', '<', ALPHA, '<', '0', ',', '4', '8']);
    expect(toLine(s.root)).toBe(`0,47<${ALPHA}<0,48`);
    expect(readSide(ALPHA, { alpha: true })).toMatchObject({ kind: 'alpha' });
    roundTrip(s.root);
  });
});

describe('the lim node', () => {
  it('lim opens its subscript; → leaves it to the body', () => {
    const s = run([
      'lim',
      '+',
      INF,
      'right',
      'e',
      'pow',
      '-',
      'x',
      'right',
      '=',
      '0',
    ]);
    expect(toLine(s.root)).toBe(`lim(x${TO}+${INF})e^(-x)=0`);
    expect(serialize(s.root)).toBe(`lim(x${TO}+${INF})e^(-x)=0`);
    roundTrip(s.root);
    expect(readSide(`lim(x${TO}+${INF})e^(-x)`)).toMatchObject({
      kind: 'lim',
      point: { at: '+inf' },
    });
  });
  it('+ or − after a number in the subscript writes ⁺ or ⁻; at its start it is the sign', () => {
    const right = run(['lim', '1', '+']);
    expect(serialize(right.root)).toBe(`lim(x${TO}1${PLUS_MARK})`);
    const left = run(['lim', '0', '-']);
    expect(serialize(left.root)).toBe(`lim(x${TO}0${MINUS_MARK})`);
    const neg = run(['lim', '-', INF]);
    expect(serialize(neg.root)).toBe(`lim(x${TO}-${INF})`);
    const s = run([
      'lim',
      '1',
      '+',
      'right',
      'frac',
      '1',
      'right',
      'x',
      '-',
      '1',
    ]);
    expect(toLine(s.root)).toBe(`lim(x${TO}1${PLUS_MARK})1/(x-1)`);
    expect(readSide(toLine(s.root))).toMatchObject({
      kind: 'lim',
      point: { at: 1, side: 'right' },
    });
  });
  it('a relation typed in the subscript leaves it', () => {
    const s = run(['lim', '1', '=']);
    expect(serialize(s.root)).toBe(`lim(x${TO}1)=`);
  });
  it('a function, a printed φ(x), x or a lim tapped in the subscript goes after the lim', () => {
    const phi: Key = {
      insert: [{ k: 'group', name: 'φ', body: [{ k: 'sym', v: 'x' }] }],
      via: 'piece',
    };
    const tile = run(['lim', '0', '+', phi, '=', '-', INF]);
    expect(serialize(tile.root)).toBe(`lim(x${TO}0${PLUS_MARK})φ(x)=-${INF}`);
    const fn = run(['lim', '+', INF, 'ln', 'x']);
    expect(serialize(fn.root)).toBe(`lim(x${TO}+${INF})ln(x)`);
    expect(serialize(run(['lim', '1', 'x']).root)).toBe(`lim(x${TO}1)x`);
    // A number or ∞ still writes the point.
    expect(serialize(run(['lim', '-', INF]).root)).toBe(`lim(x${TO}-${INF})`);
  });
  it('⌫ removes a lim in one piece (its undo chip says so)', () => {
    const s = run(['lim', '+', INF, 'right', 'x', 'left', 'back']);
    expect(serialize(s.root)).toBe('x');
    expect(s.change).toBe('remove_limit');
  });
  it('the fraction key after a lim body wraps the body, never the lim', () => {
    const s = run(['lim', '+', INF, 'right', '1', 'frac', 'x']);
    expect(toLine(s.root)).toBe(`lim(x${TO}+${INF})1/x`);
    expect(s.root[0]!.k).toBe('lim');
  });
  it('diagnoseLine: a lim inside a side, a lim with no body, an empty subscript', () => {
    const inside = run(['2', 'lim', '1', 'right', 'x']);
    expect(diagnoseLine(inside.root)).toMatchObject({
      kind: 'lim_not_at_start',
    });
    const bare = run(['lim', '1', 'right', '=', '0']);
    expect(diagnoseLine(bare.root)).toMatchObject({ kind: 'lim_without_body' });
    const empty = run(['lim', 'right', 'x']);
    expect(diagnoseLine(empty.root)).toMatchObject({
      kind: 'empty_slot',
      path: [{ i: 0, slot: 'at' }],
    });
    const fine = run(['lim', '+', INF, 'right', 'x']);
    expect(diagnoseLine(fine.root)).toBeNull();
  });
  it('a relation inside a fraction is named', () => {
    const nodes: Node[] = [
      {
        k: 'frac',
        num: [
          { k: 'sym', v: 'x' },
          { k: 'sym', v: '<' },
        ],
        den: [{ k: 'sym', v: '1' }],
      },
    ];
    expect(diagnoseLine(nodes)).toMatchObject({ kind: 'misplaced_relation' });
  });
});

describe('the printed name f(…)', () => {
  it('serializes, round trips and reads with the printed function', () => {
    const nodes: Node[] = [
      {
        k: 'group',
        name: 'f',
        body: [
          { k: 'sym', v: '0' },
          { k: 'sym', v: ',' },
          { k: 'sym', v: '4' },
          { k: 'sym', v: '7' },
        ],
      },
      { k: 'sym', v: '<' },
      { k: 'sym', v: '0' },
    ];
    expect(toLine(nodes)).toBe('f(0,47)<0');
    roundTrip(nodes);
    expect(
      readSide('f(0,47)', { names: { f: 'x-1+(1+ln(x))/x' } }),
    ).toMatchObject({
      kind: 'value',
    });
  });
  it('a name chip with `into` puts the cursor inside', () => {
    const s = apply(emptyEditor(), {
      insert: [{ k: 'group', name: 'f', body: [] }],
      via: 'piece',
      into: true,
    });
    expect(s.cursor).toEqual({ path: [{ i: 0, slot: 'body' }], at: 0 });
    const typed = run(['1', ',', '2'], s);
    expect(toLine(typed.root)).toBe('f(1,2)');
  });
});

describe('fromExpression in line mode reads the new lines back', () => {
  it.each([
    `x^(2)-ln(x)${GE}x^(2)-x+1=(x-1/2)^(2)+3/4>0`,
    `lim(x${TO}+${INF})e^(-x)/(e^(-2x)+1)=0`,
    `lim(x${TO}1${PLUS_MARK})(2x+1)/(x-1)=+${INF}`,
    `0,47<${ALPHA}<0,48`,
    `(1+ln(x))/x>0${IFF}1+ln(x)>0`,
    `f(0,47)<0<f(0,48)`,
    `lim(x${TO}+${INF})e^(x)/(1+e^(2x))=${INF}/${INF}`,
  ])('%s', line => {
    const nodes = fromExpression(line, ['x'], { line: true });
    expect(nodes).not.toBeNull();
    // What the editor writes back is read the same by the line reader.
    const again = splitLine(toLine(nodes!));
    const first = splitLine(line);
    expect(again!.statements.map(s => s.rels)).toEqual(
      first!.statements.map(s => s.rels),
    );
    expect(again!.statements.map(s => s.sides.length)).toEqual(
      first!.statements.map(s => s.sides.length),
    );
  });
});

describe('scaffolds keep the lim and the relations locked', () => {
  it('□ > 0 and lim □ = □', () => {
    const rel = fromExpression('2x+1>0', ['x'], { line: true })!;
    const t = blanks(rel);
    expect(t.find(n => n.k === 'sym' && n.v === '>')).toMatchObject({
      lock: true,
    });
    const lim = fromExpression(`lim(x${TO}+${INF})1/x=0`, ['x'], {
      line: true,
    })!;
    const tl = blanks(lim);
    expect(tl[0]).toMatchObject({ k: 'lim', lock: true });
    // A relation key in a blank goes to the blank after the scaffold's own relation.
    const s = apply(scaffoldEditor(t), '>');
    expect(s.cursor.path[0]!.slot).toBe('fill');
  });
});
