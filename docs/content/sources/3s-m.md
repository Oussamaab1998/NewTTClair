# A3 sources: 3ème année Mathématiques (`3s-m`)

`reviewed: false`. Read 2026-12-06. Question types are in my own words; nothing is copied.

## 1. Sources read (48 documents; 36 from school year 2018-19 or later)

How to read the links:
- **sg:N** = `https://www.sigmaths.net/up_docs/details.php?doc_id=N` (sigmaths.net, the PDF opens from that page).
- **dv:xxxxxxxx** = a devoir.tn file in the listing page `https://www.devoir.tn/secondaire/3-ème-années/Mathématiques/Mathématiques/Devoirs/<Devoirs-de-contrôle-n°1|…n°2|…n°3|Devoirs-de-synthèse-n°1|…n°2>.html`. The file names contain a teacher's name, so they are not copied; the 8-letter id resolves in `/private/tmp/claude-501/s/588690039716/scratchpad/a3-3mse/manifest.tsv`.
- DC = devoir de contrôle, DS = devoir de synthèse. Years are school years.
- Chapter codes: gen=generalites-sur-les-fonctions, cont=continuite, lim=limites-et-continuite, asy=limites-et-asymptotes, nd=nombre-derive, fd=fonction-derivee, etu=etude-de-fonctions, trf=fonctions-trigonometriques, sui=suites-reelles, lsu=limites-de-suites-reelles, sta=statistiques, pro=probabilites, psp=produit-scalaire-dans-le-plan, ang=angles-orientes, tri=trigonometrie, rot=rotations, cpx=nombres-complexes, den=denombrement, div=divisibilite, prm=nombres-premiers, vec=vecteurs-de-l-espace, psv=produit-scalaire-et-vectoriel-espace, dpl=droites-plans-sphere.

| Source | Kind | Year | Chapters |
|---|---|---|---|
| sg:372, sg:491 | DC1 | 2018-19 | gen cont lim psp ang |
| sg:492, sg:405, sg:396 | DC1 | 2019-20 | gen cont lim ang psp |
| sg:494, sg:493 | DC1 | 2020-21 | gen lim cont psp |
| sg:495 / sg:496 | DC1 | 2021-22 / 2022-23 | gen lim cont psp |
| sg:402, sg:407 | DC2 | 2019-20 | etu rot cpx tri |
| sg:567 | DC2 | 2019-20 | nd fd asy div prm tri |
| sg:568, sg:570, dv:9464aafd | DC2 | 2020-21 | nd fd asy tri div |
| sg:572 / sg:574 | DC2 | 2021-22 / 2022-23 | nd fd etu tri / sui div etu rot |
| sg:362 / sg:359 | DC3 | 2016-17 / 2017-18 | etu cpx den |
| dv:48666a1c | DC3 | 2021-22 | sui trf pro |
| sg:363 / sg:360 | DC4 | 2016-17 / 2017-18 | trf sui div prm |
| sg:314 | DS1 | 2017-18 | nd asy ang tri |
| sg:497, sg:399, sg:498, sg:406 | DS1 | 2018-19, 3 × 2019-20 | lim cont asy nd tri ang cpx(polar) |
| sg:499, sg:500, sg:501 | DS1 | 2020-21, 2021-22, 2022-23 | lim cont asy nd tri ang psp |
| Tadris example (inside devoir.tn DS1 page, 2 copies) | DS1 | 2023-24 | lim cont ang. Listed under BOTH the Maths and Sc. exp pages: class unsure |
| sg:381, dv:5fd400f1 | DS2 | 2018-19 | etu fd den cpx nd |
| sg:361 | DS2 | 2017-18 | sui lsu nd etu div |
| sg:408, sg:404 | DS2 | 2019-20 | nd fd trf etu cpx den |
| sg:395 / dv:29f3a47b / sg:409 | DS3 | 2016-17 / 2018-19 / 2019-20 | psv dpl vec div sui / psv dpl trf fd / dpl pro sui tri |
| sg:434, sg:432, sg:433, sg:435 | séries | 2019-20 | psp ang rot lim asy |
| dv:c5078e72, dv:f70d95ce, dv:efb33f38, dv:7271003b, dv:8b7511ba | DC3 / DS3 | 2013-14, 2015-16 ×2, 2010-11 ×2 | vec psv dpl den div sui sta (older, for chapters the recent ones miss) |

