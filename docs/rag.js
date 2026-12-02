// Retrieval + answer composition for the insurance study assistant. Pure ES module (browser + Node).
// Retrieval = hybrid: BM25 on native-language chunks + BM25 on English chunks via a Hindi/Marathi/Hinglish glossary + optional multilingual embeddings.
// No generative model: answers are composed from cited study notes, never invented.

export function detectLang(q) {
  const dev = (q.match(/[\u0900-\u097F]/g) || []).length, lat = (q.match(/[A-Za-z]/g) || []).length;
  if (dev > lat) {
    const mr = /(आहे|आहेत|काय|मला|किती|नाही|कसे|करावी|करू|तक्रार|म्हणजे|असते|मिळते|होतो|त्यांना|तुम्ही)/.test(q);
    const hi = /(है|हैं|क्या|मुझे|कितना|कितने|नहीं|कैसे|करें|करना|होता|मिलता|सकता|में|का |की |के )/.test(q);
    return mr && !hi ? 'mr' : (mr && hi ? (/(आहे|काय|मला|किती)/.test(q) ? 'mr' : 'hi') : 'hi');
  }
  if (/\b(kya|hai|hain|kitna|kitne|kaise|mujhe|nahi|nahin|karna|kab|kyun|ka|ki|ke|mein|me|bima|paisa|milta|hota|sakta|chahiye|kaun|kaha|kahan)\b/i.test(q) && !/\b(what|how|when|is|are|can|does|the)\b/i.test(q)) return 'hi-latn';
  return 'en';
}

