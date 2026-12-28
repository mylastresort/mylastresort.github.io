// Builds the same resumes as the first app and stages their PDFs in this app's
// public/ directory so Astro serves them at /resume.pdf, /resume-fr.pdf and
// /resumes/<role>.pdf + /resumes/<role>-fr.pdf (both in dev and in the static
// dist/ output).
//
// When pdflatex is available (local builds), regenerate the PDFs through the
// main app's scripts first. On hosts without TeX Live, fall back to the
// already-compiled PDFs committed in the main app.
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const appDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const rootDir = path.resolve(appDir, '..')
const publicDir = path.join(appDir, 'public')
const rolesOut = path.join(publicDir, 'resumes')

function hasPdflatex() {
  try {
    execFileSync('pdflatex', ['--version'], { stdio: 'ignore' })
    return true
  } catch {
    return false
  }
}

function runNpm(script) {
  execFileSync('npm', ['run', script], { cwd: rootDir, stdio: 'inherit' })
}

if (hasPdflatex()) {
  runNpm('resumes')
  runNpm('pdf:resumes')
  runNpm('resume')
} else {
  console.log('pdflatex not found — staging precompiled resumes from the main app')
}

fs.mkdirSync(rolesOut, { recursive: true })

// Keep the viewer's role/label catalog in sync with the resume generator.
fs.copyFileSync(
  path.join(rootDir, 'src', 'data', 'roles.json'),
  path.join(appDir, 'src', 'data', 'roles.json'),
)

for (const name of ['resume.pdf', 'resume-fr.pdf']) {
  const from = path.join(rootDir, 'public', name)
  const staged = path.join(publicDir, name)
  // The first app gitignores public/resume*.pdf, so on a clean CI checkout they
  // only exist here as the precompiled PDFs committed in this app.
  if (fs.existsSync(from)) {
    fs.copyFileSync(from, staged)
  } else if (!fs.existsSync(staged)) {
    throw new Error(`Missing ${name}: expected it in the main app or staged in resume-viewer/public/`)
  }
  console.log(`resume-viewer/public/${name}`)
}

const rolesSrc = path.join(rootDir, 'src', 'resumes')
for (const name of fs.readdirSync(rolesSrc).filter((f) => f.endsWith('.pdf')).sort()) {
  fs.copyFileSync(path.join(rolesSrc, name), path.join(rolesOut, name))
  console.log(`resume-viewer/public/resumes/${name}`)
}
