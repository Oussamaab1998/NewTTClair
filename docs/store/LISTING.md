# MathClair: store records and listing (draft 2026-12-18)

Status: **draft for the owner**. The Arabic text is `reviewed: false` (to be read by a Tunisian teacher before release).
Rule kept from the app: no price, no "acheter", no link to get a code, in any store text.

## 1. Fixed facts (same on both stores)

| Field | Value |
|---|---|
| App ID (iOS bundle id, Android application id) | `app.mathclair`: permanent after the first upload |
| Debug build (iOS only) | stays `org.reactjs.native.example.NewTTClair`, so simulators and tools keep working |
| Version | 1.0 (build 1) |
| Primary language | French |
| Second language | Arabic (later, after a teacher reads it) |
| Category | Education |
| Price | Free (the app is free to download; Google: "Free" can never become "Paid", which is what we want) |
| SKU (Apple, internal only) | `mathclair-ios` |
| Support e-mail | to choose (an address of yours, shown publicly) |
| Privacy policy URL | to build (BACKEND_PLAN step 6), needed before the first review, not to create the record |
| Account deletion | Apple: inside the app. Google: a web page URL. To build (step 6) |

Store files are in `docs/store/assets/`:
- `app-store-icon-1024.png`: 1024 × 1024, no transparency (Apple)
- `play-icon-512.png`: 512 × 512 (Google)
- `play-feature-graphic-1024x500.png`: Google feature graphic

