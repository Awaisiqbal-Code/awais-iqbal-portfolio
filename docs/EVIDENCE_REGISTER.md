# Evidence register (audit 19 Dec 2026)

## Sources inspected (public, read-only clones)
| Source | Commit date | Used for |
|---|---|---|
| github.com/awaisiqbal-dev/processing-portal | 9 Dec 2026 | Flagship case, Match Maker rules & weights, 26 demo-data screenshots (6 used) |
| github.com/awaisiqbal-dev/readersh | 28 Nov 2026 | ReaderSH case (FastAPI, Gemini/OpenAI extraction with regex fallback) |
| github.com/awaisiqbal-dev/csr | 28 Nov 2026 | CSR case + metric rules (AUDIT_METRICS_CRITERIA_2026-11-18.md) |
| github.com/awaisiqbal-dev/claritytrack | 28 Nov 2026 | ClarityTrack case (PROJECT_REPORT.md) |
| the attendance-system repository | latest | ATMS case |
| github.com/Awaisiqbal-Code/resume-analyzer | 24 Sep 2026 | Resume Analyzer case |
| github.com/Awaisiqbal-Code/creative-roots | 10 Dec 2026 | CreativeRoots case (static site, CNAME creativeroots.pk) |
| github.com/Awaisiqbal-Code/awais-portfolio | 9 Dec 2026 | CV PDF, certificate list, education |
| Awais-Iqbal-All-Projects-Overview.md | supplied | Owner-reported figures |

## Figures (single source: src/content/evidence.ts)
| Figure | Verification |
|---|---|
| 400+ profiles · 2,800+ applications · 4,700+ documents · 1,000+ programmes | Stated in Processing Portal public README ("In production use"); not independently audited |
| 120 deployments / 16 Vercel projects (2026) | Owner-reported; Vercel account not inspected |
| ReaderSH 108 universities / 1,099 programmes | Owner-reported; repo ships no data |
| "Top 21% of deployers" | **Not shown** (ranking, unverified) |

## Corrections vs. the overview
- **AI Resume Analyzer**: overview says LLM/NLP; code uses NLTK + TF-IDF + scikit-learn. Site states what the code does.
- **ATMS**: real repo is the attendance-system repository (ASP.NET Core .NET 10, Flutter, PostgreSQL, SignalR, FCM).
- **LLM use is real elsewhere**: ReaderSH (Gemini/OpenAI) and CSR (Gemini test / Claude production adapter) — shown as evidence instead.
- RAG, embeddings, vector DBs, Hugging Face: on CV, not in any public repo → listed as "areas of study".

## Missing / needs owner confirmation
1. Dubai Real Estate: no repo, URL, screenshots or client permission → short case, no images.
2. CreativeRoots: client permission for brand assets (none shown).
3. Sole authorship of ReaderSH, CSR, ClarityTrack, ATMS (marked owner-reported; only Processing Portal README credits Awais by name).
4. The CV PDF contains a phone number. It is the owner's already-public CV; the site itself never prints the phone. Replace the PDF if that's not wanted.
5. Professional photo (none used; monogram instead), OG image (`public/og.png` not yet made).
6. Education shown exactly as the CV: Matriculation, Ayubia Public School, current session. No age stated.

## Added 19 Dec 2026 (from the owner's uploaded export)
- 26-step Processing Portal screen tour (repo demo data) with the owner's step captions.
- Owner-supplied screenshots: ClarityTrack (2), CSR sign-in (1), Resume Analyzer (3), ReaderSH sign-in (1), CreativeRoots (6).
- **Left out:** CreativeRoots "About" page (shows a real person) and contact form page.
- **Needs confirmation:** CreativeRoots client permission to show its brand, products and public business phone in the screenshots.
