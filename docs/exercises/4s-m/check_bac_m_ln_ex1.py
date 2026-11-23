"""Independent checks of every value, limit, derivative, sign and claim of
BAC_M_LN_EX1.md (our own exercise, Bac Mathematiques, fonction logarithme).

Plain python3 (no sympy: it is not installed). Limits are checked
numerically at points near the bound or far out, derivatives by central
differences, signs and inequalities by dense sampling, alpha by bisection.
Run: python3 -I docs/exercises/4s-m/check_bac_m_ln_ex1.py
"""
from fractions import Fraction as F
import math

ln = math.log
E = math.e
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


# Dense samples of ]0, +inf[: geometric from 1e-6 to 1e6, then a fine linear grid.
geo = [10 ** (-6 + 12 * k / 6000) for k in range(6001)]
lin = [k / 1000 for k in range(1, 20001)]
pts = sorted(set(geo + lin))

# ---------------------------------------------------------------- Partie A
phi = lambda x: ln(x) - x + 1
dphi = lambda x: (1 - x) / x

# A1a: limits of phi at 0+ and +inf
check(all(phi(10.0 ** -k) < -2 * k + 1 for k in range(3, 13)),
      "A1a lim_{x->0+} phi(x) = -inf (phi(10^-k) < -2k + 1, k = 3..12)")
vals = [phi(10.0 ** -k) for k in range(3, 13)]
check(all(vals[i + 1] < vals[i] for i in range(len(vals) - 1)),
      "A1a phi(10^-k) keeps decreasing as x -> 0+")
check(all(phi(10.0 ** k) < -(10.0 ** k) / 2 for k in range(2, 13)),
      "A1a lim_{x->+inf} phi(x) = -inf (phi(10^k) < -10^k/2, k = 2..12)")
for x in [2.0, 7.5, 1e3, 1e8]:
    check(close(phi(x), x * (ln(x) / x - 1 + 1 / x)),
          f"A1a rewrite under lim: ln x - x + 1 = x(ln x/x - 1 + 1/x) at x = {x:g}")
check(abs(ln(1e12) / 1e12) < 1e-10, "A1a known limit ln x / x -> 0 (2.8e-11 at 1e12)")
check(abs((ln(1e12) / 1e12 - 1 + 1 / 1e12) - (-1)) < 1e-10,
      "A1a the bracket ln x/x - 1 + 1/x tends to -1")

# A1b: lim_{x->1} phi(x)/(x-1) = 0, a limit at a number (0/0)
check(phi(1.0) == 0.0, "A1b phi(1) = ln 1 - 1 + 1 = 0 (so the quotient is 0/0 at 1)")
for k in range(3, 8):
    for s in (1, -1):
        x = 1 + s * 10.0 ** -k
        q = phi(x) / (x - 1)
        check(abs(q) < 2 * 10.0 ** -k,
              f"A1b phi(x)/(x-1) = {q:.3e} near 0 at x = 1{'+' if s > 0 else '-'}1e-{k}")
for x in [0.3, 0.9, 1.1, 4.0]:
    check(close(phi(x) / (x - 1), ln(x) / (x - 1) - 1),
          f"A1b rewrite: phi(x)/(x-1) = ln x/(x-1) - 1 at x = {x}")
check(abs(ln(1 + 1e-8) / 1e-8 - 1) < 1e-7, "A1b known limit ln x/(x-1) -> 1 at 1")
check(abs(numder(phi, 1.0)) < 1e-8, "A1b interpretation: phi'(1) = 0 (horizontal tangent at (1, 0))")

# A1c: phi'(x) = 1/x - 1 = (1 - x)/x, variations, maximum 0 at 1
for x in [0.05, 0.3, 0.7, 1.0, 1.9, 3.3, 12.0]:
    check(close(numder(phi, x), dphi(x), 1e-6),
          f"A1c phi'(x) = (1-x)/x matches finite differences at x = {x}")
    check(close(1 / x - 1, dphi(x)), f"A1c 1/x - 1 = (1-x)/x at x = {x}")
check(all(dphi(x) > 0 for x in pts if x < 1) and all(dphi(x) < 0 for x in pts if x > 1),
      "A1c phi' > 0 on ]0,1[ and phi' < 0 on ]1,+inf[ (dense)")
