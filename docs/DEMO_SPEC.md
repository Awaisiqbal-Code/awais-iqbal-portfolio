# Proof Lab demo spec
## Match Maker (/lab/match-maker)
Re-implements the rule chain published in processing-portal README/MATCHMAKER.md: country → level → subject (direct/related) → CGPA → English → open window + link. Fit = 40 direct / 28 related + 25 CGPA + 15 English + 10 open + 10 link. Clear miss removes; unclear = "Check"; grades never converted between scales; ties sorted by university then programme. Synthetic catalogue (12 invented programmes), demo date 2027-01-15 (editable). States: validation (field errors, inputs kept), result, empty ("No match"), reset. No fake "running" animation — results are computed synchronously.
Tested scenarios (tests/matchmaker.test.ts): strong fit, below threshold, missing requirements, closed window, no match, percentage grades, invalid input, ties, inclusive date boundaries, recalculation.
## Chat audit (/lab/chat-audit)
Response pairs (consecutive inbound = one turn), N/A not 0, reply state (5 states), undated messages excluded, CGPA bands 3.7/3.1/2.6. Spec example 7 min + 12 min → 9 min 30 s is a unit test.
## Case-study only
ReaderSH, ClarityTrack, ATMS, Resume Analyzer — no safe synthetic sandbox; labelled as such, no dead "Run" buttons.
