// Compiles every src/resumes/<role>.tex (skip _base.tex) to src/resumes/<role>.pdf.
// First tunes each resume's vertical rhythm (line spacing + stretchable gaps) via
// scripts/resumes/layout.mjs so shorter resumes fill the page evenly, then
// verifies the one-page rule with pdfinfo.
import fs from "fs";
import path from "path";
import { tuneLayout } from "./layout.mjs";

const buildDir = "/tmp/opencode/texbuild";
fs.mkdirSync(buildDir, { recursive: true });

const texFiles = fs
  .readdirSync(path.join(process.cwd(), "src", "resumes"))
  .filter((f) => f.endsWith(".tex") && !f.startsWith("_"))
  .sort();

let failures = 0;
for (const tex of texFiles) {
  const src = path.join(process.cwd(), "src", "resumes", tex);
  const slug = tex.replace(/\.tex$/, "");
  const info = tuneLayout(src, path.join(buildDir, slug));
  // Second pass already done by tuneLayout; copy the resulting PDF.
  fs.copyFileSync(info.pdfPath, path.join(process.cwd(), "src", "resumes", `${slug}.pdf`));
  const pages = info.pages;
  if (pages !== 1) failures++;
  console.log(
    `src/resumes/${slug}.pdf  (${pages} page${pages === 1 ? "" : "s"}, lead=${info.lead.toFixed(3)}, bottom ink=${info.yMax.toFixed(1)}pt)`,
  );
}
if (failures > 0) { console.error(`ONE-PAGE RULE VIOLATED by ${failures} resume(s)`); process.exit(1); }