**Not read:** 4 sigmaths DC3/DS3 files from 2009-2010 (no PDF behind the page); sg:575 (a hand-written solution of a paper already read); sg:573 and sg:502 (scans, not opened). The years of sg:359, sg:360, sg:361 are the listing's year 2018; the school year is unsure. **Readable scans** (sg:409, sg:381, séries sg:432/434) were read as page images. No file was unreadable on the Maths side.

## 2. Per chapter

**Common to every chapter** (a field is left out below when nothing differs from this): a DC is 2 h and a DS 2–3 h, 4–5 exercises, 20 points; graphs come on an annexe sheet; no QCM except the one dated Tadris example; formulas as printed. Notation used by these teachers: «A*B» for a midpoint, «E(x)», «f′g(a)» and «f′d(a)», «dét(u,v)», «∧» for the vector product, «(a∧b)» and «(a∨b)» for pgcd and ppcm, «tg» (rare). Counts are my tally, ±1.

### gen — Généralités sur les fonctions
- **Types:** a rational f (x²/(x²+4x+5), (3x²+4x+3)/(x²+1)) is bounded: minorée by m, majorée by M, then «are m and M extrema?» 6/9 DC1; partie entière E(x) (draw x−E(x), domain of √E(f(x)), solve f(E(x))=k) 7/9; graph reading of f (domain, f(I), antécédents, number of solutions of f(x)=k) 7/9; parity from f(−x)+a·f(x)=polynomial, then the expression of f 3/9.
- **Shape:** DC1 is 2 h, 4 exercises, 20 points: this chapter takes one of 4–7 points (bounds, partie entière), one graph exercise of 4–6, then IVT, then one geometry exercise of 7–8.
- **Formats:** annexe sheet with the curve; one dated Tadris example opens with a 4-question QCM (3 choices); no vrai/faux.
- **Notation:** «E(x)» for the floor; «majorée / minorée par», «extremum»; images written f([−2,1[).
- **Level:** basic = bounds of x²/(x²+1); devoir = functional parity + floor domain; hard = an abstract family F (f continuous, f(0)=−1, f(x)+f(1/x)=1, sg:372) then monotony by g(b)−g(a) and E(g(x)).
- **3 exercises:** (1) bounds and extrema of a rational function; (2) parity from f(−x)+3f(x)=…, then E(f(x)) questions on a graph; (3) the abstract family F.
- **Sharing with SE:** confirmed for 1 and 2 (SE devoirs ask bounded rationals and even E(f(x))); (3) is Maths-only.

### cont — Continuité
- **Types:** read intervals of continuity, f(I), «prolongeable en a ?» from a graph 8/11; «show f(x)=k has a solution in [a,b]» for a polynomial or √x+2=x², then an encadrement of amplitude 10⁻³ or 10⁻⁴ (calculator, in practice a dichotomy) 8/11; abstract IVT («∃c: 3f(0)+4f(1)=7f(c)», sg:492) 2/11; continuity of a piecewise f on each interval, then at the joint 9/11.
- **Shape:** short, 2–4 points, never alone; sg:500 names the «théorème des valeurs intermédiaires».
- **Level:** basic = IVT on x³+3x−1; devoir = graph reading + continuity of g=√(x·f(x)) or 1/E(f); hard = abstract IVT, or α=1/(α²+3) in ]0,1[.
- **3 exercises:** graph reading; IVT with an encadrement; abstract IVT (c) plus continuity on intervals.
- **Sharing:** the Sc. exp. devoirs have IVT with a sign table but no encadrement; core confirmed, encadrement is a Maths extra.

### lim — Limites et continuité
- **Types:** limit of a rational with a double root; limit of a difference of two √ at a point (conjugate), 3–4 of them in the first exercise: 9/9 DC1 and 7/9 DS1; one-sided limit with x−E(x); a piecewise f with a parameter (a=−5 for prolongement, b=1/4 for continuity at 1) 6/9.
- **Shape:** Exercise 1 of DC1, 4 points: «étudier la limite de f en a» ×4, no justification of form.
- **Notation:** «prolongeable par continuité»; one-sided limit written lim(x→3⁻).
- **Level:** basic = factor and simplify; devoir = double conjugate; hard = parameter for continuity with two radicals.
- **3 exercises:** four limits (rational, √−√, √+√, E); piecewise f with one parameter; a function with prolongement and an IVT.

### asy — Limites et comportements asymptotiques
- **Types:** oblique asymptote y=ax+b at ±∞ of f=rational or √(x²+x+1)+x, then relative position 10/15; lim f(x)/x (parabolic branch, direction) 3/15; limits read on a graph with f(x) composed in (f(x)−1)/(x−4), 1/(f(x)+3) 6/15; different asymptotes at −∞ and +∞ for the same f (y=x+4, y=2x−1/2) 5/15.
- **Shape:** the second half of a piecewise exercise (asymptotes at both ends, then derivability); 6–7 points.
- **Level:** basic = vertical + horizontal; devoir = oblique at both ends; hard = parabolic branch and f(x)−x limits.
- **3 exercises:** graph with limits of composites; a rational f (oblique); a piecewise f with √ at both ends.
- **Sharing:** SE has the rational case; the «√ at both ends» case is Maths-only (SE «sqrt(x²+5)» appears once).

### nd — Nombre dérivé
- **Types:** derivability at a joint of a piecewise f with √, interpret (half-tangents) 9/14; f′(a), f′g(a), f′d(a), and limits (f(x)−1)/(x−4), read on a graph 7/14; «a unique tangent parallel to the line 3x−4y=0, give the point» 5/14; φ(x)=(f(x)−f(a))/(x−a), study its limit 5/14; affine approximation of f(1.9) 1/14; tangent equations and demi-tangentes at several abscissas 2/14; vertical half-tangents of √(x²−2x−3) 2/14.
- **Level:** basic = read f′ on a graph; devoir = joint + parallel tangent; hard = a function with vertical half-tangents and axis of symmetry.
- **3 exercises:** graph reading with half-tangents; piecewise derivability; the parallel tangent with the point of contact.

### fd — Fonction dérivée
- **Types:** derive each piece (quotient, √u, trig) 14/14; tableau de variation 9/14; find parameters from f′ (a=24, b=4 from a tangent and a value; a cos ax + b sin x from a graph) 2/14; optimisation: area (1+cos x)sin x or triangle OMH 2/14.
- **Notation:** «f′g», «f′d».
- **Level:** hard = two curves, one f and one f′ (identify, read, fit parameters).
- **3 exercises:** tableau of a rational; piecewise with √; optimisation.

### etu — Exemples d'étude de fonctions
- **Types:** f=(x²−3x+3)/(x−2) rewritten x−1+1/(x−2), asymptotes, centre de symétrie I, tableau, plot 8/11; then g=√f, |f| or f(|x|) by a construction rule 5/11; cubic with tangent at its inflexion and position 3/11; √(x²−2x−3) with axis x=1 2/11; intersection f=g read on a graph, polygon area 1/11.
- **Shape:** 6.5–9 points, first exercise of DC2/DS2/DC3, at least 8 sub-questions.
- **3 exercises:** a cubic; a rational with centre; a √ function with axis and g=f(|x|).

### trf — Fonctions trigonométriques
- **Types:** f=1−cos2x+2cos x: periodic, even, restrict to [0,π], f′=2sin x(2cos x−1), tableau, plot on [−π,3π] 5/6; g=(f−2)/sin x continuous/derivable at 0 2/6; f(π−x)=f(x) (symmetry) 2/6; area optimisation with x as an angle 1/6; g=tg(2x)−1 1/6.
- **Notation:** «tg» in one 2016 DC; period «2π-périodique».
- **3 exercises:** f=sin²x+cos x; f=2sin2x−1 with tg(2x)−1; area (1+cos x)sin x.

### sui — Suites réelles
- **Types:** u(n+1)=f(u(n)) with f homographic: bounds by récurrence 8/9; monotony 8/9; v(n)=(u(n)−a)/(u(n)−b) geometric, closed forms 7/9; cobweb on the axis (first 5 terms) 1/9; W(n+1)=6−8/W(n) and its formula by récurrence 1/9.
- **Level:** hard = u=√(2+u) written as 2cos v (sg:409).
- **3 exercises:** one homographic suite; its auxiliary geometric one; the cos-halving suite.

### lsu — Limites de suites réelles
- **Types:** limit through the closed form 8/9; |1−u(n+1)|≤½|1−u(n)|, then ≤(½)ⁿ and convergence 2/9; bounds n−…≤S(n)≤n, then lim S(n)/n 1/9; u(n)≤1/n 1/9.
- **Level:** devoir = closed form; hard = comparison by induction and S(n)/n.
- **3 exercises:** limit from the closed form; a contraction inequality; sums and S(n)/n.

### sta — Statistiques
- **Only 2 older sources** (DC3 and DS3, 2010-11): scatter plot, point moyen G, two-group points G1 G2 (Mayer), écart-type, least squares. **None in the 46 papers from 2013 on** (unsure: it may simply not be examined).
- **3 exercises:** wait for the owner's word before writing any.

### pro — Probabilités
- **Types:** urn with simultaneous draws: one white, ≥1 white, ≤2 white 4/6; successive without replacement 3/6; a die with unequal faces 1/6; refill rule («put back and add one of the same colour») 1/6; 10 people choosing among 3 doctors, 3¹⁰ cases 1/6.
- **Shape:** 4–5 points, in DS2 and DS3, usually after counting questions on the same urn.
- **3 exercises:** one urn, three counts; a loaded die; the 3¹⁰ model.

### psp — Produit scalaire dans le plan
- **Types:** the set of M with MA²+kMB²=c (circle), MA·MB=k, MA²−MB²=k (line): 9/9 DC1; perpendicular lines through dot products 9/9; two-way computation of AH·AI then a length 5/9; the barycentre (A,3),(B,1) in Leibniz form 5/9; tangent to a circle at a point 3/9; discuss k 1/9.
- **Shape:** the last exercise of DC1, 6–8 points, a square, rectangle or equilateral triangle.
- **Notation:** «A*B» for a midpoint; «ensemble Γ».
- **3 exercises:** a square; a rectangle with a barycentre; orthocentre via AB·AM=3 (sg:372).

### ang — Angles orientés
- **Types:** principal measures from a figure (equilateral, right triangles): first without justification, then justified 8/17; parallel/orthogonal; cocyclic points from 2(…)≡2(…)[2π]; sets (MA,MB)≡α; det(AB,AD) in the angle chapter 4/17.
- **3 exercises:** a figure, five measures; cocyclic and parallel; a locus.

### tri — Trigonométrie
- **Types:** recopy cos(a±b), sin(a±b); cos(7π/12) 6/10; a·cos x+b·sin x=r·cos(x−φ) and solve 7/10; 2cos a·cos b, 4cos(x−π/3)cos(x+π/3)=2cos2x−1 4/10; polar↔cartesian table 6/10; tan(a+b) 3/10; inequation in ]−π,π] 4/10; cos(π/9)cos(2π/9)cos(4π/9) via 8cos x·cos2x·cos4x 2/10.
- **3 exercises:** exact values and a·cos+b·sin; polar coordinates and cos(5π/12); cos3x−cos2x.

