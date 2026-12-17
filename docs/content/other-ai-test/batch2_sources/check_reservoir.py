"""Check the reservoir exercise by exact recurrence and geometric identities."""
from fractions import Fraction as F

q = 1 - F(1, 3)
fixed = 4 / (1 - q)
u = F(39)
v0 = u - fixed
assert 0 < q < 1 and fixed == 12 and v0 == 27
assert v0 / (1 - q) == 81
total = 0
first_below = None
for n in range(101):
    v = u - fixed
    total += v
    nxt = u - u / 3 + 4
    assert v == 27 * q**n > 0
    assert nxt - fixed == q * v
    assert nxt - u == -9 * q**n < 0
    assert total == 81 * (1 - q**(n + 1))
    assert (u < 18) == (n >= 4)
    if n < 5:
        assert u == [39, 30, 24, 20, F(52, 3)][n]
    if u < 18 and first_below is None:
        first_below = n
    u = nxt
assert first_below == 4
print('Reservoir checks passed for n = 0 through 100 with exact fractions.')
