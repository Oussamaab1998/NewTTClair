# A3 sources: 3ème année Sciences expérimentales (`3s-se`)

`reviewed: false`. Read 2026-12-06. Question types are in my own words; nothing is copied.

## 1. Sources read (30 documents; 12 from 2017-18 or later, of which 8 from 2018-19 or later)

How to read the links:
- **sg:N** = `https://www.sigmaths.net/up_docs/details.php?doc_id=N`.
- **dv:xxxxxxxx** = a devoir.tn file on a listing page `https://www.devoir.tn/secondaire/3-ème-années/Sciences-expérimentales/Mathématiques/Devoirs/<Devoirs-de-contrôle-n°1|…n°2|…n°3|Devoirs-de-synthèse-n°1|…n°2|…n°3>.html`. File names contain a teacher's name, so they are not copied; the 8-letter id resolves in `/private/tmp/claude-501/s/588690039716/scratchpad/a3-3mse/manifest.tsv`.
- Years are school years. DC = contrôle, DS = synthèse.
- Chapter codes: gen=generalites-sur-les-fonctions, cont=continuite, lim=limites-et-continuite, asy=limites-et-asymptotes, nd=nombre-derive, fd=fonction-derivee, etu=etude-de-fonctions, trf=fonctions-trigonometriques, sui=suites-reelles, lsu=limites-de-suites-reelles, psp=produit-scalaire-dans-le-plan, ang=angles-orientes, tri=trigonometrie, cpx=nombres-complexes, vec=vecteurs-de-l-espace, psv=produit-scalaire-dans-l-espace, dpl=droites-et-plans, den=denombrement, sta=statistiques, pro=probabilites.

| Source | Kind | Year | Chapters |
|---|---|---|---|
| dv:1c002eb2 | DC1 | 2018-19 | lim cont gen psp (text partly garbled) |
| dv:819fe2a4 | DC1 | 2020-21 | gen psp (QCM + floor function; garbled) |
| sg:159, dv:0bd1e181, dv:f0481a66, dv:e243a942, dv:cb9f3db8 | DC1 | 2016-17 | gen cont psp |
| dv:d537cab0 | DC1 | 2017-18 | psp gen (partly readable) |
| dv:55b10074 | DC1 | 2013-14 | cpx lim sui (exponential form used) |
| dv:ddf78fcf | DC2 | 2018-19 | tri fd nd (page 2 only) |
| dv:91917a08 | DC2 | 2015-16 | asy tri cpx |
| sg:241 | DC2 | 2016-17 | nd asy tri cpx ang |
| dv:b975f5c6 | DC2 | 2017-18 | lim cont ang |
| dv:3b14d495 | DC3 | 2021-22 | lim trf pro |
| dv:d4f92304 | DS1 | 2015-16 | gen cont lim psp |
| sg:215 | DS1 | 2016-17 | lim psp |
| dv:31803bee | DS1 | 2017-18 | ang cpx(polar) psp |
| Tadris example (devoir.tn DS1 page) | DS1 | 2023-24 | lim cont ang. Listed under BOTH sections: class unsure |
| dv:9e369b65, dv:4e8de94e | DS2 | 2018-19 | fd nd cpx tri etu |
| dv:9e1b9ef5 | DS2 | 2017-18 | etu sui lsu pro |
| dv:baeada1d | DS2 | 2020-21 | asy nd etu den |
| sg:273, dv:946b8959, dv:d64f849f, dv:ec076f2b, dv:dba97e47, dv:a699cada | DS2 | 2015-16, 2016-17 | etu trf tri cpx sui lsu dpl psv den pro sta |
| dv:30a01af1 | DS3 | 2014-15 | den sui pro |
| dv:c56983b1 (twin dv:059bb263) | DS2 | 2010-11 | dpl vec sta den pro |

**Unreadable, skipped:** devoir.tn serves most Sc. exp. files cut short: of the 239 files from 2010 on that I tried, 199 open with no pages (28 of the 39 from 2018-19 on) (the server file itself is incomplete; rendering shows blank pages). Three 2018-19 scans were blank for the same reason. Because of this, **absences below are weak**: «not seen» may only mean «not readable». Maths files (`3s-m.md`) were fine.

## 2. Per chapter (counts are «papers that had it / papers covering the chapter», my tally, ±1)