// Glossary: native / romanised terms -> English keywords used in the English notes.
export const GLOSSARY = {
  'फ्री लुक': 'free look', 'फ्री': 'free', 'लुक': 'look', 'free look': 'free look', 'फ्रीलुक': 'free look',
  'ग्रेस': 'grace', 'प्रीमियम': 'premium', 'हप्ता': 'premium', 'हप्त्याचा': 'premium', 'हप्त्याची': 'premium', 'किस्त': 'premium instalment', 'kist': 'premium instalment',
  'मोराटोरियम': 'moratorium', 'मोरॅटोरियम': 'moratorium', 'moratorium': 'moratorium',
  'वेटिंग': 'waiting period', 'प्रतीक्षा': 'waiting period', 'waiting': 'waiting period',
  'पहले से': 'pre-existing', 'आधीपासून': 'pre-existing', 'ped': 'pre-existing disease', 'बीमारी': 'disease', 'आजार': 'disease', 'आजारांचा': 'disease', 'bimari': 'disease', 'bimaari': 'disease',
  'कैशलेस': 'cashless', 'कॅशलेस': 'cashless', 'cashless': 'cashless', 'अस्पताल': 'hospital', 'रुग्णालय': 'hospital', 'hospital': 'hospital', 'डिस्चार्ज': 'discharge',
  'लोकपाल': 'ombudsman', 'ombudsman': 'ombudsman', 'शिकायत': 'complaint grievance', 'तक्रार': 'complaint grievance', 'shikayat': 'complaint grievance', 'complaint': 'complaint grievance', 'फसवणूक': 'fraud', 'धोखाधड़ी': 'fraud',
  'नॉमिनी': 'nominee nomination', 'नॉमिनेशन': 'nomination', 'nominee': 'nominee nomination', 'nomination': 'nomination', 'असाइनमेंट': 'assignment',
  'सरेंडर': 'surrender', 'surrender': 'surrender', 'यूलिप': 'ulip', 'ulip': 'ulip', 'लॉक': 'lock-in',
  'पोर्ट': 'portability port', 'पोर्टेबिलिटी': 'portability', 'portability': 'portability', 'port': 'portability', 'माइग्रेट': 'migration', 'माइग्रेशन': 'migration',
  'नवीनीकरण': 'renewal renew', 'रिन्यू': 'renewal renew', 'renew': 'renewal', 'renewal': 'renewal', 'नूतनीकरण': 'renewal',
  'मृत्यु': 'death', 'मौत': 'death', 'मृत्यू': 'death', 'death': 'death', 'mrityu': 'death', 'maut': 'death',
  'दावा': 'claim', 'दावे': 'claim', 'दाव्याच्या': 'claim', 'क्लेम': 'claim', 'क्लेमला': 'claim', 'claim': 'claim', 'दावों': 'claim',
  'बीमा': 'insurance', 'विमा': 'insurance', 'bima': 'insurance', 'बीमाकर्ता': 'insurer', 'विमाकर्ता': 'insurer', 'कंपनी': 'insurer company', 'कंपन्या': 'insurer',
  'स्वास्थ्य': 'health', 'आरोग्य': 'health', 'सेहत': 'health', 'health': 'health', 'मेडिक्लेम': 'mediclaim health', 'mediclaim': 'mediclaim health',
  'जीवन': 'life', 'life': 'life', 'टर्म': 'term', 'term': 'term', 'एंडोमेंट': 'endowment', 'पेंशन': 'annuity pension', 'एन्युटी': 'annuity',
  'मोटर': 'motor', 'वाहन': 'vehicle motor', 'गाड़ी': 'vehicle motor', 'गाडी': 'vehicle motor', 'gaadi': 'vehicle motor', 'थर्ड': 'third-party', 'idv': 'idv', 'आईडीवी': 'idv', 'बोनस': 'bonus', 'bonus': 'bonus', 'ncb': 'no claim bonus',
  'रद्द': 'cancel', 'cancel': 'cancel', 'रद्द करना': 'cancel', 'लौटाना': 'return refund', 'रिफंड': 'refund', 'परतावा': 'refund', 'refund': 'refund', 'paisa wapas': 'refund',
  'समय': 'timeline days', 'कितने दिन': 'days timeline', 'दिन': 'days', 'दिवस': 'days', 'दिवसांत': 'days', 'दिनों': 'days', 'दिनांत': 'days', 'कितना समय': 'timeline days', 'kitne din': 'days timeline',
  'पता': 'address', 'पत्ता': 'address', 'बदल': 'change', 'बदलना': 'change', 'बदलणे': 'change',
  'सद्भाव': 'good faith', 'हित': 'interest', 'हितसंबंध': 'interest', 'क्षतिपूर्ति': 'indemnity', 'नुकसानभरपाई': 'indemnity', 'निकटतम': 'proximate cause', 'सब्रोगेशन': 'subrogation', 'सबरोगेशन': 'subrogation', 'कंट्रीब्यूशन': 'contribution', 'कंट्रिब्युशन': 'contribution',
  'धारा': 'section', 'कलम': 'section', 'section': 'section', 'अदालत': 'court', 'न्यायालय': 'court',
  'को-पेमेंट': 'co-payment', 'कोपेमेंट': 'co-payment', 'डिडक्टिबल': 'deductible', 'सब-लिमिट': 'sub-limit', 'कमरे': 'room rent', 'किराया': 'rent',
  'परीक्षा': 'exam', 'एजेंट': 'agent', 'एजंट': 'agent', 'लाइसेंस': 'licence', 'परवाना': 'licence', 'रिबेट': 'rebate', 'ic-38': 'ic-38 exam', 'ic38': 'ic-38 exam', 'अध्ययन': 'study material', 'अभ्यास': 'study material',
  'कवर': 'cover', 'cover': 'cover', 'पॉलिसी': 'policy', 'policy': 'policy', 'पालिसी': 'policy', 'अवार्ड': 'award', 'निवाडा': 'award', 'सीमा': 'limit', 'मर्यादा': 'limit', 'लाख': 'lakh limit',
  'कई': 'multiple', 'अनेक': 'multiple', 'एकापेक्षा': 'multiple',
};
const STOP = new Set('the a an is are was were of to in on for and or with by at as it its be can do does what how when why which who i my me you your this that there their from if not no any have has had will shall must may should within than then so such into out up per about को का की के में से है हैं था थे और या पर यह वह क्या कैसे मैं मुझे आप आपको कर करें करना होता हो एक ही भी तो जो कि इस उस आहे आहेत आणि किंवा की का काय कसे मला तुम्ही हे ते या एक kya hai hain ka ki ke me mein se aur ya to ko kaise kitna mujhe'.split(' '));