### rot — Rotations
- **Types:** the unique rotation sending A→B and F→E (centre and angle) 3/4; images of lines, circles, points; alignment of three points; loci of N and P (équilatéral on a moving point) 2/4; composition of two quarter-turns 1/4.
- **3 exercises:** two equilateral triangles; a rotation from two images; a locus.

### cpx — Nombres complexes
- **Types:** trig form of a, b, a/b, exact cos(π/12) 7/8; sets |z−a|=|z−b| 6/8; z′=f(z) real/imaginary 3/8; a square or parallelogram given by affixes 4/8; z²−2√2z+4=0 1/8.
- **3 exercises:** forms and exact value; sets of points; z′=iz/(z−a).

### den — Dénombrement
- **Types:** code of four digits (10⁴, distinct, forced first), anagrams with repeats, urn simultaneous vs successive 5/6; the n draws of n out of 2n 1/6.
- **Notation:** nᵖ appears with no name (10⁴, 3¹⁰).
- **3 exercises:** a code; anagrams; two urns.

### div — Divisibilité dans ℕ
- **Types:** récurrence on 4^{3k}−1 divisible by 7, then 4^{3k+1}−4, 4^{3k+2}−2, then the remainder of 4²⁰²³ 7/9; Σk² or Σk³ by récurrence 2/9; Euclid for 167x−70y=1 3/9; (x−2)·7=(y−1)·11 and Gauss 3/9; the system pgcd=11, ppcm=770 2/9; gcd(7a+5b,4a+3b)=gcd(a,b) 3/9.
- **Notation:** divisibility and remainders in words; «(a∧b)», «(a∨b)». No integer congruence a≡b[n].
- **3 exercises:** récurrence + remainder; Bézout/Gauss; pgcd and ppcm.