check(phi(1.0) == 0.0 and max(phi(x) for x in pts) <= 0.0,
      "A1c maximum of phi is phi(1) = 0 (dense)")

# A1d: ln x <= x - 1, equality only at 1
check(all(ln(x) <= x - 1 for x in pts), "A1d ln x <= x - 1 on ]0,+inf[ (dense)")
check(all(ln(x) < x - 1 for x in pts if abs(x - 1) > 1e-6), "A1d strict for x != 1 (dense)")
check(ln(1.0) == 1 - 1, "A1d equality at x = 1")

# A2: x^2 - ln x >= x^2 - x + 1 = (x - 1/2)^2 + 3/4 > 0
check(all(x * x - ln(x) >= x * x - x + 1 - 1e-12 for x in pts),
      "A2 x^2 - ln x >= x^2 - x + 1 (from ln x <= x - 1, dense)")
rats = [F(p, q) for p in range(-40, 41) for q in range(1, 9)]
check(all(r * r - r + 1 == (r - F(1, 2)) ** 2 + F(3, 4) for r in rats),
      "A2 x^2 - x + 1 = (x - 1/2)^2 + 3/4 (exact, 648 rationals)")
check(all(x * x - x + 1 >= 0.75 for x in pts), "A2 x^2 - x + 1 >= 3/4 > 0 (dense)")
check(all(x * x - ln(x) > 0 for x in pts), "A2 x^2 - ln x > 0 on ]0,+inf[ (dense)")
m = 1 / math.sqrt(2)
check(close(m * m - ln(m), (1 + ln(2)) / 2) and min(x * x - ln(x) for x in pts) >= (1 + ln(2)) / 2 - 1e-9,
      f"A2 (not asked) min of x^2 - ln x is (1 + ln 2)/2 = {(1 + ln(2)) / 2:.6f} at 1/sqrt(2)")

# ---------------------------------------------------------------- Partie B
f = lambda x: x - 1 + (1 + ln(x)) / x
df = lambda x: (x * x - ln(x)) / (x * x)

# B1a: lim_{x->0+} f(x) = -inf ; vertical asymptote x = 0
check(all(f(10.0 ** -k) < -(10.0 ** k) for k in range(2, 13)),
      "B1a lim_{x->0+} f(x) = -inf (f(10^-k) < -10^k, k = 2..12)")
for x in [1e-3, 1e-9]:
    check(close((1 + ln(x)) / x, (1 + ln(x)) * (1 / x)),
          f"B1a (1 + ln x)/x = (1 + ln x)(1/x) at x = {x:g}, -inf times +inf")

# B1b: lim_{x->+inf} f(x) = +inf ; asymptote Delta : y = x - 1
check(all(f(10.0 ** k) > 10.0 ** k - 2 for k in range(2, 13)),
      "B1b lim_{x->+inf} f(x) = +inf (f(10^k) > 10^k - 2)")
for x in [3.0, 50.0, 1e6]:
    check(close(f(x), x - 1 + 1 / x + ln(x) / x),
          f"B1b rewrite: f(x) = x - 1 + 1/x + ln x/x at x = {x:g}")
    check(close(f(x) - (x - 1), 1 / x + ln(x) / x, 1e-7),
          f"B1b f(x) - (x - 1) = 1/x + ln x / x at x = {x:g}")
gaps = [(1 + ln(10.0 ** k)) / 10.0 ** k for k in range(2, 13)]
check(all(gaps[i + 1] < gaps[i] for i in range(len(gaps) - 1)) and gaps[-1] < 1e-10,
      "B1b lim_{x->+inf} (f(x) - (x - 1)) = 0 (2.9e-11 at 1e12)")
check(abs(-1 + 1 / 1e8 + ln(1e8) / 1e8 - (-1)) < 1e-6 and close(f(1e4) - 1e4, -1 + 1 / 1e4 + ln(1e4) / 1e4),
      "B1b slip (Delta written y = x): lim (f(x) - x) = lim (-1 + 1/x + ln x/x) = -1, not 0")
check(abs((f(10.0 ** 6) - (10.0 ** 6 - 1)) - (1 + ln(1e6)) / 1e6) < 1e-8,
      "B1b f(10^6) - (10^6 - 1) = (1 + ln 10^6)/10^6 (floating check)")

