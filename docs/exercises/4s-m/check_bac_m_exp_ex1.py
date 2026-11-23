"""Independent checks of every value, limit, derivative, sign and claim of
BAC_M_EXP_EX1.md (our own exercise, Bac Mathematiques, fonction exponentielle).

Plain python3 (no sympy: it is not installed). Limits are checked
numerically at points near the bound or far out, derivatives by central
differences, signs and inequalities by dense sampling, alpha by bisection.
Run: python3 -I docs/exercises/4s-m/check_bac_m_exp_ex1.py
"""
import math

exp = math.exp
em1 = math.expm1  # e^x - 1 without cancellation near 0
count = 0


def check(cond, msg):
    global count
    if not cond:
        raise SystemExit("FAIL: " + msg)
    count += 1
    print("ok   " + msg)


def close(a, b, tol=1e-9):
    return abs(a - b) <= tol * max(1.0, abs(a), abs(b))


def numder(fn, x, h=1e-6):
    return (fn(x + h) - fn(x - h)) / (2 * h)


# Dense samples: ]-40, 40[ with step 0.001, plus points very close to 0 on both sides.
lin = [k / 1000 for k in range(-40000, 40001)]
near0 = [s * 10 ** (-9 + 8 * k / 400) for k in range(401) for s in (1, -1)]
allx = sorted(set(lin + near0))
pos = [x for x in allx if x > 0]
neg = [x for x in allx if x < 0]
nonzero = pos + neg
# Direct differences such as f(x) + x - 1 lose every digit past |x| = 30
# (the gap 2/(e^x - 1) is below the rounding of f): those use |x| <= 30,
# and the closed forms (checked equal to them above) use the whole grid.
pos30 = [x for x in pos if x <= 30]
neg30 = [x for x in neg if x >= -30]

# ---------------------------------------------------------------- Partie A
g = lambda x: em1(x) - x
dg = lambda x: exp(x) - 1

# A1a: limits of g
check(all(g(-(10.0 ** k)) >= 10.0 ** k - 1 for k in range(1, 9)),
      "A1a lim_{x->-inf} g(x) = +inf (g(-10^k) >= 10^k - 1)")
check(abs(exp(-1e3)) < 1e-300, "A1a e^x -> 0 at -inf (e^-1000 underflows)")
check(all(g(float(x)) > 1e3 * x for x in [20, 50, 100, 300]),
      "A1a lim_{x->+inf} g(x) = +inf (g(x) > 1000x for x = 20..300)")
for x in [2.0, 9.0, 30.0]:
    check(close(g(x), x * (exp(x) / x - 1 - 1 / x)),
          f"A1a rewrite under lim: e^x - x - 1 = x(e^x/x - 1 - 1/x) at x = {x}")
check(exp(50) / 50 > 1e19 and exp(100) / 100 > exp(50) / 50, "A1a known limit e^x / x -> +inf")

# A1b: g'(x) = e^x - 1, minimum g(0) = 0
for x in [-3.0, -0.4, 0.0, 0.7, 2.2]:
    check(close(numder(g, x), dg(x), 1e-6), f"A1b g'(x) = e^x - 1 matches finite differences at x = {x}")
check(all(dg(x) < 0 for x in neg) and all(dg(x) > 0 for x in pos), "A1b g' < 0 on ]-inf,0[, g' > 0 on ]0,+inf[ (dense)")
check(g(0.0) == 0.0, "A1b g(0) = e^0 - 0 - 1 = 0")
check(min(g(x) for x in allx) >= 0.0, "A1b minimum of g is g(0) = 0 (dense)")

# A1c: e^x >= x + 1, equality only at 0
check(all(em1(x) >= x for x in allx), "A1c e^x >= x + 1 on R (dense, as e^x - 1 >= x)")
check(all(em1(x) > x for x in allx if x != 0), "A1c strict for x != 0 (dense)")
check(exp(0.0) == 0.0 + 1, "A1c slip 'e^x > x + 1 for all x' fails at x = 0 (equality)")
check(not (exp(1.0) <= 1.0 + 1), "A1c slip 'e^x <= x + 1' fails at x = 1")

# ---------------------------------------------------------------- Partie B
f = lambda x: (exp(x) + 1) / em1(x) - x
f2 = lambda x: 1 - x + 2 / em1(x)
df = lambda x: -(exp(2 * x) + 1) / em1(x) ** 2

