# Private resume viewer

Standalone Astro app deployed separately from the public portfolio.

- Production URL: https://samy-tamim-resumes.vercel.app/
- Default (Software Engineer, EN) PDF: https://samy-tamim-resumes.vercel.app/resume.pdf
- Vercel project: `resume-viewer`, Root Directory `resume-viewer`, Astro preset, linked to `master`.
- Other `.vercel.app` names such as `resume-viewer.vercel.app` and `role-resumes.vercel.app` belong to different projects and return 404 for these PDFs.

`npm run build` runs `scripts/build-resumes.mjs` before Astro builds. Locally (with `pdflatex`) it regenerates the resumes from the main app; on Vercel it stages the precompiled PDFs committed in `public/` and `src/resumes/`.