# B1c: position of (C) and Delta: sign of (1 + ln x)/x, zero at 1/e
d = lambda x: (1 + ln(x)) / x
inv_e = 1 / E
check(all(d(x) < 0 for x in pts if x < inv_e - 1e-9), "B1c f(x) - (x - 1) < 0 on ]0, 1/e[ (dense): (C) below Delta")
check(all(d(x) > 0 for x in pts if x > inv_e + 1e-9), "B1c f(x) - (x - 1) > 0 on ]1/e, +inf[ (dense): (C) above Delta")
check(abs(d(inv_e)) < 1e-12, "B1c they meet at x = 1/e (1 + ln(1/e) = 0)")
check(close(f(inv_e), inv_e - 1), f"B1c f(1/e) = 1/e - 1 = {inv_e - 1:.6f}, the point B(1/e, 1/e - 1) on Delta")
check(close(inv_e, math.exp(-1)), f"B1c 1/e = e^-1 = {inv_e:.6f}")
# typical mistakes, all detected by sampling
check(d(1.0) > 0, "B1c slip 'x > e' (threshold e instead of 1/e): its claim '< 0 on ]0, e[' fails at x = 1 (value 1)")
def defined(x):
    try:
        d(x)
        return True
    except ValueError:
        return False
check(not defined(-0.5) and not defined(0.0) and all(defined(x) for x in pts),
      "B1c slip ']-inf, 1/e[' leaves the domain: (1 + ln x)/x is undefined at -0.5 and 0")

# B2a: f'(x) = (x^2 - ln x)/x^2
for x in [0.02, 0.2, 0.47, 1.0, 2.5, 9.0, 40.0]:
    check(close(numder(f, x), df(x), 1e-6), f"B2a f'(x) = (x^2 - ln x)/x^2 matches finite differences at x = {x}")
    check(close(1 + ((1 / x) * x - (1 + ln(x))) / (x * x), df(x)),
          f"B2a quotient rule 1 + ((1/x)x - (1 + ln x))/x^2 = (x^2 - ln x)/x^2 at x = {x}")
    check(close(1 - ln(x) / (x * x), df(x)), f"B2a middle form 1 - ln x / x^2 at x = {x}")

# B2b: f' > 0, f strictly increasing
check(all(df(x) > 0 for x in pts), "B2b f'(x) > 0 on ]0,+inf[ (dense, from A2)")
fs = [f(x) for x in pts]
check(all(fs[i] < fs[i + 1] for i in range(len(fs) - 1)), "B2b f strictly increasing on the dense grid")

# B3: unique alpha with f(alpha) = 0, 0.47 < alpha < 0.48
lo, hi = 0.4, 0.5
check(f(lo) < 0 < f(hi), f"B3 f(0.4) = {f(0.4):.4f} < 0 < f(0.5) = {f(0.5):.4f}")
for _ in range(200):
    mid = (lo + hi) / 2
    if f(mid) < 0:
        lo = mid
    else:
        hi = mid
alpha = (lo + hi) / 2
check(abs(f(alpha)) < 1e-12, f"B3 bisection: alpha = {alpha:.10f}")
check(f(0.47) < 0 < f(0.48), f"B3 f(0.47) = {f(0.47):.6f} < 0 < f(0.48) = {f(0.48):.6f}")
check(0.47 < alpha < 0.48, "B3 0.47 < alpha < 0.48")
check(0.4 < alpha < 0.5, "B3 (10^-1) 0.4 < alpha < 0.5")
check(sum(1 for i in range(len(fs) - 1) if fs[i] < 0 <= fs[i + 1]) == 1,
      "B3 exactly one sign change of f on the dense grid")
check(f(0.46) < 0 and f(0.47) < 0, "B3 slip '0.46 < alpha < 0.47' (one step low): f(0.46), f(0.47) both < 0")
check(f(0.48) > 0 and f(0.49) > 0, "B3 slip '0.48 < alpha < 0.49' (one step high): f(0.48), f(0.49) both > 0")
check(round(alpha, 2) == 0.47, "B3 alpha rounds to 0.47 (an 'alpha = 0.47' line is not an encadrement)")
check(close(ln(alpha), -alpha ** 2 + alpha - 1, 1e-9), "B3 (not asked) ln(alpha) = -alpha^2 + alpha - 1")

