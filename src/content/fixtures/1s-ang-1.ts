// Each triple covers the paper, the same-structure practice and the twist.
export const solutions = {
  an1Q1i: [
    ['ang(ABC)+ang(ACB)=60+40=100'],
    ['ang(PQR)+ang(PRQ)=72+46=118'],
    ['ang(KLM)+ang(KML)=56+52=108'],
  ],
  an1Q1ii: [
    ['ang(BAC)=180-100=80'],
    ['ang(QPR)=180-118=62'],
    ['ang(LKM)=180-108=72'],
  ],
  an1Q2a: [
    ['ang(ABD)=60/2=30', 'ang(DBC)=60/2=30'],
    ['ang(PQS)=72/2=36', 'ang(SQR)=72/2=36'],
    ['ang(KLN)=56/2=28', 'ang(NLM)=56/2=28'],
  ],
  an1Q2b: [
    ['ang(ADB)=180-80-30=70', 'ang(BDC)=180-70=110'],
    ['ang(PSQ)=180-62-36=82', 'ang(QSR)=180-82=98'],
    ['ang(KNL)=180-72-28=80', 'ang(LNM)=180-80=100'],
  ],
  an1Q3a: [
    ['ang(EDB)=ang(DBC)=30', 'EBD isocèle en E'],
    ['ang(TSQ)=ang(SQR)=36', 'TQS isocèle en T'],
    ['ang(HNL)=ang(NLM)=28', 'HLN isocèle en H'],
  ],
  an1Q3b: [
    ['ang(AED)=ang(ABC)=60', 'ang(ADE)=ang(ACB)=40'],
    ['ang(PTS)=ang(PQR)=72', 'ang(PST)=ang(PRQ)=46'],
    ['ang(KHN)=ang(KLM)=56', 'ang(KNH)=ang(KML)=52'],
  ],
  an1Q4a: [['(DF) // (AB)'], ['(SL) // (PQ)'], ['(NG) // (KL)']],
  an1Q4b: [
    ['BEDF parallélogramme', 'BEDF losange'],
    ['QTSL parallélogramme', 'QTSL losange'],
    ['LHNG parallélogramme', 'LHNG losange'],
  ],
  an1Q5ai: [
    ['ang(EBF)=ang(ABC)=60', 'ang(BED)=180-60=120'],
    ['ang(TQL)=ang(PQR)=72', 'ang(QTS)=180-72=108'],
    ['ang(HLG)=ang(KLM)=56', 'ang(LHN)=180-56=124'],
  ],
  an1Q5aii: [
    ['ang(EDF)=ang(EBF)=60', 'ang(DFB)=ang(BED)=120'],
    ['ang(TSL)=ang(TQL)=72', 'ang(SLQ)=ang(QTS)=108'],
    ['ang(HNG)=ang(HLG)=56', 'ang(NGL)=ang(LHN)=124'],
  ],
  an1Q5b: [
    ['ang(BDF)=ang(ABD)=30', '[DB) bissectrice de EDF^', '(EF) ⟂ (BD)'],
    ['ang(QSL)=ang(TQS)=36', '[SQ) bissectrice de TSL^', '(TL) ⟂ (QS)'],
    ['ang(LNG)=ang(HLN)=28', '[NL) bissectrice de HNG^', '(HG) ⟂ (LN)'],
  ],
} satisfies Record<string, [string[], string[], string[]]>;