### gen — Généralités sur les fonctions
- **Types:** read a graph (domain, f(I), variations, max/min and where reached, solve f(x)=0, f(x)≥1, number of solutions of f(x)=m) 6/10 DC1+DS1; sign of f(b)−f(a) to get variations of x²−6x+… or 1/(x²+1) 3/9; bounded (minorée/majorée, extrema) of (x²+1)/(x²+x+1), (2x−1)/x² 4/9; parity QCM 3/9; draw f and −f, |f|, domain of √f 4/9; E(f(x)) or x−E(x) 2/9; minimum of a quadratic (area of two squares) 1/9.
- **Shape:** DC1 (2 h, 20 points) starts with a 3–4.5 point QCM or vrai/faux (3 choices, one or several right) 5/9, then a 5–6 point graph exercise, a 3–5 point bounds exercise, and an 8-point geometry exercise.
- **Formats:** QCM; graph reading; annexe.
- **Notation:** «majorée par, minorée par», «E(x)»; no «tg».
- **Level:** basic = graph reading; devoir = f(b)−f(a); hard = bounds then E(f(x)) (sg:159).
- **Existing 2:** Ex1 (parité, majorant, minorant, variation) matches; Ex2 (affine par intervalles, partie entière): floor matches, piecewise-affine not seen.
- **3rd:** graph exercise with f(x)=m solutions, f/−f/|f| and a QCM of 4.
- **Sharing with Maths:** confirmed (same bounded rationals, even E(f(x)) in sg:159).

