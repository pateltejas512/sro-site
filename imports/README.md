# Paper imports

Put a paper here as `imports/<exam-slug>/<paper-slug>.xlsx` (or `.csv`) and push to `main`.
The **Import papers** workflow sends its questions to SRO Studio as **drafts**.

- Create the exam and the paper in Studio first; the folder and file names must match their slugs.
- Columns: the SRO template — `q_no, language, question, option_a, option_b, option_c, option_d, answer, explanation, solution, subject, chapter, topic, subtopic, difficulty, figure`. One row per question per language.
- Optional `imports/<exam>/<paper>.key.txt` with the official answer key (`1-B, 2-C, 3-A …`). The key wins over the sheet.
- The run summary shows what was imported, and any rows with errors (a file with errors imports nothing).
- Then open Studio → the paper → check → **Publish**.

Check a file locally without sending it: `node scripts/import-papers.mjs imports/<exam>/<paper>.xlsx --dry`
