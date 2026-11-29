# Capability catalogue for the coverage audit

Every sub-question of every Bac Maths paper is mapped to one or more ids below. The ids are fixed so the 18 audits can be added up. If no id fits a question, write a `GAP:` with a short description. Never stretch an id to cover something it doesn't do.

Source of the plan: [../CAPABILITIES_PLAN.md](../CAPABILITIES_PLAN.md).

## Exists today in the app (`E.`)

| Id | What it does today |
|---|---|
| E.limit | Limits written as lines (`fn_limit`, `fn_limit_lines`): limits at a bound or ±∞, the forms, asymptote reading |
| E.derivative | The derivative as lines (`fn_derivative`), with excluded points |
| E.variation | Variation table and sign of f′ (`fn_variation`) |
| E.tangent | Equation of a tangent (`fn_tangent`) |
| E.relation | An inequality or equality between expressions, the position of two curves, a bound (`fn_relation`, `fn_encadrement`) |
| E.equiv | Equivalent expressions, rewriting a form (`fn_equiv`, `fn_rewrite`) |
| E.parity | Even or odd function (`fn_parity`) |
| E.sketch | A rough sketch of a curve, as a pick (`fn_sketch`); not a full « tracer » |
| E.alpha | α by the intermediate value theorem with a given bracket (the `alpha` kind) |
| E.calc | A value computed as lines (exact or decimal), any subject the parser can read (real numbers only) |
| E.pick | A plain pick among cards (one right sentence) |
| P.count | Counting (combinations, arrangements, products) |
| P.event | Events, complement, « au moins un » |
| P.law | Probability law of a random variable |
| P.tree | Probability tree, total probability |
| P.binomial | Binomial law, its terms, its expectation and variance |
| P.moments | Expectation, variance, standard deviation |

## Planned (`C1` to `C21`, from the plan)

### C1 · proofs
| Id | Proof shape |
|---|---|
| C1.chain | A straight chain: step → step → donc |
| C1.equiv | A chain of ⇔ (« si et seulement si », an equation solved by equivalences, a set of points) |
| C1.cases | A case split (« si x ≡ 0, 1, 2 [3] … », by the sign, by the parity) |
| C1.induction | Proof by induction (initialisation, hérédité) |
| C1.counter | True/false with a counter-example or a justification |
| C1.reason | Only a one-line justification (« justifier que… ») |

### Analysis
| Id | What |
|---|---|
| C5.primitive | A primitive, checked by its derivative |
| C5.value | The value of an integral |
| C5.ipp | Integration by parts |
| C5.bound | Bounding an integral (integrating an inequality, positivity, order) |
| C5.area | An area (between curves, with the position first) |
| C5.Fx | A function defined by an integral, F′ = f, a change of bound |
| C5.riemann | Riemann sums |
| C5.volume | A volume of revolution |
| C6.explicit | A sequence given by its formula |
| C6.recursive | A sequence by recurrence uₙ₊₁ = f(uₙ) |
| C6.integral | A sequence of integrals Iₙ |
| C6.implicit | A sequence defined by an equation (αₙ with f(αₙ) = n) |
| C6.monotone | Monotony of a sequence |
| C6.bound | Bounds of a sequence |
| C6.limit | The limit of a sequence (comparison, squeeze, n·Iₙ) |
| C6.sum | Σ, telescoping, a geometric sum |
| C7.bijection | f is a bijection from I onto J |
| C7.inverse | The explicit f⁻¹, its values |
| C7.inverse_derivative | (f⁻¹)′ |
| C7.symmetric | The curve of f⁻¹ (symmetric about y = x) |
| C8.draw | « Tracer (C) »: key points, asymptotes, tangents on a plot |
| C8.read | Reading a value, a sign or a property off a given curve or table |
| C9.one_sided | Continuity or derivability at a point, one side |
| C9.extension | Extension by continuity |
| C9.second | f″, convexity, inflection point |
| C9.ivt | Intermediate value theorem in general (not only α) |
| C9.mvt | Mean value inequality (inégalité des accroissements finis) |

### Probability
| Id | What |
|---|---|
| C10.conditional | Conditional probability, Bayes |
| C10.independence | Independence (also with parameters) |
| C10.geometric | Rank of the first success, geometric law |
| C10.smallest_n | « The smallest n such that… » (with ln) |

