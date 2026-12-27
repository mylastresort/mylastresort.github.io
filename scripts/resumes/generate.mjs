// Generates one LaTeX resume per role from src/resumes/_base.tex + src/data/roles.json
// + validated DONE projects from src/data/projects.md + validated awards from src/data/awards.md.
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
const base = fs.readFileSync(path.join(process.cwd(), "src", "resumes", "_base.tex"), "utf-8");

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

// The name line and the headline position inside the \begin{center} block.
// The headline (after the LARGE name line) is rendered from the role's headline
// first segment; the line ends with a LaTeX linebreak "\\[1.5pt]".
const nameLineRe = /(  \{\\LARGE\\bfseries\\color\{accent\} Samy Tamim\}\\\\\[1\.5pt\]\n)(  \{\\small [^\n]*\}\\\\\[1\.5pt\]\n)?/;
const summaryRe = /(\\section\{Professional Summary\}\n)[\s\S]*?(?=% ── Work Experience|\\section\{Work Experience\})/;
const projectsRe = /(\\section\{Projects\}\n)[\s\S]*?(\\section\{Technical Skills\})/;
// Matches either the section form or the compact inline form.
const awardsRe = /(% ── Certifications ─[^\n]*\n[\s\S]*?(?=% ── (?:Projects|Projets)|\\section\{(?:Projects|Projets|Technical Skills|Compétences)\}|\\end\{document\})|(?:\\vspace\{0\.18em\}\n)?\\noindent\{\\footnotesize \\textbf\{Certification[^}]*:\}[\s\S]*?(?=% ── (?:Projects|Projets)|\\section\{(?:Projects|Projets)\}|\\end\{document\}))/;

function awardEntry(a) {
  const name = a.link ? `\\href{${a.link}}{\\textbf{${esc(a.name)}}}` : `\\textbf{${esc(a.name)}}`;
  const issuer = a.issuer ? `\\enspace|\\enspace ${esc(a.issuer)}` : "";
  return `\\noindent{\\footnotesize ${name}${issuer} \\hfill \\textbf{${esc(a.date)}}}`;
}

function awardsSection() {
  if (awards.length === 0) return "";
  const body = awards.map(awardEntry).join("\\\\[1pt]\n");
  return `% ── Certifications ───────────────────────────────────────────────────────────\n\\section{Certifications}\n${body}\n\n`;
}

function projectEntry(p) {
  const bullets = p.bullets.map((b) => `  \\item ${esc(b)}`).join("\n");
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

const baseRoles = roles.filter((r) => r.slug !== generalGroupSlug);

for (const role of baseRoles) {
  let tex = base;

  // Headline: render ONLY the first segment of the role headline (before the pipe).
  // e.g. "AI Engineer | LLM Workflows, Agentic Systems & LLM Ops" -> "AI Engineer"
  const title = role.headline.split("|")[0].trim();
  tex = tex.replace(nameLineRe, `$1  {\\small ${esc(title)}}\\\\[1.5pt]\n`);
  tex = tex.replace(summaryRe, (m, head) => `${head}${esc(role.summary)}\n\n`);
  tex = tex.replace(/pdfsubject=\{[^}]*\}/, `pdfsubject={${role.name}}`);
  tex = tex.replace(/pdfkeywords=\{[^}]*\}/, `pdfkeywords={${role.keywords}}`);

  // Awards/certifications: data-driven from src/data/awards.md (validated only).
  const aSec = awardsSection();
  if (awardsRe.test(tex)) {
    tex = tex.replace(awardsRe, aSec);
  } else if (aSec) {
    tex = tex.replace(/(% ── Projects ─|% ── Projets ─|\\section\{Projects\}|\\section\{Projets\})/, `${aSec}$1`);
  }

  const validated = projects
    .filter((p) => p.kind === "project" && p.status === "validated" && p.done === true && (p.scores[role.slug] ?? 0) >= 7)
    .sort((a, b) =>
      (b.scores[role.slug] ?? 0) - (a.scores[role.slug] ?? 0) ||
      (b.date || "").localeCompare(a.date || "") ||
      a.slug.localeCompare(b.slug),
    )
    .slice(0, 3)
    .map((p) => ({ ...p, bullets: p.bullets.slice(0, 2) }));

  if (validated.length > 0) {
    const body = validated.map(projectEntry).join("\n\n\\vspace{0.40em}\n\n");
    tex = tex.replace(projectsRe, (m, head, tail) => `${head}% Auto-generated from src/data/projects.md (validated + done, score >= 7)\n${body}\n\n${tail}`);
  }

  fs.writeFileSync(path.join(process.cwd(), "src", "resumes", `${role.slug}.tex`), tex);
  console.log(
    `src/resumes/${role.slug}.tex  (projects injected: ${validated.length ? validated.map((p) => p.slug).join(", ") : "none — done-gate kept base projects"})`,
  );
}

// Labels within a role group share the exact same resume content; only the
// visible title line and PDF metadata title/subject change.
for (const group of roles) {
  const labels = group.labels || [];
  for (const label of labels) {
    if (group.slug === generalGroupSlug && label.slug === "software-engineer") continue; // uses resume.pdf
    const baseTitle = group.headline ? group.headline.split("|")[0].trim() : "";
    if (group.slug !== generalGroupSlug && label.slug === group.slug && label.title === baseTitle) continue;

    const source = group.slug === generalGroupSlug
      ? path.join(process.cwd(), "resume", "resume.tex")
      : path.join(process.cwd(), "src", "resumes", `${group.slug}.tex`);
    if (!fs.existsSync(source)) throw new Error(`Missing source for label ${label.slug}: ${source}`);

    let tex = fs.readFileSync(source, "utf-8");
    tex = tex.replace(nameLineRe, `$1  {\\small ${esc(label.title)}}\\\\[1.5pt]\n`);
    tex = tex.replace(/pdftitle=\{[^}]*\}/, `pdftitle={Samy Tamim - ${esc(label.title)} Resume}`);
    tex = tex.replace(/pdfsubject=\{[^}]*\}/, `pdfsubject={${esc(label.title)}}`);
    fs.writeFileSync(path.join(process.cwd(), "src", "resumes", `${label.slug}.tex`), tex);
    console.log(`src/resumes/${label.slug}.tex  (label "${label.title}", same content as ${group.slug})`);
  }
}