# B1a: f odd
for x in [0.3, 1.0, 2.5, 7.0]:
    check(close(f(-x), -f(x)), f"B1a f(-x) = -f(x) at x = {x}")
    a = (exp(-x) + 1) / (exp(-x) - 1) + x
    b = (1 + exp(x)) / (1 - exp(x)) + x
    check(close(f(-x), a) and close(a, b), f"B1a chain f(-x) = (e^-x + 1)/(e^-x - 1) + x = (1 + e^x)/(1 - e^x) + x at x = {x}")
    check(close(b, -((exp(x) + 1) / (exp(x) - 1) - x)), f"B1a (1 + e^x)/(1 - e^x) + x = -f(x) at x = {x}")
slips_par = {
    "exp_negative_sign (e^x - 1)/(e^x + 1) + x": lambda x: (exp(x) - 1) / (exp(x) + 1) + x,
    "multiplies_one_part (1 + e^x)/(e^-x - 1) + x": lambda x: (1 + exp(x)) / (exp(-x) - 1) + x,
    "x_not_replaced (e^-x + 1)/(e^-x - 1) - x": lambda x: (exp(-x) + 1) / (exp(-x) - 1) - x,
    "odd_for_even f(x)": lambda x: f(x),
}
for name, s in slips_par.items():
    check(any(not close(s(x), f(-x), 1e-6) for x in [0.5, 1.0, 2.0]), f"B1a slip {name} differs from f(-x)")

# B1b: lim at 0- and 0+ ; vertical asymptote x = 0
check(all(f(-(10.0 ** -k)) < -(10.0 ** k) for k in range(2, 10)), "B1b lim_{x->0-} f(x) = -inf (f(-10^-k) < -10^k)")
check(all(f(10.0 ** -k) > 10.0 ** k for k in range(2, 10)), "B1b lim_{x->0+} f(x) = +inf (f(10^-k) > 10^k)")
check(exp(-1e-6) - 1 < 0 < exp(1e-6) - 1, "B1b e^x - 1 -> 0- on the left of 0, 0+ on the right")
check(close(exp(1e-9) + 1, 2, 1e-8), "B1b e^x + 1 -> 2 at 0")
check(f(-1e-6) < 0 < f(1e-6), "B1b slip (sides swapped: 0- -> +inf, 0+ -> -inf) contradicted at +-1e-6")

# B2a: f(x) = 1 - x + 2/(e^x - 1)
for x in [-5.0, -0.8, 0.3, 1.0, 4.0, 12.0]:
    check(close(f(x), f2(x)), f"B2a f(x) = 1 - x + 2/(e^x - 1) at x = {x}")
    check(close((exp(x) + 1) / (exp(x) - 1), (exp(x) - 1 + 2) / (exp(x) - 1)) and
          close((exp(x) - 1 + 2) / (exp(x) - 1), 1 + 2 / (exp(x) - 1)),
          f"B2a chain (e^x + 1)/(e^x - 1) = (e^x - 1 + 2)/(e^x - 1) = 1 + 2/(e^x - 1) at x = {x}")
check(any(not close(1 - x + 1 / (exp(x) - 1), f(x), 1e-6) for x in [0.5, 1.0]),
      "B2a slip '1 + 1/(e^x - 1)' (remainder 1 instead of 2) differs from f")

# B2b: lim_{x->+inf} f(x) = -inf
check(all(f2(float(x)) < -x + 1.01 for x in [10, 50, 100, 300]), "B2b lim_{x->+inf} f(x) = -inf (f(x) < 1.01 - x)")
check(2 / (exp(300) - 1) < 1e-120, "B2b 2/(e^x - 1) -> 0 at +inf")
check(abs((1 + exp(-40)) / (1 - exp(-40)) - 1) < 1e-16, "B2b (FI route) (e^x + 1)/(e^x - 1) = (1 + e^-x)/(1 - e^-x) -> 1")

# B2c: for x > 0, 0 < f(x) + x - 1 <= 2/x  (from e^x - 1 >= x > 0)
check(all(em1(x) >= x > 0 for x in pos), "B2c e^x - 1 >= x > 0 for x > 0 (dense, from A1c)")
check(all(0 < 2 / em1(x) <= 2 / x for x in pos), "B2c 0 < 2/(e^x - 1) <= 2/x for x > 0 (dense)")
check(all(0 < f(x) + x - 1 <= 2 / x * (1 + 1e-12) for x in pos30), "B2c 0 < f(x) + x - 1 <= 2/x on ]0, 30] (dense, direct)")
check(all(close(f(x) + x - 1, 2 / em1(x), 1e-6) for x in [0.01, 0.5, 2.0, 9.0]),
      "B2c f(x) + x - 1 = 2/(e^x - 1) (so the closed-form chain above holds on ]0, 40])")
