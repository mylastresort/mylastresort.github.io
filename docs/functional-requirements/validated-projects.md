# Validated projects (from subject PDFs)

Source of truth: `src/data/projects.md`. Subject specs: `projects/`.
Repo links are mirrored into the `link:` field of each entry in `src/data/projects.md`.
Only `status: validated` + `done: true` + `kind: project` entries with a role score ≥ 7 are injected into that role's resume (top 3 per role, max 2 bullets).

| # | Project | Subject PDF | Done | Validated | Repo link | Selected in resumes | Top roles (score) |
|---|---------|-------------|------|-----------|-----------|---------------------|-------------------|
| 1 | Leaffliction | `projects/Leaffliction.pdf` | yes | 2026-12-07 | https://github.com/mylastresort/Leaffliction | `data-engineer`, `computer-vision` | computer-vision (8), data-engineer (7), ml-engineer (6) |
| 2 | Churn Prediction | `projects/churn.pdf` | yes | 2026-05-23 | https://github.com/mylastresort/churn | `ml-engineer` | ml-engineer (9), data-engineer (6), research-scientist (6) |
| 3 | DSLR (Data Science × Logistic Regression) | `projects/dslr.pdf` | yes | 2025-12-13 | https://github.com/mylastresort/dslr | — | ml-engineer (7), data-engineer (7), ai-engineer (4) |
| 4 | ft_linear_regression | `projects/ft_linear_regression.pdf` | yes | 2024-11-20 | https://github.com/mylastresort/ft_linear_regression | — | ml-engineer (6), data-engineer (4), research-scientist (3) |
| 5 | ft_turing | `projects/ft_turing.pdf` | yes | 2025-05-02 | https://github.com/mylastresort/ft_turing | — | research-scientist (5), nlp (4), ai-engineer (3) |
| 6 | Gomoku | `projects/gomoku.pdf` | yes | 2026-05-24 | https://github.com/mylastresort/gomoku | — | ai-security (4), data-engineer (4), ai-engineer (3) |
| 7 | Hypertube Video Streaming Platform | `projects/hypertube.pdf` | yes | 2025-12-12 | https://github.com/mylastresort/hypertube | `data-engineer` | ml-engineer (7), data-engineer (7), ai-db-architect (6) |
| 8 | Inception-of-Things | `projects/inception-of-things.pdf` | yes | — | https://github.com/Archer-01/inception-of-things | — | ai-db-architect (6), data-engineer (5), ai-engineer (4) |
| 9 | Enter the Matrix | `projects/matrix.pdf` | yes | — | https://github.com/mylastresort/matrix | — | computer-vision (7), research-scientist (6), ml-engineer (5) |
| 10 | Multilayer Perceptron | `projects/multilayer-perceptron.pdf` | yes | 2026-08-08 | https://github.com/mylastresort/multilayer-perceptron | `ml-engineer`, `computer-vision`, `research-scientist` | ml-engineer (10), research-scientist (10), computer-vision (7) |
| 11 | Music Room | `projects/music-room.pdf` | yes | 2026-12-18 | https://music-room.samytamim.com/ | — | ml-engineer (4), data-engineer (3), ai-engineer (1) |
| 12 | Myspotify | `projects/myspotify.pdf` | yes | 2026-08-18 | https://github.com/mylastresort/myspotify | `nlp` | ml-engineer (7), nlp (7), data-engineer (6) |
| 13 | Job Control System | `projects/taskmaster.pdf` | yes | 2026-08-29 | https://github.com/mylastresort/taskmaster | `ml-engineer` | ml-engineer (7), data-engineer (6), ai-engineer (5) |
| 14 | Total Perspective Vortex | `projects/total-perspective-vortex.pdf` | yes | 2026-05-11 | https://github.com/mylastresort/total-perspective-vortex | `data-engineer`, `computer-vision` | computer-vision (8), data-engineer (7), ml-engineer (6) |
| 15 | Tweets Sentiment Analysis | `projects/tweets.pdf` | yes | 2025-12-30 | https://github.com/mylastresort/tweets | `nlp` | nlp (8), data-engineer (6), ml-engineer (5) |

## Resume selections

- **AI Engineer** (`src/resumes/ai-engineer.pdf`): base resume projects only
- **ML Engineer** (`src/resumes/ml-engineer.pdf`): Multilayer Perceptron, Job Control System, Churn Prediction
- **AI Security** (`src/resumes/ai-security.pdf`): base resume projects only
- **Data Engineer** (`src/resumes/data-engineer.pdf`): Leaffliction, Total Perspective Vortex, Hypertube Video Streaming Platform
- **AI Data Architect** (`src/resumes/ai-db-architect.pdf`): base resume projects only
- **Computer Vision** (`src/resumes/computer-vision.pdf`): Leaffliction, Multilayer Perceptron, Total Perspective Vortex
- **NLP** (`src/resumes/nlp.pdf`): Myspotify, Tweets Sentiment Analysis
- **AI Research Scientist** (`src/resumes/research-scientist.pdf`): Multilayer Perceptron

## Role groups and labels (title only changes inside a group)

The 8 unique role groups above remain distinct; the general resume is the **Software Engineering** group. Labels within a group share identical content and differ only in the title line and PDF title/subject metadata.

- **Software Engineering**: `Software Engineer` (`/resume.pdf`, `/resume-fr.pdf`) and `Backend Developer` (`src/resumes/backend-developer.pdf`), identical to `resume/resume.tex`.
- **ML Engineer**: `Machine Learning Engineer` (`src/resumes/ml-engineer.pdf`) and `Data Scientist` (`src/resumes/data-scientist.pdf`), identical content.
- Every other group has a single label matching its role (`AI Engineer`, `AI Security Engineer`, `Data Engineer`, `AI Data Architect`, `Computer Vision Engineer`, `NLP Engineer`, `AI Research Scientist`).

Validation dates come from the 42 Intra Level Historics and are mirrored into `date:` in `src/data/projects.md` (rendered in generated resumes). `—` means the date was not present in the supplied historics (`Enter the Matrix` and `Inception-of-Things`); no date was invented.
