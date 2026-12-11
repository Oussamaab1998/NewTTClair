/**
 * Integrals by their names in a line (pack D, `line.integral`,
 * docs/content/D_PACK_PLAN.md section 0): «I + J = π/2», «K = π/2 − 1»,
 * «(ln 2)/3 ≤ J». The question's integrals are named by single capitals
 * (I, J, K, L: keys on the step); before a line is read, each name is put
 * in as the value the engine computed (an exact text the content gave and
 * the engine confirmed, or the quadrature's float), like pack E's terms.
 * Then the line is an ordinary exact line or claim between numbers.
 */
import type { ExprSpec, ExprVerdict } from './exprLine';

/** The capitals an integral may be named by (A and C are the counting keys). */
export const INTEGRAL_NAMES: readonly string[] = ['I', 'J', 'K', 'L'];

/** The names, each a single capital, put in as `(value)`; a name followed by "(" is left (I(n), a sequence term). */
export function expandIntegrals(
  text: string,
  values: Readonly<Record<string, string>>,
): string {
  const names = Object.keys(values);
  if (names.length === 0) {
    return text;
  }
  return text.replace(/(?<![A-Za-zͰ-Ͽ])([A-Z])(?![A-Za-zͰ-Ͽ(])/g, (m, c: string) =>
    values[c] !== undefined ? `(${values[c]})` : m,
  );
}

/** The spec with its own texts put in and no `integrals`: an ordinary spec. */
export function plainIntegralSpec(spec: ExprSpec): ExprSpec {
  const v = spec.integrals!;
  const put = (s: string) => expandIntegrals(s, v);
  const plain: ExprSpec = {
    ...spec,
    ref: put(spec.ref),
    goals: spec.goals.map(put),
    knownWrong: spec.knownWrong.map(w => ({ ...w, expr: put(w.expr) })),
    ...(spec.goalNames && { goalNames: spec.goalNames.map(put) }),
  };
  delete plain.integrals;
  return plain;
}

/** His line and his accepted lines with the integrals put in, judged as a plain line. */
export function judgeWithIntegrals(
  spec: ExprSpec,
  accepted: readonly string[],
  raw: string,
  judge: (s: ExprSpec, a: readonly string[], r: string) => ExprVerdict,
): ExprVerdict {
  const v = spec.integrals!;
  return judge(
    plainIntegralSpec(spec),
    accepted.map(a => expandIntegrals(a, v)),
    expandIntegrals(raw, v),
  );
}
