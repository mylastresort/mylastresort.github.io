# Validated projects (from subject PDFs)

Source of truth: `src/data/projects.md`. Subject specs: `projects/`.
Repo links are mirrored into the `link:` field of each entry in `src/data/projects.md`.
Only `status: validated` + `done: true` + `kind: project` entries with a role score ≥ 7 are injected into that role's resume (top 3 per role, max 2 bullets).

| # | Project | Subject PDF | Done | Validated | Repo link | Selected in resumes | Top roles (score) |
|---|---------|-------------|------|-----------|-----------|---------------------|-------------------|
| 1 | Leaffliction | `projects/Leaffliction.pdf` | yes | 2026-12-07 | https://github.com/mylastresort/Leaffliction | `computer-vision` | computer-vision (10), ml-engineer (6), data-engineer (5) |
| 2 | Churn Prediction | `projects/churn.pdf` | yes | 2026-05-23 | https://github.com/mylastresort/churn | `ml-engineer`, `research-scientist` | ml-engineer (9), research-scientist (9), data-engineer (6) |
| 3 | DSLR (Data Science × Logistic Regression) | `projects/dslr.pdf` | yes | 2025-12-13 | https://github.com/mylastresort/dslr | — | ml-engineer (6), data-engineer (6), research-scientist (5) |
| 4 | ft_linear_regression | `projects/ft_linear_regression.pdf` | yes | 2024-11-20 | https://github.com/mylastresort/ft_linear_regression | — | ml-engineer (6), data-engineer (4), research-scientist (4) |
| 5 | ft_turing | `projects/ft_turing.pdf` | yes | 2025-05-02 | https://github.com/mylastresort/ft_turing | `nlp` | nlp (7), research-scientist (5), ai-engineer (4) |
| 6 | Gomoku | `projects/gomoku.pdf` | yes | 2026-05-24 | https://github.com/mylastresort/gomoku | — | research-scientist (6), ai-engineer (3), ml-engineer (3) |
| 7 | Hypertube Video Streaming Platform | `projects/hypertube.pdf` | yes | 2025-12-12 | https://github.com/mylastresort/hypertube | `ai-engineer`, `ai-security`, `data-engineer`, `ai-db-architect` | data-engineer (9), ai-db-architect (9), ai-engineer (7) |
| 8 | Inception-of-Things | `projects/inception-of-things.pdf` | yes | 2026-08-29 | https://github.com/Archer-01/inception-of-things | `ai-security`, `ai-db-architect` | ai-db-architect (8), ai-security (7), data-engineer (6) |
| 9 | Enter the Matrix | `projects/matrix.pdf` | yes | 2025-12-12 | https://github.com/mylastresort/matrix | `research-scientist` | research-scientist (8), computer-vision (6), ml-engineer (5) |
| 10 | Multilayer Perceptron | `projects/multilayer-perceptron.pdf` | yes | 2026-08-08 | https://github.com/mylastresort/multilayer-perceptron | `ml-engineer`, `computer-vision`, `research-scientist` | ml-engineer (10), research-scientist (10), computer-vision (7) |
| 11 | Music Room | `projects/music-room.pdf` | yes | 2026-12-18 | https://music-room.samytamim.com/ | `ai-engineer`, `ai-security`, `data-engineer`, `ai-db-architect` | ai-engineer (9), ai-security (8), data-engineer (8) |
| 12 | Myspotify | `projects/myspotify.pdf` | yes | 2026-08-18 | https://github.com/mylastresort/myspotify | `ml-engineer`, `nlp` | ml-engineer (8), nlp (8), data-engineer (6) |
| 13 | Job Control System | `projects/taskmaster.pdf` | yes | 2026-08-29 | https://github.com/mylastresort/taskmaster | `ai-engineer`, `data-engineer` | ai-engineer (8), data-engineer (8), ai-db-architect (6) |
| 14 | Total Perspective Vortex | `projects/total-perspective-vortex.pdf` | yes | 2026-05-11 | https://github.com/mylastresort/total-perspective-vortex | `computer-vision` | computer-vision (8), ml-engineer (6), data-engineer (6) |
| 15 | Tweets Sentiment Analysis | `projects/tweets.pdf` | yes | 2025-12-30 | https://github.com/mylastresort/tweets | `nlp` | nlp (10), ml-engineer (6), data-engineer (6) |

## Resume selections

- **AI Engineer & Generative AI Engineer** (`src/resumes/ai-engineer.pdf`): Music Room, Job Control System, Hypertube Video Streaming Platform
- **Machine Learning (ML) Engineer** (`src/resumes/ml-engineer.pdf`): Multilayer Perceptron, Churn Prediction, Myspotify
- **AI Security Engineer** (`src/resumes/ai-security.pdf`): Music Room, Hypertube Video Streaming Platform, Inception-of-Things
- **Data Engineer** (`src/resumes/data-engineer.pdf`): Hypertube Video Streaming Platform, Music Room, Job Control System
- **AI Data Architect** (`src/resumes/ai-db-architect.pdf`): Hypertube Video Streaming Platform, Music Room, Inception-of-Things
- **Computer Vision Specialist** (`src/resumes/computer-vision.pdf`): Leaffliction, Total Perspective Vortex, Multilayer Perceptron
- **NLP Specialist** (`src/resumes/nlp.pdf`): Tweets Sentiment Analysis, Myspotify, ft_turing
- **AI Research Scientist** (`src/resumes/research-scientist.pdf`): Multilayer Perceptron, Churn Prediction, Enter the Matrix

## Role groups and labels (title only changes inside a group)

The 8 unique role groups above remain distinct; the general resume is the **Software Engineering** group. Labels within a group share identical content and differ only in the title line and PDF title/subject metadata.

- **Software Engineering**: `Software Engineer` (`/resume.pdf`, `/resume-fr.pdf`) and `Backend Developer` (`src/resumes/backend-developer.pdf`), identical to `resume/resume.tex`.
- **ML Engineer**: `Machine Learning Engineer` (`src/resumes/ml-engineer.pdf`) and `Data Scientist` (`src/resumes/data-scientist.pdf`), identical content.
- Every other group has a single label matching its role (`AI Engineer`, `AI Security Engineer`, `Data Engineer`, `AI Data Architect`, `Computer Vision Engineer`, `NLP Engineer`, `AI Research Scientist`).

Validation dates come from the 42 Intra Level Historics and are mirrored into `date:` in `src/data/projects.md` (rendered in generated resumes). Intra prints one date per same-day validation batch, on the last project of that batch: `Inception-of-Things` shares `2026-08-29` with taskmaster, and `Enter the Matrix` shares `2025-12-12` with hypertube.

Scores in `src/data/projects.md` were locally calibrated to true role fit (the Pinecone key is not available in this environment, so `npm run score` cannot recalculate them); restoring the key and running `npm run score` will overwrite them. Ties in the generator break by validation date recency. Every role has 3 tailored projects with exact dates and at most 2 bullets each.