check(not (2 / (exp(1.0) - 1) >= 2 / 1.0), "B2c slip (inverse not reversed) '2/(e^x - 1) >= 2/x' fails at x = 1")
check(not (0 < f(-1.0) + (-1.0) - 1), "B2c slip (claimed on R*) '0 < f(x) + x - 1' fails at x = -1")

# B2d: Delta : y = -x + 1 asymptote at +inf ; (C) above Delta on ]0,+inf[
check(all(2 / x < 1e-6 for x in [1e7, 1e9]), "B2d lim_{x->+inf} 2/x = 0 (squeeze bound)")
gaps = [2 / em1(float(x)) for x in [10, 20, 40, 80]]
check(all(close(f(float(x)) - (-x + 1), 2 / em1(float(x)), 1e-5) for x in [1, 5, 10]),
      "B2d f(x) - (-x + 1) = 2/(e^x - 1) (direct, x = 1, 5, 10)")
check(all(gaps[i + 1] < gaps[i] for i in range(3)) and gaps[-1] < 1e-30,
      "B2d lim_{x->+inf} (f(x) - (-x + 1)) = lim 2/(e^x - 1) = 0 (3.6e-35 at 80)")
check(all(f(x) - (-x + 1) > 0 for x in pos30) and all(2 / em1(x) > 0 for x in pos), "B2d (C) above Delta on ]0,+inf[ (dense)")
check(all(f(x) - (-x + 1) < 0 for x in neg30) and all(2 / em1(x) < 0 for x in neg), "B2d (not asked) (C) below Delta on ]-inf,0[ (dense)")
check(abs((f2(80.0) + 80.0) - 1) < 1e-12, "B2d slip 'y = -x' : lim (f(x) + x) = 1, not 0")

# B2e: by oddness, lim_{-inf} f = +inf and Delta' : y = -x - 1 asymptote at -inf ; (C) below Delta'
check(all(f2(-float(x)) > x - 1.01 for x in [10, 50, 100, 300]), "B2e lim_{x->-inf} f(x) = +inf (f(-t) = -f(t) > t - 1.01)")
for x in [-0.5, -3.0, -12.0]:
    check(close(f(x) - (-x - 1), 2 * exp(x) / (exp(x) - 1)), f"B2e f(x) - (-x - 1) = 2 + 2/(e^x - 1) = 2e^x/(e^x - 1) at x = {x}")
gaps2 = [2 * exp(-float(x)) / em1(-float(x)) for x in [10, 20, 40]]
check(all(abs(gaps2[i + 1]) < abs(gaps2[i]) for i in range(2)) and abs(gaps2[-1]) < 1e-16,
      "B2e lim_{x->-inf} (f(x) - (-x - 1)) = 0")
check(all(f(x) - (-x - 1) < 0 for x in neg30) and all(2 * exp(x) / em1(x) < 0 for x in neg), "B2e (C) below Delta' on ]-inf,0[ (dense)")
for x in [-2.0, 0.0, 3.0]:
    check(-(-(-x) + 1) == -x - 1, f"B2e the image of Delta by the symmetry of centre O is y = -x - 1 (x = {x})")
gap_axial = f2(-40.0) - (-40.0 + 1)
check(abs(gap_axial - 78) < 1e-9, f"B2e slip 'y = x + 1' (an axial symmetry) at -inf: the gap f(-40) - (-39) = {gap_axial:.6f}, not near 0")

# B3a: f'(x) = -(e^{2x} + 1)/(e^x - 1)^2
for x in [-6.0, -1.3, -0.2, 0.2, 0.9, 1.54, 5.0]:
    check(close(numder(f, x), df(x), 1e-6), f"B3a f'(x) = -(e^2x + 1)/(e^x - 1)^2 matches finite differences at x = {x}")
    q = (exp(x) * (exp(x) - 1) - (exp(x) + 1) * exp(x)) / (exp(x) - 1) ** 2
    check(close(q, -2 * exp(x) / (exp(x) - 1) ** 2), f"B3a ((e^x+1)/(e^x-1))' = -2e^x/(e^x - 1)^2 at x = {x}")
    check(close(q - 1, df(x)), f"B3a -2e^x/(e^x - 1)^2 - 1 = -(e^2x + 1)/(e^x - 1)^2 at x = {x}")