### prm — Nombres premiers
- **Weak:** «a₂ is prime» 1; «for which n is 2n²−7n+6 prime» 1; a common divisor dividing 3, then coprime 2; a divisor of a is coprime to b 1. No sieve, no Fermat.
- **3 exercises:** a prime test, a coprime proof, a «for which n» exercise.

### vec — Vecteurs de l'espace (only older sources)
- **Types:** vrai/faux «A,B,C,D coplanar» 3/5; (u,v,w) is a basis, coordinates of AC in it 1/5; coplanar points of a cube 1/5; aligned points with unknown a,b 1/5.
- **3 exercises:** coplanar, a basis, a cube.

### psv — Produit scalaire et vectoriel dans l'espace
- **Types:** AB∧AC to get a plane equation 4/4; area of a triangle, volume and distance to a plane 1/4.
- **Notation:** «∧» for the vector product; no «produit mixte» anywhere.
- **3 exercises:** normal vector; area and volume; distance.

### dpl — Droites, plans, sphère
- **Types:** parametric line, line∩plane 3/4; S_m (x²+y²+z²−2(m+1)x…=0): for which m a sphere, S_m∩P a circle (centre, radius) 3/4; two spheres tangent to a plane containing a circle 1/4.
- **3 exercises:** plane through two points ⟂ a plane; the family S_m; a sphere through three points.

