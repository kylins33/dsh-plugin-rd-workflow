#!/usr/bin/env node
/**
 * Check or synchronize OVERALL-ARCHITECTURE blocks and module-document references.
 *
 * Usage:
 *   node architecture-sync.mjs [--cwd <repo>] [--write]
 *
 * Default mode checks:
 *   - ARCHITECTURE.md and every docs/rd/modules/mod-*.md contain an
 *     OVERALL-ARCHITECTURE block and all blocks are identical.
 *   - Every module document is referenced from ARCHITECTURE.md, PROJECT_MAP.md
 *     and TEAM.md.
 *   - Every module document referenced from ARCHITECTURE.md and PROJECT_MAP.md
 *     exists.
 *
 * It checks references, not Markdown table rows, and does not validate Mermaid
 * syntax or section completeness. TEAM.md references are not required to point
 * to existing files because TEAM.md keeps historical dispatch records.
 *
 * --write copies the ARCHITECTURE.md block into every module document before
 * running the same checks. It does not create module documents or add index
 * references; those remain a manual task.
 */
import fs from 'node:fs'
import path from 'node:path'

const BEGIN = '<!-- OVERALL-ARCHITECTURE:BEGIN -->'
const END = '<!-- OVERALL-ARCHITECTURE:END -->'
const MODULE_REF_RE = /(?:docs\/rd\/)?modules\/(mod-[A-Za-z0-9][A-Za-z0-9_-]*\.md)/g

function parseArgs(argv) {
  let cwd = process.cwd()
  let write = false
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--write') {
      write = true
    } else if (arg === '--cwd') {
      if (!argv[i + 1]) throw new Error('--cwd requires a directory')
      cwd = argv[++i]
    } else if (arg === '--help' || arg === '-h') {
      console.log('Usage: node architecture-sync.mjs [--cwd <repo>] [--write]')
      process.exit(0)
    } else {
      throw new Error(`Unknown argument: ${arg}`)
    }
  }
  return { cwd: path.resolve(cwd), write }
}

function read(file) {
  try {
    return fs.readFileSync(file, 'utf8')
  } catch (error) {
    throw new Error(`Cannot read ${file}: ${error.message}`)
  }
}

function extractBlock(text) {
  const normalized = text.replace(/\r\n/g, '\n')
  const beginCount = normalized.split(BEGIN).length - 1
  const endCount = normalized.split(END).length - 1
  if (beginCount !== 1 || endCount !== 1) {
    return { error: `expected one BEGIN and one END marker (got ${beginCount}/${endCount})` }
  }
  const beginAt = normalized.indexOf(BEGIN)
  const endAt = normalized.indexOf(END, beginAt + BEGIN.length)
  if (endAt === -1) return { error: 'END marker appears before BEGIN marker' }
  const block = normalized.slice(beginAt, endAt + END.length)
  if (block.includes('（在此放') || block.includes('原样复制 ARCHITECTURE.md')) {
    return { error: 'block still contains template placeholder text' }
  }
  return { block }
}

function moduleFiles(cwd) {
  const dir = path.join(cwd, 'docs', 'rd', 'modules')
  if (!fs.existsSync(dir)) return []
  return fs.readdirSync(dir)
    .filter((name) => /^mod-.*\.md$/.test(name))
    .sort()
    .map((name) => ({ name, file: path.join(dir, name), rel: `docs/rd/modules/${name}` }))
}

function allReferences(text) {
  return new Set([...text.replace(/\r\n/g, '\n').matchAll(MODULE_REF_RE)].map((m) => m[1]))
}

function replaceBlock(text, canonical) {
  const eol = text.includes('\r\n') ? '\r\n' : '\n'
  const normalized = text.replace(/\r\n/g, '\n')
  const beginCount = normalized.split(BEGIN).length - 1
  const endCount = normalized.split(END).length - 1
  if (beginCount !== 1 || endCount !== 1) return null
  const beginAt = normalized.indexOf(BEGIN)
  const endAt = normalized.indexOf(END, beginAt + BEGIN.length)
  if (endAt === -1) return null
  const next = `${normalized.slice(0, beginAt)}${canonical}${normalized.slice(endAt + END.length)}`
  return eol === '\r\n' ? next.replace(/\n/g, '\r\n') : next
}

function main() {
  let options
  try {
    options = parseArgs(process.argv.slice(2))
  } catch (error) {
    console.error(error.message)
    process.exit(2)
  }

  const { cwd, write } = options
  const architectureFile = path.join(cwd, 'docs', 'rd', 'ARCHITECTURE.md')
  const projectMapFile = path.join(cwd, 'docs', 'rd', 'PROJECT_MAP.md')
  const teamFile = path.join(cwd, 'docs', 'rd', 'TEAM.md')
  let architectureText
  let projectMapText
  let teamText
  let canonical
  try {
    architectureText = read(architectureFile)
    projectMapText = read(projectMapFile)
    teamText = read(teamFile)
    const extracted = extractBlock(architectureText)
    if (extracted.error) throw new Error(`ARCHITECTURE.md: ${extracted.error}`)
    canonical = extracted.block
  } catch (error) {
    console.error(`architecture-sync: ${error.message}`)
    process.exit(2)
  }

  const errors = []
  const docs = moduleFiles(cwd)
  const existing = new Set(docs.map((doc) => doc.name))
  for (const doc of docs) {
    const text = read(doc.file)
    const extracted = extractBlock(text)
    if (extracted.error) {
      errors.push(`${doc.rel}: ${extracted.error}`)
    } else if (extracted.block !== canonical) {
      if (write) {
        const replaced = replaceBlock(text, canonical)
        if (replaced === null) {
          errors.push(`${doc.rel}: cannot replace block (markers invalid)`)
        } else {
          fs.writeFileSync(doc.file, replaced, 'utf8')
          console.log(`architecture-sync: synchronized ${doc.rel}`)
        }
      } else {
        errors.push(`${doc.rel}: OVERALL-ARCHITECTURE block differs from ARCHITECTURE.md`)
      }
    }
  }

  for (const index of [
    { label: 'PROJECT_MAP.md', text: projectMapText, allowHistorical: false },
    { label: 'ARCHITECTURE.md', text: architectureText, allowHistorical: false },
    { label: 'TEAM.md', text: teamText, allowHistorical: true },
  ]) {
    const refs = allReferences(index.text)
    for (const doc of docs) {
      if (!refs.has(doc.name)) {
        errors.push(`${index.label}: missing reference to ${doc.rel}`)
      }
    }
    if (!index.allowHistorical) {
      for (const ref of refs) {
        if (!existing.has(ref)) {
          errors.push(`${index.label}: referenced document does not exist: docs/rd/modules/${ref}`)
        }
      }
    }
  }

  if (errors.length) {
    console.error(`architecture-sync: ${errors.length} problem(s) found`)
    for (const error of errors) console.error(`- ${error}`)
    process.exit(1)
  }
  console.log(`architecture-sync: OK (${docs.length} module document${docs.length === 1 ? '' : 's'} checked)`)
}

main()