### Arithmetic (C11 engine, C12 lines and components)
| Id | What |
|---|---|
| A.gcd | gcd, Euclid's algorithm, coprime |
| A.bezout | Solving ax + by = c in ℤ² (particular solution, Gauss) |
| A.congruence | A ≡ line, congruence rules |
| A.residues | A table of residues (squares, cubes, x² − x mod n) |
| A.powers | Powers mod n, their cycle, last digits |
| A.fermat | Fermat's little theorem |
| A.system | A system of congruences, solving modulo a product |
| A.divisibility | Divisibility, parity, primes |
| A.lattice | Integer points on a line, plane or curve |

### Complex numbers (C13 engine, C14 ComplexPlane)
| Id | What |
|---|---|
| Z.forms | Algebraic, trigonometric and exponential form, modulus, argument, conjugate |
| Z.equation | A 2nd-degree equation, roots, sum and product |
| Z.param | Points or values with a parameter θ, m |
| Z.map | A map z ↦ z′ (fixed points, images) |
| Z.locus | A set of points (circle, line, half-line) |
| Z.geometry | Alignment, orthogonality, a triangle's nature, an area, from affixes |
| Z.construct | Placing a point from its affix on the annexe |

### Plane transformations (C15 engine, C16 GeometryCanvas, C17 reasoning)
| Id | What |
|---|---|
| T.image | The image of a point, a line, a circle or a figure |
| T.classify | The nature of a map or a composition (rotation, glide reflection, similitude…) |
| T.elements | Its elements: angle, ratio, centre, axis, vector |
| T.from_points | Finding the map from points and their images (existence, uniqueness) |
| T.compose | Composing maps, writing a map as a composition |
| T.complex | The complex form z′ = az + b or a z̄ + b |
| T.angle | Oriented angles and lengths from the maps |
| T.construct | A construction on the figure (centre, axis, image point) |
| T.locus | The locus of a point as a parameter moves |

### Other chapters
| Id | What |
|---|---|
| S.space | Space geometry: planes, lines, spheres, intersections (C18) |
| D.ode | Differential equations (C19) |
| ST.stats | Statistics (C20) |
| K.conic | Conics (C21) |

### Shared
| Id | What |
|---|---|
| X.interpret | « Interpréter graphiquement »: the meaning of a result (asymptote, tangent, area) |
| X.construct | A construction on an annexe that is not a transformation (a point on a curve, a tree) |
| X.reasons | Needs the shared library of reason cards (theorems and properties) |

## Added after the audit (2026-11-29)

For the second mapping of the gap rows. See [REPORT.md](REPORT.md) and the plan's « Added after the coverage audit ».

| Id | What |
|---|---|
| C1.contradiction | Proof by contradiction, « il n'existe pas » |
| C1.analysis_synthesis | Analyse then synthèse, double implication |
| C1.inclusion | Double inclusion |
| C1.open | An open question that accepts any right chain among several |
| C22.reasons | A card from the shared reason library (any subject, synthetic geometry included) |
| C23.param | An integer parameter (n, k, m, p, a, d) inside a line |
| C24.relation | A line true only through a defining relation or a constraint |
| C25.angle | An oriented-angle line (u⃗, v⃗) ≡ θ [2π], Chasles for angles, an angle equation mod π |
| C25.vector | A vector or scalar-product line |
| F.claim | A plain figure claim checked from coordinates (figure engine) |
| F.random | A figure checked on random instances (non-special angle, free width) |
| F.forall | A claim « for every position of a point » |
| T.tools | A construction tool: compass circle, length, angle, bisector, ratio, line ∩ circle, free point |
| C8.ruler | Curves used as rulers on an annexe |
| C8.region | Picking a region before computing an area |
| C8.shift | A curve sliding to y = φ(x + n) |
| E.change_var | A limit by a change of variable, the usual limits |
| X.branch | Branch readings: parabolic branch, vertical half-tangent |
| C7.arctan | arctan as a named function |
| Z.conj_eq | Equations and systems in z and z̄ |
| A.two_var | A residue table or congruence system in two unknowns |
| A.lcm | Congruence systems with moduli that are not coprime |
| A.prime_power | Divisors of a prime power |
| E.identify | Finding coefficients by identification |
| C10.dependent | A draw whose rule depends on an earlier draw |
| C5.symmetry | An area by symmetry about y = x |
| S.param | Space with a parameter λ, homotheties between spheres |