## 3. Answers to «To check» in SHARING.md
- **1. Programme age:** I found no allègement text. In practice **statistiques stops in 3M devoirs after 2010-11** (none of the 46 papers from 2013 on has it) while SE still has it (2010-11, 2016-17). Unsure for SE after 2018: 28 of 39 SE files since 2018 are truncated on devoir.tn.
- **2. Récurrence:** in M it is taught inside **divisibilité** (4^{3k}−1, Σk², Σk³) and inside suites; in SE inside suites only.
- **4. Produit mixte:** not used in M: 0 of 4 space papers; M writes «AB∧AC».
- **5. nᵖ:** appears in M (3¹⁰, 10⁴) and in SE (5⁸ tourists, dv:30a01af1), always without the name.
- **8. Congruences in M divisibilité:** not used for integers (only remainders and divisibility); the word «congru» appears only for angles.

## 4. Mixed chapters
- DC1: gen + cont + lim + psp (+ ang).
- DC2: nd + fd + asy in one piecewise exercise; tri; div; rot or cpx depending on the teacher.
- DS1: lim + cont + nd (φ(x)) in one function; tri + ang.
- DS2: etu + cpx + den + sui.
- DS3 and DC3: dpl + psv + sui + div + pro.
- Within one exercise: tri + etu (f=cos2x+…), sui + tri (u=2cos v), div + récurrence.

## Extra: Maths versus Sc. exp. (details in `3s-se.md`, section «Extra»)
Same function families and some word-for-word exercises, so analysis can be shared; the Maths extras are:
- lim and cont: double radicals, x−E(x), IVT with an encadrement, an abstract family.
- asy and nd: √ functions with vertical half-tangents, a parabolic branch, φ(x)=(f(x)−f(a))/(x−a), a parameter for both continuity and derivability.
- etu and trf: g=√f, g=(f−2)/sin x at 0.
- ang: cocyclic points and loci.
- Space: the family S_m (the sphere is in no Sc. exp. paper).

Verdict: **CORE + EXTRA** for lim, asy, nd, ang; **share as is** for gen, cont, fd, etu, trf, sui, psp, tri, cpx, den, pro. Statistics: Sc. exp. only.
