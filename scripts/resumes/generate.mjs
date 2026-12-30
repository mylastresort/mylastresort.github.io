// Generates one LaTeX resume per role per language from src/resumes/_base.tex
// (+ _base-fr.tex) + src/data/roles.json + validated DONE projects from
// src/data/projects.md + validated awards from src/data/awards.md.
//
// Injection rules (see AGENTS.md "Resume-per-role state"):
//   - status: validated AND done: true AND kind: project AND role score >= 7
//   - top 3 by score, max 2 bullets each (one-page rule)
//   - experience-kind items are never injected (they live in the Experience section)
// Per-role changes: headline, Professional Summary, pdfsubject/pdfkeywords,
// and the Projects section (only when >= 1 project qualifies). Everything else
// stays identical to the base resume — never fabricated, only emphasized.
// Awards: only validated entries are emitted; section omitted when none.
import fs from "fs";
import path from "path";
import { parseProjects, parseAwards } from "./lib.mjs";

const roles = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src", "data", "roles.json"), "utf-8")).roles;
// Software Engineering is the general resume group (source: resume/resume.tex).
const generalGroupSlug = "software-engineering";
const projects = parseProjects();
const awards = parseAwards().filter((a) => a.status === "validated");

const esc = (s) => {
  // Transliterate characters pdflatex (T1/utf8 inputenc) cannot typeset.
  const map = { "→": "->", "←": "<-", "≥": ">=", "≤": "<=", "√": "sqrt", "ⁿ": "^n", "²": "^2", "³": "^3", "≠": "!=", "±": "+/-", "½": "1/2", "¼": "1/4", "¾": "3/4" };
  s = s.replace(/[→←≥≤√ⁿ²³≠±½¼¾]/g, (c) => map[c]);
  return s
    .replace(/\\/g, "\\textbackslash{}")
    .replace(/([&%$#_{}])/g, "\\$1")
    .replace(/\|/g, "\\textbar{}")
    .replace(/[~^]/g, "");
};

const nameLineRe = /(  \{\\LARGE\\bfseries\\color\{accent\} Samy Tamim\}\\\\\[1\.5pt\]\n)(  \{\\small [^\n]*\}\\\\\[1\.5pt\]\n)?/;

const LANGS = {
  en: {
    suffix: "",
    base: "src/resumes/_base.tex",
    generalSource: "resume/resume.tex",
    summaryRe: /(\\section\{Professional Summary\}\n)[\s\S]*?(?=% ── Work Experience|\\section\{Work Experience\})/,
    projectsRe: /(\\section\{Projects\}\n)[\s\S]*?(\\sectiongap\n\\section\{Technical Skills\})/,
    awardsRe: /(% ── Certifications ─[^\n]*\n[\s\S]*?(?=% ── (?:Projects|Projets)|(?:\\sectiongap\n)?\\section\{(?:Projects|Projets|Technical Skills|Compétences)\}|\\end\{document\})|(?:\\vspace\{0\.18em\}\n)?\\noindent\{\\footnotesize \\textbf\{Certification[^}]*:\}[\s\S]*?(?=% ── (?:Projects|Projets)|(?:\\sectiongap\n)?\\section\{(?:Projects|Projets)\}|\\end\{document\}))/,
    awardsHeading: "Certifications",
    projectsComment: "% Auto-generated from src/data/projects.md (validated + done, score >= 7)",
    projectGap: "0.40em",
    labelPdfTitle: (title) => `Samy Tamim - ${title} Resume`,
    pick: (role) => ({
      name: role.name,
      headline: role.headline,
      summary: role.summary,
      keywords: role.keywords,
    }),
    pickLabelTitle: (label) => label.title,
    bullets: (p) => p.bullets,
  },
  fr: {
    suffix: "-fr",
    base: "src/resumes/_base-fr.tex",
    generalSource: "resume/resume-fr.tex",
    summaryRe: /(\\section\{Résumé professionnel\}\n)[\s\S]*?(?=% ── Expérience|\\section\{Expérience professionnelle\})/,
    projectsRe: /(\\section\{Projets\}\n)[\s\S]*?(\\sectiongap\n\\section\{Compétences techniques\})/,
    awardsRe: /(% ── Certifications ─[^\n]*\n[\s\S]*?(?=% ── (?:Projets|Projects)|(?:\\sectiongap\n)?\\section\{(?:Projets|Projects|Compétences techniques|Technical Skills)\}|\\end\{document\})|(?:\\vspace\{0\.18em\}\n)?\\noindent\{\\footnotesize \\textbf\{Certification[^}]*:\}[\s\S]*?(?=% ── (?:Projets|Projects)|(?:\\sectiongap\n)?\\section\{(?:Projets|Projects)\}|\\end\{document\}))/,
    awardsHeading: "Certifications",
    projectsComment: "% Généré automatiquement depuis src/data/projects.md (validated + done, score >= 7)",
    projectGap: "0.10em",
    labelPdfTitle: (title) => `Samy Tamim - CV ${title}`,
    pick: (role) => {
      const fr = role.fr || {};
      return {
        name: fr.name || role.name,
        headline: fr.headline || role.headline,
        summary: fr.summary || role.summary,
        keywords: fr.keywords || role.keywords,
      };
    },
    pickLabelTitle: (label) => (label.fr && label.fr.title) || label.title,
    bullets: (p) => (p.bullets_fr && p.bullets_fr.length ? p.bullets_fr : p.bullets),
  },
};

function awardEntry(a) {
  const name = a.link ? `\\href{${a.link}}{\\textbf{${esc(a.name)}}}` : `\\textbf{${esc(a.name)}}`;
  const issuer = a.issuer ? `\\enspace|\\enspace ${esc(a.issuer)}` : "";
  return `\\noindent{\\footnotesize ${name}${issuer} \\hfill \\textbf{${esc(a.date)}}}`;
}

function awardsSection(lang) {
  if (awards.length === 0) return "";
  const body = awards.map(awardEntry).join("\\\\[1pt]\n");
  return `% ── Certifications ───────────────────────────────────────────────────────────\n\\sectiongap\n\\section{${lang.awardsHeading}}\n${body}\n\n`;
}

function projectEntry(p, lang) {
  const bullets = lang.bullets(p).map((b) => `  \\item ${esc(b)}`).join("\n");
  const date = p.date || "—";
  // Trailing \\ forces the stack line below the title/date line (like the base resume).
  const link = p.link
    ? `\\entry{\\href{${p.link}}{${esc(p.name)}}}{${esc(date)}}\\\\`
    : `\\entry{${esc(p.name)}}{${esc(date)}}\\\\`;
  return [
    link,
    `\\subentry{${esc(p.stack)}}{}`,
    `\\begin{itemize}`,
    bullets,
    `\\end{itemize}`,
  ].join("\n");
}

for (const [langCode, lang] of Object.entries(LANGS)) {
  const base = fs.readFileSync(path.join(process.cwd(), lang.base), "utf-8");
  const baseRoles = roles.filter((r) => r.slug !== generalGroupSlug);

  for (const role of baseRoles) {
    let tex = base;
    const meta = lang.pick(role);

    // Headline: render ONLY the first segment of the role headline (before the pipe).
    const title = meta.headline.split("|")[0].trim();
    tex = tex.replace(nameLineRe, `$1  {\\small ${esc(title)}}\\\\[1.5pt]\n`);
    tex = tex.replace(lang.summaryRe, (m, head) => `${head}${esc(meta.summary)}\n\n`);
    tex = tex.replace(/pdftitle=\{[^}]*\}/, `pdftitle={${esc(lang.labelPdfTitle(title))}}`);
    tex = tex.replace(/pdfsubject=\{[^}]*\}/, `pdfsubject={${langCode === "fr" ? esc(meta.name) : meta.name}}`);
    tex = tex.replace(/pdfkeywords=\{[^}]*\}/, `pdfkeywords={${meta.keywords}}`);

    // Awards/certifications: data-driven from src/data/awards.md (validated only).
    const aSec = awardsSection(lang);
    if (lang.awardsRe.test(tex)) {
      tex = tex.replace(lang.awardsRe, aSec);
    } else if (aSec) {
      tex = tex.replace(/(% ── Projects ─|% ── Projets ─|\\section\{Projects\}|\\section\{Projets\})/, `${aSec}$1`);
    }

    // Explicit curation for roles where rank-normalized similarity over-rates
    // generic backend/web work over the completed AI projects (see
    // role.projectOverrides in src/data/roles.json). Overrides still pass the
    // same validated + done + kind gates; no undone project can be injected.
    // All selected projects are ordered by finish date descending (most recent
    // first), with role score then slug as tie-breakers.
    const eligible = projects.filter((p) => p.kind === "project" && p.status === "validated" && p.done === true);
    const finishDate = (p) => (p.date || "").split(/\s*[–—]\s*/).pop().trim();
    const byFinishDate = (a, b) =>
      finishDate(b).localeCompare(finishDate(a)) ||
      (b.scores[role.slug] ?? 0) - (a.scores[role.slug] ?? 0) ||
      a.slug.localeCompare(b.slug);
    const validated = (role.projectOverrides
      ? role.projectOverrides
          .map((slug) => eligible.find((p) => p.slug === slug))
          .filter(Boolean)
          .sort(byFinishDate)
      : eligible
          .filter((p) => (p.scores[role.slug] ?? 0) >= 7)
          .sort(byFinishDate)
    ).slice(0, 3).map((p) => ({ ...p, bullets: lang.bullets(p).slice(0, 2) }));

    if (validated.length > 0) {
      const body = validated.map((p) => projectEntry(p, lang)).join(`\n\n\\vspace{${lang.projectGap}}\\entrygap\n\n`);
      const provenance = role.projectOverrides
        ? (langCode === "fr"
          ? "% Sélection explicite (role.projectOverrides) depuis src/data/projects.md (validated + done)"
          : "% Curated selection (role.projectOverrides) from src/data/projects.md (validated + done)")
        : lang.projectsComment;
      tex = tex.replace(lang.projectsRe, (m, head, tail) => `${head}${provenance}\n${body}\n\n${tail}`);
    }

    const outName = `${role.slug}${lang.suffix}.tex`;
    fs.writeFileSync(path.join(process.cwd(), "src", "resumes", outName), tex);
    console.log(
      `src/resumes/${outName}  (projects injected: ${validated.length ? validated.map((p) => p.slug).join(", ") : "none — done-gate kept base projects"})`,
    );
  }

  // Labels within a role group share the exact same resume content; only the
  // visible title line and PDF metadata title/subject change.
  for (const group of roles) {
    const labels = group.labels || [];
    const meta = lang.pick(group);
    for (const label of labels) {
      // The default resume pair (resume.tex / resume-fr.tex) is hand-maintained.
      if (group.slug === generalGroupSlug && label.slug === "software-engineer") continue;
      const baseTitle = meta.headline ? meta.headline.split("|")[0].trim() : "";
      const labelTitle = lang.pickLabelTitle(label);
      if (group.slug !== generalGroupSlug && label.slug === group.slug && labelTitle === baseTitle) continue;

      const source = group.slug === generalGroupSlug
        ? path.join(process.cwd(), lang.generalSource)
        : path.join(process.cwd(), "src", "resumes", `${group.slug}${lang.suffix}.tex`);
      if (!fs.existsSync(source)) throw new Error(`Missing source for label ${label.slug} (${langCode}): ${source}`);

      let tex = fs.readFileSync(source, "utf-8");
      tex = tex.replace(nameLineRe, `$1  {\\small ${esc(labelTitle)}}\\\\[1.5pt]\n`);
      tex = tex.replace(/pdftitle=\{[^}]*\}/, `pdftitle={${esc(lang.labelPdfTitle(labelTitle))}}`);
      tex = tex.replace(/pdfsubject=\{[^}]*\}/, `pdfsubject={${esc(labelTitle)}}`);
      const outName = `${label.slug}${lang.suffix}.tex`;
      fs.writeFileSync(path.join(process.cwd(), "src", "resumes", outName), tex);
      console.log(`src/resumes/${outName}  (label "${labelTitle}", same content as ${group.slug})`);
    }
  }
}