export function tokenize(s) {
  return (s.toLowerCase().normalize('NFC').match(/[\u0900-\u097F]+|[a-z0-9]+(?:-[a-z0-9]+)*/g) || []).filter(t => !STOP.has(t) && t.length > 1);
}
// Light suffix stripping for Devanagari so inflected forms match (दिवसांत -> दिवस).
function stem(t) { return /[\u0900-\u097F]/.test(t) ? t.replace(/(ांमध्ये|ाचा|ाची|ाचे|ांत|ात|ांना|ांचा|ामुळे|ों|ें|ें|ने|ला|चा|ची|चे|ना|से|का|की|के)$/, '') : t.replace(/(ing|ed|es|s)$/, ''); }

export function expandQuery(q) {
  const low = q.toLowerCase().normalize('NFC'); const out = [];
  // multi-word glossary keys first
  for (const [k, v] of Object.entries(GLOSSARY)) if (k.includes(' ') && low.includes(k)) out.push(...v.split(' '));
  for (const t of low.match(/[\u0900-\u097F]+|[a-z0-9]+(?:-[a-z0-9]+)*/g) || []) {
    const g = GLOSSARY[t] || GLOSSARY[stem(t)];
    if (g) out.push(...g.split(' '));
    else if (/[a-z]/.test(t)) out.push(t);
  }
  return out.filter(t => !STOP.has(t));
}

class BM25 {
  constructor(docs, k1 = 1.4, b = 0.75) {
    this.k1 = k1; this.b = b; this.docs = docs.map(d => tokenize(d).map(stem)); this.N = docs.length;
    this.avg = this.docs.reduce((s, d) => s + d.length, 0) / this.N; this.df = new Map();
    for (const d of this.docs) for (const t of new Set(d)) this.df.set(t, (this.df.get(t) || 0) + 1);
  }
  score(terms) {
    const out = new Array(this.N).fill(0);
    for (const raw of new Set(terms)) { const t = stem(raw); const df = this.df.get(t); if (!df) continue; const idf = Math.log(1 + (this.N - df + .5) / (df + .5));
      this.docs.forEach((d, i) => { let f = 0; for (const x of d) if (x === t) f++; if (f) out[i] += idf * f * (this.k1 + 1) / (f + this.k1 * (1 - this.b + this.b * d.length / this.avg)); }); }
    return out;
  }
}

export class Retriever {
  constructor(kb, emb = null) {
    this.kb = kb; this.sources = kb.sources; this.chunks = kb.chunks;
    this.facts = [...new Set(kb.chunks.map(c => c.fact))];
    this.byFact = Object.fromEntries(this.facts.map(f => [f, Object.fromEntries(kb.chunks.filter(c => c.fact === f).map(c => [c.lang, c]))]));
    this.bmEn = new BM25(this.facts.map(f => this.byFact[f].en.title + ' ' + this.byFact[f].en.title + ' ' + this.byFact[f].en.text));
    this.bmLang = {}; for (const l of ['hi', 'mr']) this.bmLang[l] = new BM25(this.facts.map(f => (this.byFact[f][l].title + ' ') .repeat(2) + this.byFact[f][l].text));
    this.emb = emb ? Object.fromEntries(Object.entries(emb.vectors).map(([k, v]) => [k, Int8Array.from(v)])) : null;
  }
  // qvec: optional normalised Float32Array query embedding from multilingual-e5 ("query: " prefix)
  search(q, { lang = detectLang(q), qvec = null, k = 3 } = {}) {
    const L = lang === 'hi-latn' ? 'hi' : lang;
    const en = this.bmEn.score(expandQuery(q));
    const nat = (L === 'hi' || L === 'mr') ? this.bmLang[L].score(tokenize(q)) : null;
    const mx = (a) => Math.max(...a, 1e-9);
    const men = mx(en), mnat = nat ? mx(nat) : 1;
    let cos = null;
    if (qvec && this.emb) cos = this.facts.map(f => Math.max(...Object.values(this.byFact[f]).map(c => { const v = this.emb[c.id]; let s = 0; for (let i = 0; i < v.length; i++) s += v[i] * qvec[i]; return s / 127; })));
    const rows = this.facts.map((f, i) => {
      const lex = (en[i] / men) * (en[i] > 0 ? 1 : 0) * 0.6 + (nat ? (nat[i] / mnat) * 0.4 : 0.4 * (en[i] / men));
      const sem = cos ? Math.max(0, (cos[i] - 0.75) / 0.2) : 0;     // e5 cosines are compressed into ~0.7-0.95
      return { fact: f, lex, sem, cos: cos ? cos[i] : null, raw: Math.max(en[i], nat ? nat[i] : 0), score: cos ? 0.55 * sem + 0.45 * lex : lex };
    }).sort((a, b) => b.score - a.score);
    const top = rows.slice(0, k);
    const confident = cos ? (top[0].cos >= 0.82 || top[0].raw >= 4) : top[0].raw >= 3;
    return { lang, top, confident, mode: cos ? 'hybrid (BM25 + multilingual embeddings)' : 'keyword (BM25 + glossary)' };
  }
}

