"""Independent exact checks for the diameter, bisector and tangent problem."""
from fractions import Fraction


def delta(p, q):
    return q[0] - p[0], q[1] - p[1]


def squared(p, q):
    x, y = delta(p, q)
    return x*x + y*y


def on_line(p, line):
    a, b, c = line
    return a*p[0] + b*p[1] + c == 0


def perpendicular(u, v):
    return u[0]*v[0] + u[1]*v[1] == 0


def check():
    A, B, C, E = (-1, -3), (5, 5), (-2, 4), (1, 8)
    I = tuple(Fraction(a + b, 2) for a, b in zip(A, B))
    r2 = squared(I, A)
    assert I == (2, 1) and squared(A, B) == 100
    assert squared(I, B) == r2 == 25
    # Compare coefficients after expanding the two squares.
    assert (-2*I[0], -2*I[1], I[0]**2 + I[1]**2 - r2) == (-4, -2, -20)
    assert squared(I, C) == r2 and perpendicular(delta(C, A), delta(C, B))
    bisector = (3, 4, -10)
    assert delta(I, C) == (-4, 3) and delta(A, B) == (6, 8)
    assert all(on_line(p, bisector) for p in (I, C))
    assert perpendicular(delta(I, C), delta(A, B))
    assert squared(C, A) == squared(C, B) == 50
    tangent = (-4, 3, -20)
    assert tangent[:2] == delta(I, C)
    assert all(on_line(p, tangent) for p in (C, E))
    # Along C + t CE, the squared distance to I is 25 + 25 t².
    # The linear coefficient vanishes and the only contact is at t = 0.
    assert perpendicular(delta(I, C), delta(C, E))
    assert squared(C, E) == squared(I, C) == 25
    assert squared(I, E) == 50 > r2
    print('2s-gan-4: all eight parts checked exactly')


if __name__ == '__main__':
    check()
