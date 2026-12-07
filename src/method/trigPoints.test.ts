/**
 * Trigonometry in the templates (owner, 2026-11-29, for
 * 3s-se-fonctions-trigo-ex1): a point written with π (`at`, `on`, `fnAt`'s
 * `x`), printed π/2 and never 1,5707…; a tangent whose slope is a square
 * root (`slopeExact`); π readable on an analysis value line.
 */
import { constantPoint } from '../engine/constantPoint';
import { runEngineCall } from '../engine/calls';
import { judgeExprLine } from './exprLine';
import { judgeLimitLine, limHead, type LimitSpec } from './limitLine';
import { buildGraphFor } from './templates';
import './library';

const build = (template: string, args: Record<string, unknown>) =>
  buildGraphFor({ template, args }, {} as never);

describe('constantPoint', () => {
  it('reads π with the safe parser and prints it as the editor writes it', () => {
    expect(constantPoint('pi/2')).toEqual({ value: Math.PI / 2, text: 'π/2' });
    expect(constantPoint('2pi/3')?.value).toBeCloseTo((2 * Math.PI) / 3, 12);
    expect(constantPoint('-pi/6')?.text).toBe('-π/6');
    expect(constantPoint('0,5')).toEqual({ value: 0.5, text: '0,5' });
  });
  it('refuses what is not a finite constant', () => {
    expect(constantPoint('x')).toBeNull();
    expect(constantPoint('+inf')).toBeNull();
    expect(constantPoint('1/0')).toBeNull();
    expect(constantPoint('')).toBeNull();
  });
});

describe('fnAt at a point with π', () => {
  it('f(π/6) = 2 for f(x) = 2cos(2x − π/3)', () => {
    const r = runEngineCall(
      { fn: 'fnAt', args: { fn: 'expr:2cos(2x-pi/3)', x: 'pi/6' } },
      {} as never,
    );
    expect(r).toMatchObject({ ok: true, value: [2, 1] });
  });
  it('refuses a point that is not a constant', () => {
    const r = runEngineCall(
      { fn: 'fnAt', args: { fn: 'expr:2cos(2x-pi/3)', x: 'x' } },
      {} as never,
    );
    expect(r.ok).toBe(false);
  });
});

describe('templates with a point written with π', () => {
  it('fn_limit_lines: lim of tan x − x at π/2 on the left, printed π/2', () => {
    const g = build('fn_limit_lines', {
      expr: 'tan(x)-x',
      at: 'pi/2',
      side: 'left',
      value: '+inf',
    });
    const spec = g.nodes[0]!.limit as LimitSpec;
    expect(limHead(spec)).toBe('lim(x→π/2⁻)');
    expect(g.nodes[0]!.label).not.toMatch(/1[.,]57/);
    expect(judgeLimitLine(spec, [], 'lim(x→π/2⁻)(tan(x)-x)=+∞')).toMatchObject({
      kind: 'accepted',
      final: true,
    });
  });
  it('fn_limit_lines: a point written e is printed e, never 2,718…', () => {
    const g = build('fn_limit_lines', {
      expr: '1/(1-ln(x))',
      at: 'e',
      side: 'left',
      value: '+inf',
    });
    const spec = g.nodes[0]!.limit as LimitSpec;
    expect(limHead(spec)).toBe('lim(x→e⁻)');
    expect(g.nodes[0]!.label).not.toMatch(/2[.,]71/);
  });
  it('fn_variation: the top line is labelled f(π/6)', () => {
    const g = build('fn_variation', { expr: '2cos(2x-pi/3)', at: 'pi/6', top: [2, 1] });
    expect(g.nodes[0]!.label).toBe('f(π/6)');
  });
  it('fn_relation: tan x ≥ x on [0, π/2[', () => {
    expect(() =>
      build('fn_relation', {
        lhs: 'tan(x)',
        rel: '>=',
        rhs: 'x',
        on: { from: 0, to: 'pi/2', fromOpen: false },
      }),
    ).not.toThrow();
  });
});

describe('fn_tangent with a slope that is a square root', () => {
  const args = {
    expr: 'cos(2x)+sqrt(3)*sin(2x)',
    deriv: '-4*sin(2x-pi/3)',
    at: 0,
    target: '2sqrt(3)x+1',
    slopeExact: '2sqrt(3)',
  };
  it('builds the slope as a line, the value and the equation as before', () => {
    const g = build('fn_tangent', args);
    expect(g.nodes.map(n => n.id)).toEqual(['slope', 'value', 'line']);
    expect(g.nodes[1]!.value).toEqual([1, 1]);
    const slope = g.nodes[0]!.expr!;
    expect(judgeExprLine(slope, [], "f'(0)=-4sin(-π/3)")).toMatchObject({
      kind: 'accepted',
      final: false,
    });
    expect(judgeExprLine(slope, ["f'(0)=-4sin(-π/3)"], '2sqrt(3)')).toMatchObject({
      kind: 'accepted',
      final: true,
    });
    expect(judgeExprLine(slope, [], 'sqrt(3)')).toMatchObject({ kind: 'wrong' });
  });
  it('refuses a slopeExact that is not f′(a)', () => {
    expect(() => build('fn_tangent', { ...args, slopeExact: 'sqrt(3)' })).toThrow(
      /is not f'/,
    );
  });
  it('without slopeExact, a slope that is not a fraction is still refused', () => {
    const rest: Record<string, unknown> = { ...args };
    delete rest.slopeExact;
    expect(() => build('fn_tangent', rest)).toThrow(/not a rational/);
  });
});