# B4a: tangent at A(1, 1) parallel to Delta, T : y = x
check(df(1.0) == 1.0, "B4a f'(1) = (1 - ln 1)/1 = 1, the slope of Delta : T parallel to Delta")
check(f(1.0) == 1.0, "B4a f(1) = 0 + (1 + 0)/1 = 1, A(1, 1)")
for x in [-3.0, 0.0, 0.5, 2.0, 10.0]:
    check(df(1.0) * (x - 1) + f(1.0) == x, f"B4a f'(1)(x - 1) + f(1) = x at x = {x}")
check(df(1.0) * (2 - 1) - f(1.0) == 0.0 and 2 - 2 != 2,
      "B4a slip y = f'(1)(x-1) - f(1) gives x - 2 (differs from x)")
check(f(1.0) == df(1.0), "B4a coincidence: f(1) = f'(1) = 1, so swapping them is not seen")

# B4b: f(x) - x = phi(x)/x <= 0, (C) below T, A only common point
for x in [0.1, 0.47, 1.0, 3.0, 25.0]:
    check(close(f(x) - x, phi(x) / x), f"B4b f(x) - x = phi(x)/x at x = {x}")
    check(close(f(x) - x, -1 + (1 + ln(x)) / x), f"B4b f(x) - x = -1 + (1 + ln x)/x at x = {x}")
    check(close(-1 + (1 + ln(x)) / x, (-x + 1 + ln(x)) / x), f"B4b -1 + (1 + ln x)/x = (-x + 1 + ln x)/x at x = {x}")
check(all(f(x) - x <= 1e-12 for x in pts), "B4b f(x) - x <= 0 on ]0,+inf[ (dense): (C) below T")
check(all(f(x) - x < 0 for x in pts if abs(x - 1) > 1e-6), "B4b strict for x != 1: A(1, 1) is the only common point")

# B5: values for the curve
check(close(f(E), E - 1 + 2 / E), f"B5 f(e) = e - 1 + 2/e = {f(E):.4f}")
check(close(f(2.0), 1 + (1 + ln(2)) / 2), f"B5 f(2) = 1 + (1 + ln 2)/2 = {f(2.0):.4f}")
check(close(f(0.5), -0.5 + 2 * (1 - ln(2))), f"B5 f(1/2) = -1/2 + 2(1 - ln 2) = {f(0.5):.4f}")

# Known wrong derivatives: each differs from the right one at a sample (so the board can name it).
slips_dphi = {
    "sign_lost 1/x + 1": lambda x: 1 / x + 1,
    "constant_derivative_kept 1/x - 1 + 1": lambda x: 1 / x,
    "ln_derivative 1/x^2 - 1": lambda x: 1 / (x * x) - 1,
}
for name, s in slips_dphi.items():
    check(any(not close(s(x), dphi(x), 1e-6) for x in [0.5, 2.0, 3.0]), f"A1c slip {name} differs from phi'")
slips_df = {
    "quotient_sign (x^2 + 2 + ln x)/x^2": lambda x: (x * x + 2 + ln(x)) / (x * x),
    "den_not_squared (x - ln x)/x": lambda x: (x - ln(x)) / x,
    "linear_term_dropped -ln x / x^2": lambda x: -ln(x) / (x * x),
    "constant_derivative_kept (x^2 + x - ln x)/x^2": lambda x: (x * x + x - ln(x)) / (x * x),
}
for name, s in slips_df.items():
    check(any(not close(s(x), df(x), 1e-6) for x in [0.5, 2.0, 3.0]), f"B2a slip {name} differs from f'")
check(ln(2.0) > 2 - 1 - 1 and not (ln(2.0) >= 2 - 1), "A1d slip 'ln x >= x - 1' fails at x = 2")
check(not (4 - ln(2.0) <= 4 - 2 + 1), "A2 slip (flip forgotten) 'x^2 - ln x <= x^2 - x + 1' fails at x = 2")
check(not (phi(1e6) > 0) and phi(1e6) < -9e5, "A1a slip '+inf' at +inf (ln x taken as dominant) contradicted")

print(f"all {count} checks passed")
