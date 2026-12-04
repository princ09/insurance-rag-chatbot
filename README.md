# Bima Saathi: multilingual insurance study assistant (RAG)

A retrieval-augmented study assistant for Indian insurance topics (IRDAI rules and the IC-38 agent exam). Ask in **English, Hindi, Marathi or Hinglish**; it answers in your language with **numbered citations** to public sources.

**Live demo:** https://princ09.github.io/insurance-rag-chatbot/

## How it works
1. **Knowledge base** (`kb/facts.py` and `kb/facts_v2.py`): 41 short study notes I wrote from public sources, each in English, Hindi and Marathi (123 chunks). Every note lists its sources (`kb/sources.py`).
2. **Retrieval** (`docs/rag.js`): hybrid ranking.
   - BM25 over the notes in the question's own language.
   - BM25 over the English notes via a Hindi / Marathi / Hinglish glossary (cross-lingual keyword matching).
   - Optional **multilingual embeddings** (`Xenova/multilingual-e5-small` via transformers.js, run in the browser; document vectors precomputed by `npm run embed` and shipped as int8 in `docs/embeddings.json`). Click "Turn on semantic search" to download the ~120 MB model once.
3. **Answer composition**: the best note is shown in the detected language, plus related notes and a numbered source list. If the match is weak the assistant says it does not know.

No server, no API key, no paid LLM. It runs on GitHub Pages.

## What it can and cannot do
- Can: answer questions covered by the 41 notes (free look, grace period, moratorium, PED waiting period, cashless timelines, portability, renewal, death claim timelines, Section 45, complaint and Ombudsman process, principles of insurance, nomination, motor and health basics, IC-38).
- Cannot: answer outside the notes, calculate premiums, read your policy, or reason in free form. It is extractive: it never writes new claims.
- Hindi and Marathi notes are AI-written translations of the English notes and have not been reviewed by a native insurance professional.
- Facts reflect the sources as read on 3-4 Dec 2026. IRDAI rules change. On 4 Dec 2026 the two open figures were checked against primary sources: the Ombudsman limit is **Rs 50 lakh** (Amendment Rules 2023, notified 9 Nov 2023; also stated by the Council for Insurance Ombudsmen FAQ and the 2024 IRDAI master circular; the Rs 30 lakh in the original 2017 Rules is out of date), and life death claims are due in **15 days of intimation, 45 days if investigation is needed** (2024 master circular, p.107). Other timelines added from the same circular: insurer complaint resolution 14 days, non-cashless health claims 15 days, surveyor rules for general claims, unclaimed amounts, lapse and revival. The IC-38 coverage is the syllabus map plus the legal principles; it is not the full course book.
- Not legal or financial advice.

## Sources (public)
- IRDAI, Master Circular on Protection of Policyholders' Interests, 2024: https://irdai.gov.in (document: IRDAI/PP&GR/CIR/MISC/117/9/2024) and a plain-language copy at https://indiainsurances.com/law/irdai-ppi-mc-2024
- IRDAI, Master Circular on Health Insurance Business, 29 May 2024 (text copy): see `kb/sources.py`
- IRDAI, FAQs on Insurance Ombudsman Rules 2017; Insurance Ombudsman Rules 2017 (India Code)
- Insurance Act 1938, Section 45; IRDAI circular on Section 45 (28 Oct 2015)
- IRDAI Grievance Redressal System Handbook
- Insurance Institute of India: IC-38 syllabus and course material (free downloads in English, Hindi, Marathi): https://www.insuranceinstituteofindia.com/agents1
- Grant Thornton, Regulatory updates in insurance (Apr-Jul 2024)
Full URLs with titles are in `kb/sources.py`. Notes are my own wording; no copyrighted text was copied.

## Develop
```bash
npm i
npm run kb       # rebuild docs/kb.json from kb/*.py
npm run embed    # recompute embeddings (downloads the model)
npm test
```