slips_df = {
    "quotient_sign 2e^2x/(e^x-1)^2 - 1": lambda x: 2 * exp(2 * x) / (exp(x) - 1) ** 2 - 1,
    "den_not_squared -2e^x/(e^x-1) - 1": lambda x: -2 * exp(x) / (exp(x) - 1) - 1,
    "linear_term_dropped -2e^x/(e^x-1)^2": lambda x: -2 * exp(x) / (exp(x) - 1) ** 2,
    "linear_term_sign -2e^x/(e^x-1)^2 + 1": lambda x: -2 * exp(x) / (exp(x) - 1) ** 2 + 1,
}
for name, s in slips_df.items():
    check(any(not close(s(x), df(x), 1e-6) for x in [0.5, 1.0, 2.0]), f"B3a slip {name} differs from f'")

# B3b: f' < 0 on R*, f strictly decreasing on each interval (not on R*)
check(all(df(x) < 0 for x in nonzero), "B3b f'(x) < 0 on R* (dense)")
fn = [f(x) for x in neg]
fp = [f(x) for x in pos]
check(all(fn[i] > fn[i + 1] for i in range(len(fn) - 1)), "B3b f strictly decreasing on ]-inf, 0[ (dense)")
check(all(fp[i] > fp[i + 1] for i in range(len(fp) - 1)), "B3b f strictly decreasing on ]0, +inf[ (dense)")
check(f(-1.0) < f(1.0), "B3b slip 'f decreasing on R*' contradicted: f(-1) < f(1)")

# B4: unique alpha in ]0,+inf[, 1.54 < alpha < 1.55 ; solutions -alpha and alpha
lo, hi = 1.5, 1.6
check(f(lo) > 0 > f(hi), f"B4 f(1.5) = {f(1.5):.4f} > 0 > f(1.6) = {f(1.6):.4f}")
for _ in range(200):
    mid = (lo + hi) / 2
    if f(mid) > 0:
        lo = mid
    else:
        hi = mid
alpha = (lo + hi) / 2
check(abs(f(alpha)) < 1e-12, f"B4 bisection: alpha = {alpha:.10f}")
check(f(1.54) > 0 > f(1.55), f"B4 f(1.54) = {f(1.54):.6f} > 0 > f(1.55) = {f(1.55):.6f}")
check(1.54 < alpha < 1.55, "B4 1.54 < alpha < 1.55")
check(1.5 < alpha < 1.6, "B4 (10^-1) 1.5 < alpha < 1.6")
check(sum(1 for i in range(len(fp) - 1) if fp[i] > 0 >= fp[i + 1]) == 1, "B4 exactly one sign change on ]0,+inf[ (dense)")
check(sum(1 for i in range(len(fn) - 1) if fn[i] > 0 >= fn[i + 1]) == 1, "B4 exactly one sign change on ]-inf,0[ (dense)")
check(abs(f(-alpha)) < 1e-12, "B4 f(-alpha) = -f(alpha) = 0: the solutions in R* are -alpha and alpha")
check(f(1.53) > 0 and f(1.54) > 0, "B4 slip '1.53 < alpha < 1.54' (one step low): f(1.53), f(1.54) both > 0")
check(f(1.55) < 0 and f(1.56) < 0, "B4 slip '1.55 < alpha < 1.56' (one step high): f(1.55), f(1.56) both < 0")
check(close(exp(alpha), (alpha + 1) / (alpha - 1), 1e-9), "B4 (not asked) e^alpha = (alpha + 1)/(alpha - 1)")

# B5: values for the curve
check(close(f(1.0), (math.e + 1) / (math.e - 1) - 1), f"B5 f(1) = (e + 1)/(e - 1) - 1 = {f(1.0):.4f}")
check(close(f(math.log(2)), 3 - math.log(2)), f"B5 f(ln 2) = 3 - ln 2 = {f(math.log(2)):.4f}")
check(close(f(math.log(3)), 2 - math.log(3)), f"B5 f(ln 3) = 2 - ln 3 = {f(math.log(3)):.4f}")
check(close(df(math.log(2)), -5.0), "B5 f'(ln 2) = -(4 + 1)/1 = -5")

print(f"all {count} checks passed")
