// Adaptive vertical layout for one-page resumes.
//
// Each template exposes:
//   \newcommand{\resumeLead}{...}  (line spacing multiplier, tuned here)
//   \newif\ifresumestretch         (\resumestretchtrue/false toggles flex glue)
//
// Tuning: probe compiles run with stretch disabled to measure the natural
// content height for a candidate \resumeLead. We bisect for the largest leading
// whose ink bottom stays <= NATURAL_TARGET_PT, leaving a little slack for the
// stretchable section/entry/item gaps to distribute down to the bottom margin.
// A final verification compile with stretch enabled confirms the resume still
// fits on one page inside the bottom margin.
import fs from "fs";
import path from "path";
import { pathToFileURL } from "url";
import { execSync } from "child_process";

export const NATURAL_TARGET_PT = 792; // A4 height 841.89pt, bottom margin 36.14pt
export const FINAL_MAX_PT = 805;      // check-resume.py limit is 808.25pt

const LEAD_RE = /\\newcommand\{\\resumeLead\}\{([^}]*)\}/;

function compile(tex, workDir, passes = 1) {
  fs.mkdirSync(workDir, { recursive: true });
  const texPath = path.join(workDir, "layout.tex");
  const pdfPath = path.join(workDir, "layout.pdf");
  fs.writeFileSync(texPath, tex);
  try {
    for (let i = 0; i < passes; i++) {
      execSync(
        `pdflatex -interaction=nonstopmode -halt-on-error -output-directory=${workDir} ${texPath}`,
        { stdio: "pipe", cwd: workDir },
      );
    }
  } catch {
    return { pages: 99, yMax: Infinity, pdfPath };
  }
  let pages = 99;
  try {
    pages = Number(
      execSync(`pdfinfo ${pdfPath}`, { stdio: ["ignore", "pipe", "ignore"] })
        .toString()
        .match(/Pages:\s+(\d+)/)?.[1] ?? 99,
    );
  } catch {
    pages = 99;
  }
  let yMax = Infinity;
  if (pages === 1) {
    const xml = execSync(`pdftotext -bbox ${pdfPath} -`, {
      stdio: ["ignore", "pipe", "ignore"],
    }).toString();
    const ys = [...xml.matchAll(/yMax="([0-9.]+)"/g)].map((m) => Number(m[1]));
    if (ys.length) yMax = Math.max(...ys);
  }
  return { pages, yMax, pdfPath };
}

const withLead = (tex, lead) =>
  tex.replace(LEAD_RE, `\\newcommand{\\resumeLead}{${lead.toFixed(3)}}`);

// Finds the largest leading that fits on one page and respects the ink limit
// both with stretch glue disabled (natural height) and enabled (final page).
export function findBestLead(baseTex, workDir = "/tmp/opencode/texlayout-probe") {
  const match = baseTex.match(LEAD_RE);
  if (!match) throw new Error("Template is missing \\newcommand{\\resumeLead}{...}");
  const minLead = Number(match[1]);
  const maxLead = minLead + 0.35;

  const probeBase = baseTex.replace("\\resumestretchtrue", "\\resumestretchfalse");
  const measureNatural = (lead) =>
    compile(withLead(probeBase, lead), path.join(workDir, "natural"), 1);

  let best = minLead;
  const atMin = measureNatural(minLead);
  if (atMin.pages !== 1 || atMin.yMax > NATURAL_TARGET_PT) {
    // Already dense at the minimum leading: keep minLead and let stretch glue
    // (with its small negative component) handle tiny gaps or slight overflow.
    best = minLead;
  } else {
    let lo = minLead;
    let hi = maxLead;
    for (let i = 0; i < 7; i++) {
      const mid = (lo + hi) / 2;
      const info = measureNatural(mid);
      if (info.pages === 1 && info.yMax <= NATURAL_TARGET_PT) {
        best = mid;
        lo = mid;
      } else {
        hi = mid;
      }
    }
  }

  // Verify with stretch enabled; step down if the flex glue could not absorb it.
  let finalInfo = compile(withLead(baseTex, best), path.join(workDir, "final"), 2);
  while (
    (finalInfo.pages !== 1 || finalInfo.yMax > FINAL_MAX_PT) &&
    best > minLead + 1e-6
  ) {
    best = Math.max(minLead, best - 0.02);
    finalInfo = compile(withLead(baseTex, best), path.join(workDir, "final"), 2);
  }

  return { lead: best, ...finalInfo };
}

// Tunes a .tex file in place (updates \resumeLead) and returns measurements.
export function tuneLayout(texPath, workDir) {
  const abs = path.resolve(texPath);
  const tex = fs.readFileSync(abs, "utf-8");
  const result = findBestLead(tex, workDir);
  const tuned = withLead(tex, result.lead);
  fs.writeFileSync(abs, tuned);
  return { ...result, tex: tuned };
}

// CLI: node scripts/resumes/layout.mjs file1.tex [file2.tex ...]
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  for (const file of process.argv.slice(2)) {
    const info = tuneLayout(file, path.join("/tmp/opencode/texlayout-probe", path.basename(file, ".tex")));
    console.log(`${file}: lead=${info.lead.toFixed(3)} yMax=${info.yMax.toFixed(1)} pages=${info.pages}`);
  }
}