Screenshots: not made yet (Apple: 6.9" iPhone, 1320 × 2868 or 1290 × 2796; Google: at least 2 phone shots). They come from a release build once the lessons download from Supabase.

## 2. Name and short texts (French)

Written from the code inventory of 2026-12-18 (what a student can really use in a release build). Section 7 lists what we must not claim.

| Field | Limit | Text | Length |
|---|---|---|---|
| Name (App Store and Google Play) | 30 | **MathClair – Maths Lycée & Bac** | 29 |
| Apple subtitle | 30 | De la 1ère année au Bac | 23 |
| Google short description | 80 | Maths pas à pas, de la 1ère année au Bac. Expliqué en derja ou en français. | 75 |
| Apple keywords | 100 | `bac,lycée,secondaire,exercices,tunisie,fonction,limite,dérivée,suite,probabilité,complexe,révision` | 98 |
| Apple promotional text | 170 | Tu bloques sur un exercice ? MathClair te guide ligne par ligne, de la 1ère année au Bac, avec des indices quand tu en as besoin. | 129 |

If Apple refuses the name, use **MathClair** alone; the subtitle already says the classes.

## 3. Long description (French, both stores, under 4000 characters)

> **Les maths, enfin claires.**
>
> MathClair aide les élèves tunisiens à **comprendre** leurs exercices de maths, du lycée jusqu'au Bac. Pas de corrigé à recopier : tu avances étape par étape, tu choisis, tu écris, et chaque ligne est vérifiée.
>
> **Pour quelles classes ?**
> • 1ère année secondaire
> • 2ème année : Sciences, Technologies de l'informatique
> • 3ème année et Bac : Mathématiques, Sciences expérimentales, Sciences techniques, Sciences de l'informatique
>
> Les exercices suivent le programme tunisien, chapitre par chapitre : fonctions, limites, dérivées, suites, probabilités, nombres complexes, géométrie… De nouveaux exercices sont ajoutés régulièrement.
>
> **Comme sur ta copie d'examen**
> • Chaque exercice s'ouvre sur sa copie d'examen. Tu choisis : « Pas à pas, avec le prof » ou « J'écris la solution seul ».
> • Un échauffement rapide avant l'exercice, sans note.
> • Tu écris ta réponse ligne par ligne avec un clavier de maths fait pour ça. Chaque ligne est vérifiée par notre moteur de calcul.
>
> **Quand tu bloques**
> • « Je ne sais pas » : l'idée, puis un exemple résolu, puis la méthode sur tes nombres. La solution complète seulement à la fin.
> • « Des questions ? » : les questions que les élèves se posent à chaque étape, avec leur réponse.
> • « Demande au prof » : un prof IA t'explique autrement ou te donne un autre exemple. Appuie longtemps sur n'importe quel texte pour lui poser une question. Les calculs restent vérifiés par le moteur, pas par l'IA.
>
> **Pour voir les maths**
> Des courbes, des figures, des solides en 3D, des arbres de probabilité, le cercle trigonométrique… à manipuler du bout du doigt.
>
> **Dans ta langue**
> Les explications sont en derja tounsi ou en français simple, au choix. Les maths et les énoncés restent en français, comme en classe.
>
> **Et aussi**
> • « Mes erreurs » : les erreurs que tu as faites, pour les revoir.
> • « Formules » : les règles de dérivation à apprendre en quelques minutes.
> • Section Mathématiques : les sujets du Bac 2018 à 2026 (principale et contrôle), par année ou par chapitre.
>
> Sans compte. Une connexion internet est nécessaire pour ouvrir un exercice la première fois et pour le prof IA.

Length: about 2,000 characters.

## 4. Arabic version (reviewed: false)

| Field | Text |
|---|---|
| Subtitle (Apple) | من الأولى ثانوي للباك |
| Short description (Google) | رياضيات خطوة بخطوة، من الأولى ثانوي للباك، بالتونسي ولا بالفرنسي. |

> **الرياضيات، أخيرا واضحة.**
>
> MathClair يعاون التلامذة في تونس باش **يفهمو** تمارين الرياضيات، من الأولى ثانوي حتى للباكالوريا. موش إصلاح تنقلو: تمشي خطوة بخطوة، تختار، تكتب، وكل سطر يتثبّت.
>
> • الأولى ثانوي، الثانية (علوم، تكنولوجيا الإعلامية)، الثالثة والباك: رياضيات، علوم تجريبية، علوم تقنية، علوم الإعلامية.
> • تكتب جوابك سطر بسطر كيما في ورقة الامتحان.
> • ما تعرفش؟ الفكرة، مثال محلول، الطريقة على أعدادك، والحل الكامل كان في الآخر.
> • أستاذ بالذكاء الاصطناعي يفسّرلك بطريقة أخرى. الحسابات يثبّتها المحرّك موش الذكاء الاصطناعي.
> • الشرح بالتونسي ولا بالفرنسي البسيط، والرياضيات بالفرنسي كيما في القسم.
>
> بلاش حساب. يلزمك انترنت أول مرة تحل فيها تمرين وللأستاذ بالذكاء الاصطناعي.

## 5. Store questionnaires (answers to prepare)

- **Audience (Google target age):** 13-15, 16-17, 18 and over. Not under 13, so not the "Families" program.
- **Apple age rating:** the AI teacher writes free text, so answer "yes" to the questions about AI-generated content or chat. No ads.
- **Ads:** none.
- **Accounts:** the release build has no account and no lock today (the code and sign-in screens are debug-only), so no demo login is needed. If the lock is turned on before the first build, reviewers need a test code.
- **Data (privacy forms):** an anonymous Supabase id, exercise progress and answers, the questions sent to the AI teacher, and an AI spend counter per phone. No name, no location, no contacts, no photos. Voice is recognised on the phone and not sent. Check this against the code before submitting.

## 6. Create the two store records (owner, about 15 minutes)

Done in the code on 2026-12-17: Release iOS bundle id and Android application id are `app.mathclair` (Android release resources compiled, merged manifest says `app.mathclair`). Debug iOS keeps the old id on purpose.

**Apple**
1. developer.apple.com → Certificates, IDs & Profiles → Identifiers → **+** → App IDs → App → Explicit Bundle ID `app.mathclair`, description «MathClair». No extra capabilities for now.
2. appstoreconnect.apple.com → Apps → **+** → New App: platform iOS, name from section 2, primary language **French (France)**, bundle id `app.mathclair`, SKU `mathclair-ios`, full access.
3. In the new app: App Information → category Education; Pricing → Free; paste section 2 and 3 texts on the 1.0 version page; upload `app-store-icon-1024.png` only if asked (Xcode builds carry the icon).
4. In Xcode: target NewTTClair → Signing & Capabilities → Release → pick your Team (sets DEVELOPMENT_TEAM).

**Google**
1. play.google.com/console → **Create app**: name from section 2, default language **French (France) – fr-FR**, App, **Free**. The two declarations are yours to read and tick.
2. Grow → Store presence → Main store listing: short and full description (sections 2 and 3), `play-icon-512.png`, `play-feature-graphic-1024x500.png`.
3. App content: privacy policy (later), ads = no, target audience 13-15 / 16-17 / 18+, data safety (section 5).
4. Before the first upload: an upload key (not the debug key) and Play App Signing.

The name may already be used on the App Store; Apple says so at step 2. Then use **MathClair** with a different subtitle.

## 7. Do not claim (true on 2026-12-18)

- Every chapter covered: many show «Bientôt».
- Bac papers for sections other than Mathématiques, or every Bac exercise guided (15 of 73 are).
- A full formula bank (only the 12 derivative rules are loaded).
- Training on your mistakes (stage 4 not built).
- Offline use: the first opening of a lesson and the AI need the internet.
- Progress backup or sync, notifications, «Me prévenir» alerts.
- Parent or teacher dashboards. «Le prof» is an AI, not a human.
- Voice: not tested on a real phone yet, French only.
- Night mode (only reachable in debug).
- Content checked by a teacher: every exercise is still `reviewed: false`.
- Lettres, Économie or Sport sections.
