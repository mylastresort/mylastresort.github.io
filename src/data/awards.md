# Awards & Achievements Tracker

> Source of truth for awards, honors, and achievements intended for the
> resume certifications line/section (`resume/resume.tex`, `src/resumes/_base.tex`).
> Format contract mirrors `src/data/projects.md` — keep entries in this exact shape.
> Status: `validated` (proven, may appear on resumes) or `pending` (evidence not confirmed yet).
> Honesty rules apply (see `AGENTS.md`): never list an award that is not `validated`;
> never inflate titles, ranks, or issuer names. If evidence is thin, say less.
>
> Injection into per-role resumes is wired in `scripts/resumes/generate.mjs` via
> `parseAwards()` in `scripts/resumes/lib.mjs`.
> Rendering rule (per resume-section-builder: "additional sections add value, not filler"):
> the certification line is emitted only when at least one entry is `validated` — never shipped empty.

## Prompt Design in Vertex AI Skill Badge

- status: validated
- kind: certification
- link: https://www.credly.com/badges/3dbd91ed-4690-4f72-b801-62e4333bfea1/public_url
- date: Nov 2026
- issuer: Google Cloud
- summary: Earned Google Cloud skill badge for prompt design in Vertex AI, covering prompt engineering, generative AI, and Gemini APIs.