const UI = {
  en: { none: 'I could not find this in my study notes, so I will not guess. Try rephrasing, or check the IRDAI site and the Insurance Institute of India material linked below.', related: 'Related notes', sources: 'Sources', note: 'Study aid built from public IRDAI / III sources. Not legal or financial advice. Check the policy wording and current IRDAI circulars.' },
  hi: { none: 'यह मुझे अपने अध्ययन नोट्स में नहीं मिला, इसलिए मैं अंदाजा नहीं लगाऊंगा। सवाल दूसरे शब्दों में पूछें, या नीचे दिए IRDAI और इंश्योरेंस इंस्टीट्यूट ऑफ इंडिया के स्रोत देखें।', related: 'संबंधित नोट्स', sources: 'स्रोत', note: 'यह IRDAI / III के सार्वजनिक स्रोतों पर आधारित अध्ययन सहायक है। कानूनी या वित्तीय सलाह नहीं। पॉलिसी की शर्तें और ताज़ा IRDAI परिपत्र जांचें।' },
  mr: { none: 'हे मला माझ्या अभ्यास नोट्समध्ये सापडले नाही, म्हणून मी अंदाज लावणार नाही. प्रश्न वेगळ्या शब्दांत विचारा, किंवा खाली दिलेले IRDAI आणि इन्शुरन्स इन्स्टिट्यूट ऑफ इंडियाचे स्रोत पहा.', related: 'संबंधित नोट्स', sources: 'स्रोत', note: 'हे IRDAI / III च्या सार्वजनिक स्रोतांवर आधारित अभ्यास सहाय्यक आहे. कायदेशीर किंवा आर्थिक सल्ला नाही. पॉलिसीच्या अटी आणि ताजी IRDAI परिपत्रके तपासा.' },
};
export function compose(retriever, result) {
  const L = result.lang === 'hi-latn' ? 'hi' : result.lang, ui = UI[L];
  if (!result.confident) return { lang: L, ui, answer: null, cites: [], related: [], mode: result.mode, sources: [retriever.sources.ppi2, retriever.sources.hl, retriever.sources.iiia] };
  const pick = (f) => retriever.byFact[f][L] || retriever.byFact[f].en;
  const main = result.top[0];
  const rel = result.top.slice(1).filter(r => r.score >= Math.max(0.35, main.score * 0.6));
  const used = [main, ...rel]; const srcIds = []; for (const r of used) for (const s of retriever.chunks.find(c => c.fact === r.fact).sources) if (!srcIds.includes(s)) srcIds.push(s);
  return { lang: L, ui, answer: { title: pick(main.fact).title, text: pick(main.fact).text, fact: main.fact, sources: retriever.chunks.find(c => c.fact === main.fact).sources.map(s => srcIds.indexOf(s) + 1) },
    related: rel.map(r => ({ title: pick(r.fact).title, text: pick(r.fact).text, fact: r.fact, sources: retriever.chunks.find(c => c.fact === r.fact).sources.map(s => srcIds.indexOf(s) + 1) })),
    cites: srcIds.map((s, i) => ({ n: i + 1, ...retriever.sources[s] })), mode: result.mode };
}