### cont — Continuité
- **Types:** graph: continuity at a point, f(I) for 3 intervals 4/6; solutions of f(x)=m 4/6; IVT: «h=x³+x²−2x−1, h(−1)h(0)<0 → α in [−1,0]» 2/6; piecewise with parameter α for continuity 2/6; count solutions from a variation table 1/6.
- **Shape:** 2–4 points inside a generalities exercise.
- **Existing 2:** Ex1 (continuity at a real) matches; Ex2 (image d'un intervalle, f(x)=k, dichotomie): the first parts match, **dichotomie not seen** in any source.
- **3rd:** IVT with a sign table and f(I) from a graph.
- **Sharing:** confirmed; SE has no encadrement question (the Maths papers do).

### lim — Limites et continuité
- **Types:** six limits at a point (factor, difference of squares, conjugate) 3/6; piecewise f with √(3x+1)−2 over x−1: left and right continuity 3/6; prolongement in 0 or 1 3/6; parameter a for continuity 2/6.
- **Shape:** DS1 first exercise, 3–5 points, often as «Exercice 1: continuity of f in 1, in four steps».
- **Existing 2:** Ex1 (limites, prolongement) and Ex2 (paramètres) both match.
- **3rd:** a limits sheet with one conjugate and one one-sided limit.

### asy — Limites et comportements asymptotiques
- **Types:** limits and asymptotes read on a graph with several lines (vertical, horizontal at −∞, oblique at +∞), lim f(x)−(x+2) 4/8; f=a·x+b+c/(x−d) with oblique asymptote and position 4/8; −f or g=|f| drawn from it 2/8; parabolic branch lim f(x)/x for x³−3x²+2 1/8.
- **Shape:** a graph exercise of 4–6 points; a rational exercise of 5–8.
- **Existing 2:** Ex1 (rational) matches; **Ex2 (distance d'une voiture) not seen**: no everyday-situation problem appeared in any paper.
- **3rd:** a graph with limits of composites like f(x)+4 over x.
- **Sharing with Maths:** the «√ at both ends» type is Maths-only.

### nd — Nombre dérivé
- **Types:** derivability at the joint of a piecewise f with √(x²+5)−6 or √(x²−2x+4): continuity, derivability, interpretation 4/7; half-tangents (vertical and horizontal) and f′(−2), f′(1) read on a graph, lim (f(−2+h)+3)/h 2/7; tangent equation at a point, parallel to y=−3x+1 or to a chord AB 3/7; derivability of √(x²−2x) left of 0 and right of 2 1/7.
- **Existing 2:** Ex1 (tangent, demi-tangentes) matches; the **affine approximation is not seen** in Sc. exp.; Ex2 (toboggan) not seen.
- **3rd:** the f/f′ two-curve exercise (dv:9e369b65): identify, read, tangent, sign.

### fd — Fonction dérivée
- **Types:** parameters a,b from «extremum 3 at x=3» (f=(ax²−3x+b)/(x−1)) or «extremum at 2 and passes through A» (ax³+bx²+1) 2/7; f′ and tableau of g piecewise 5/7; points where the tangent is parallel to a line 2/7.
- **Existing 2:** Ex1 matches; Ex2 (optimisation, a door under an arch) not seen with derivatives (only a quadratic canonical form).
- **3rd:** find a and b from an extremum then study.

### etu — Exemples d'étude de fonctions
- **Types:** f=(x²−5x+7)/(x−2) or (x²−4x+4)/(x−1): a,b,c, asymptote, centre de symétrie I, tableau, plot 6/8; g=|f| or f(|x|) plot 4/8; cubic x³−3x²+2: limits, tableau, tangent at I and position, centre, g=f(|x|) 1/8 (12 of 20 points); (x³−2x²)/(x²−1) with an auxiliary g and IVT α 1/8; tangent T(a) cuts two lines, triangle area constant 1/8.
- **Shape:** the first exercise of DS2, 7–12 points, 6–8 numbered questions.
- **Existing 2:** Ex1 ((x²+2x+5)/(x+1)) is exactly the shape teachers give; Ex2 (√(x²+2x−8) tangent length) matches «√ function» exercises.
- **3rd:** a cubic with centre of symmetry and f(|x|).
- **Sharing:** confirmed; the Maths paper of the same teacher adds only a few questions.

### trf — Fonctions trigonométriques
- **Types:** f=cos2x+√3·sin2x = 2cos(2x−π/3): period, f′, sign of sin(2x−π/3), tableau on [0,π], plot on [−π,2π], then g=f+1 3/5; f=2cos(2x−π/6)−1 with axis of symmetry x=a, period, intersections with the x-axis, horizontal tangents 1/5; a·cos x+b·sin x = r·cos(x−φ) 2/5.
- **Existing 2:** Ex1 (cos2x+√3 sin2x) matches; **tan is not studied** in any SE paper (it only appears in a limit QCM); Ex2 (grande roue) is a context problem, not seen.
- **3rd:** f=2cos(2x−π/6)−1 with symmetry axis.

### sui — Suites réelles
- **Types:** «u₁, u₂, then neither arithmetic nor geometric» 5/8; bounds by récurrence 1≤u≤3, 2<u<4 8/8; variation by u(n+1)−u(n) in factored form 8/8; v(n)=(u−a)/(u−b) geometric, v(n), u(n) 8/8; u(n+1)=u(n)+2n+3 1/8; cobweb on the axis (a graph with y=x) 1/8.
- **Shape:** 3–6 points, last-but-one exercise of DS2.
- **Existing 2:** Ex1 matches; Ex2 (two savings plans) not seen.
- **3rd:** u(n+1)=u(n)+2n+3 with closed form.

### lsu — Limites de suites réelles
- **Types:** limit through the closed form 8/8; |u(n+1)−2|≤½|u(n)−2| then ≤(½)ⁿ 2/8; u(n)>n² so limit +∞, and limits of three explicit sequences 1/8; S(n) formula and lim S(n)/n 1/8; «decreasing and bounded: converges» 2/8.
- **Existing 2:** Ex1 (techniques de limites) is **not a separate exercise** in any paper; Ex2 (fractions toward √2) not seen.
- **3rd:** a contraction inequality or S(n)/n.

### psp — Produit scalaire dans le plan
- **Types:** equilateral triangle with an extra point D (DA−2DB−DC=0 or BD=2BI): BA·BC, nature of the quadrilateral, sets MA·MC=5, MA²+MB²+MC²=k and its discussion 5/10; orthocentre via AB·AM=12 1/10; set with a barycentre (A,2),(C,5), 2MA²+5MC²=77 2/10; triangle in a frame: BA·BC, nature, angle to the nearest degree, MA²+MC²=2MI²+34 1/10; QCM on u·v=u·w 5/10.
- **Shape:** the last exercise of DC1 and DS1, 5–8 points.
- **Existing 2:** both match.
- **3rd:** a QCM of 4 plus the orthocentre exercise.
- **Sharing:** confirmed; the equilateral-triangle exercise is the same one the Maths série uses.

### ang — Angles orientés
- **Types:** principal measures of arcs and angles on a square with triangles 2/4; cos and sin from dot product and det(CA,CB), polar coordinates, OAB isoceles 2/4; isoceles ABC and the measure of (AD,BC), (IJ)∥(AD) 1/4; locus (MC,MB)=π/4 1/4.
- **Existing 2:** both match; the determinant is asked here.

### tri — Trigonométrie
- **Types:** cos3x−cos2x=0 in [0,π/2] and cos(2π/5) via 4t²+2t−1 2/6; exact cos(7π/12) from complex forms 2/6; f=cos x+sin x=√2cos(x−π/4), h=(1+sin2x)/(1−cos2x+sin2x) domain and simplify 1/6; √3 cos x−sin x=√2 1/6; (1−cos x)/(x·sin x) QCM 1/6.
- **Existing 2:** Ex1 (formulas, equations, inéquations) matches; Ex2 (grande roue) not seen.
- **Sharing:** the cos3x−cos2x exercise appears word for word in a Maths DS1 (sg:399): confirmed.

### cpx — Nombres complexes
- **Types:** trig form of two numbers and of their product, exact cos(7π/12) 5/8; sets |z+1+i|=2, |iz+√3+i|=|z| 5/8; equations (z+2)²+4=0 2/8; z′=z(z−2+i) and f(z)=(z+i)/(z−1): real/imaginary part, sets of real or imaginary values 3/8; the points A, B, C on a circle, right triangle 3/8.
- **Existing 2:** both match (square and sets).

### vec — Vecteurs de l'espace
- **Weak: 1 paper** (dv:c56983b1 and twin): two lines proved not coplanar. No basis, no determinant in any readable paper. Unsure.
- **Existing 2:** not confirmed.

### psv — Produit scalaire dans l'espace
- **Types:** normal vector from a plane equation, perpendicular line through a point, projection H and distance 4/5; right angle at P from a dot product 1/5.
- **Existing 2:** Ex1 matches; Ex2 (a tent as a pyramid) not seen, a cube is.

### dpl — Droites et plans
- **Types:** parametric line through two points; relative position of two lines (secant, parallel, skew) 6/7; line∩plane 3/7; plane through a line and a point 4/7; P∩Q is a line 1/7; a plane ⟂ a line through A 1/7.
- **Shape:** 4–6 points, first or second exercise of DS2.
- **Existing 2:** both match (the cube PQR exercise is the typical bac-style one).

### den — Dénombrement
- **Types:** urn: simultaneous vs successive, «only one…», «at most two…», «sum even», «product zero» 5/7; anagrams of a word with repeats 2/7; 5⁸ ways for 8 tourists in 5 shops, then cardinals of A, B, C 1/7; three dice, probabilities 1/7; C(n,p) equations, (n+2)!/n! 1/7; 2ⁿ subsets (QCM) 1/7.
- **Existing 2:** Ex2 (le club) is the right shape; the **binomial formula is not seen**.
- **3rd:** anagrams and applications nᵖ in a QCM.

### sta — Statistiques
- **Types:** two-variable series: scatter plot, point G, split in two groups G1, G2, alignment, a line, estimate for a given x 2/2 (**only 2010-11 and 2016-17 papers**).
- **Existing 2:** Ex1 (one variable: position, dispersion) is **not seen**; Ex2 (two variables) matches.
- **3rd:** a ten-year table (rank x, expense y) with G1 G2.
- **Unsure:** no Sc. exp. paper since 2018 was readable.

### pro — Probabilités
- **Types:** urn probabilities after the counts (A same colour, B at most one red, C different colours) 5/6; a die then an urn (conditional-style, no formal name) 1/6; independent events p(A)=0.2, p(B)=0.4 1/6; a game with gains in dinars 1/6; a survey of 150 people 1/6.
- **Existing 2:** match.

## 3. Answers to «To check» in SHARING.md
- **1. Programme age:** no allègement text found. Statistics seen only in 2010-11 and 2016-17 here; absent from every Maths paper since 2012.
- **2. Récurrence:** inside suites (bounds 1≤u≤3, 2<u<4).
- **5. nᵖ:** yes, 5⁸ in a DS3 2013-14 (dv:30a01af1), without the name.

## 4. Mixed chapters
- DC1: gen + psp (+ cont). DC2 (spring): fd + nd + asy in one piecewise exercise; tri + cpx.
- DS1: lim + cont + psp. DS2 (May): etu + dpl + psv + sui + den + pro, six exercises in 3 h.
- Within one exercise: etu + asy, sui + récurrence, tri + cpx (exact cos(7π/12)).

## Extra: Maths versus Sc. exp. on analysis (this decides sharing)
- **Same function families and same exercises.** f=(x²−5x+7)/(x−2) with a,b,c, centre, g=|f| (Sc. exp. 2020-21) and f=(x²−2x+2)/(x−1) the same way (Maths 2018-19, same step list); the cubic with g=f(|x|); cos3x−cos2x word for word in Maths DS1 (sg:399) and Sc. exp. DC2 (sg:241); the orthocentre via AB·AM in Maths DC1 (sg:372) and Sc. exp. DC1 (sg:159); the equilateral-triangle sets exercise in Maths série sg:434 and Sc. exp. DC1 2016-17.
- **Only Maths asks:** limits with two radicals at a point, x−E(x), E(f(x)) domain puzzles, an IVT with an encadrement 10⁻³ and 10⁻⁴, an abstract functional family, √ functions with vertical half-tangents and an axis, parameters for both continuity and derivability, a 2-curve f/f′ with fitted cosine coefficients.
- **Only Sc. exp. asks:** a 3–4 point QCM first, graph reading with f(x)=m, optimisation through a canonical form.
- **Verdict:** analysis can be shared as is for basic and devoir exercises. The bac-style third exercise should be a Maths extra (CORE + EXTRA), not a pure share.
