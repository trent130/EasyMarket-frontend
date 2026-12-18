#!/usr/bin/env node
/**
 * Fail when a staged code file exceeds 500 lines or a commit changes 1,000+ lines.
 *
 * Two independent guards run against the staged index:
 *
 * - File cap: code files (see CODE_EXTENSIONS) may not exceed MAX_FILE_LINES
 *   lines. Generated or vendored paths listed in FILE_SIZE_EXCLUDES are exempt.
 * - Commit guard: a staged diff may not change more than MAX_DIFF_LINES lines
 *   (additions + deletions), neither in a single file nor in the whole commit.
 *   Lockfiles, snapshots and generated paths in DIFF_SIZE_EXCLUDES are exempt.
 *
 * Run it locally with
 *
 *     node scripts/check-code-sizes.mjs --staged
 *
 * and in CI against the checkout with
 *
 *     node scripts/check-code-sizes.mjs --all
 *
 * An intentional bulk change (generated data, a vendored import) can bypass
 * only the commit guard:
 *
 *     ALLOW_LARGE_COMMIT=1 git commit ...
 *
 * The file cap has no environment bypass: split the file into a directory of
 * cohesive modules instead. `git commit --no-verify` remains the escape hatch
 * for reviewed exceptions. See docs/code-size-rules.md for the full policy.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const MAX_FILE_LINES = 500;
const MAX_DIFF_LINES = 1000;
const BYPASS_ENV = 'ALLOW_LARGE_COMMIT';

// Hand-written code this policy governs.
const CODE_EXTENSIONS = ['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.css'];

// Generated or vendored files: no file cap, no commit guard.
const FILE_SIZE_EXCLUDES = [
  'node_modules/',
  '.next/',
  'coverage/',
  'dist/',
  'build/',
  'next-env.d.ts',
  '*.min.js',
  '*.min.css',
  '*.map',
];

// Paths whose staged diff does not count towards the 1,000-line commit guard.
const DIFF_SIZE_EXCLUDES = [
  'node_modules/',
  '.next/',
  'coverage/',
  'yarn.lock',
  'package-lock.json',
  '*.lock',
  '*.snap',
  '__snapshots__/',
];

function normalize(filePath) {
  return filePath.replaceAll('\\', '/').replace(/^\.\//, '');
}

function globToRegExp(glob) {
  let source = '';
  for (const char of glob) {
    if (char === '*') source += '.*';
    else if (char === '?') source += '.';
    else source += char.replace(/[.+^${}()|[\]\\]/g, '\\$&');
  }
  return new RegExp(`^${source}$`);
}

function matches(filePath, patterns) {
  const candidate = normalize(filePath);
  return patterns.some((pattern) => {
    if (pattern.endsWith('/')) return candidate.startsWith(pattern) || candidate.includes(`/${pattern}`);
    return globToRegExp(pattern).test(candidate) || globToRegExp(`*/${pattern}`).test(candidate);
  });
}

export function isCodeFile(filePath) {
  return CODE_EXTENSIONS.some((extension) => normalize(filePath).endsWith(extension));
}

export function isFileSizeExempt(filePath) {
  return matches(filePath, FILE_SIZE_EXCLUDES);
}

export function isDiffExempt(filePath) {
  return matches(filePath, DIFF_SIZE_EXCLUDES);
}

export function countLines(data) {
  if (data.length === 0) return 0;
  let newlines = 0;
  for (const byte of data) if (byte === 10) newlines += 1;
  return newlines + (data[data.length - 1] === 10 ? 0 : 1);
}

function git(args, { text = true } = {}) {
  return execFileSync('git', args, {
    cwd: REPO_ROOT,
    encoding: text ? 'utf8' : 'buffer',
    maxBuffer: 64 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

function stagedFiles() {
  return git(['diff', '--cached', '--name-only', '--diff-filter=ACMR']).split('\n').filter(Boolean);
}

function trackedFiles() {
  return git(['ls-files']).split('\n').filter(Boolean);
}

function stagedContent(filePath) {
  try {
    const data = git(['show', `:${filePath}`], { text: false });
    return data.includes(0) ? null : data;
  } catch {
    return null;
  }
}

function stagedLineCounts(paths) {
  const counts = new Map();
  for (const filePath of paths) {
    const data = stagedContent(filePath);
    if (data !== null) counts.set(filePath, countLines(data));
  }
  return counts;
}

function workingTreeLineCounts(paths) {
  const counts = new Map();
  for (const filePath of paths) {
    try {
      const data = readFileSync(path.join(REPO_ROOT, filePath));
      if (!data.includes(0)) counts.set(filePath, countLines(data));
    } catch {
      // Missing file (deleted in the checkout): nothing to cap.
    }
  }
  return counts;
}

function stagedDiffStats() {
  const output = git(['diff', '--cached', '--numstat', '-M']);
  const stats = [];
  for (const line of output.split('\n')) {
    const parts = line.split('\t');
    if (parts.length !== 3) continue;
    const [added, deleted, filePath] = parts;
    if (added === '-' || deleted === '-') continue;
    stats.push({ path: filePath, added: Number(added), deleted: Number(deleted) });
  }
  return stats;
}

export function checkFileSizes(counts, limit = MAX_FILE_LINES) {
  const problems = [];
  for (const [filePath, lines] of [...counts].sort((a, b) => b[1] - a[1])) {
    if (!isCodeFile(filePath) || isFileSizeExempt(filePath) || lines <= limit) continue;
    problems.push(
      `${filePath} has ${lines} lines (cap ${limit}). Split it into cohesive sub-modules inside a ` +
        'dedicated directory named after the module (see docs/code-size-rules.md).',
    );
  }
  return problems;
}

export function checkDiffSize(stats, limit = MAX_DIFF_LINES) {
  const problems = [];
  let total = 0;
  for (const { path: filePath, added, deleted } of stats) {
    if (isDiffExempt(filePath)) continue;
    const changed = added + deleted;
    total += changed;
    if (changed > limit) {
      problems.push(`${filePath} changes ${changed} lines (${added} added, ${deleted} deleted; limit ${limit}).`);
    }
  }
  if (total > limit) problems.push(`The commit changes ${total} lines in total (limit ${limit}).`);
  return problems;
}

function main(argv) {
  const staged = argv.includes('--staged');
  const all = argv.includes('--all');
  if (staged === all) {
    console.error('usage: node scripts/check-code-sizes.mjs --staged | --all');
    return 2;
  }

  const paths = staged ? stagedFiles() : trackedFiles();
  const counts = staged ? stagedLineCounts(paths) : workingTreeLineCounts(paths);
  const stats = staged ? stagedDiffStats() : [];
  const problems = checkFileSizes(counts);

  if (staged) {
    const diffProblems = checkDiffSize(stats);
    const bypass = process.env[BYPASS_ENV];
    if (diffProblems.length > 0 && bypass && bypass !== '0' && bypass !== 'false') {
      console.error(`code-size: warning: ${BYPASS_ENV} is set, allowing a large commit:`);
      for (const problem of diffProblems) console.error(`  - ${problem}`);
    } else {
      problems.push(...diffProblems);
    }
  }

  if (problems.length > 0) {
    console.error('code-size guard failed:');
    for (const problem of problems) console.error(`  - ${problem}`);
    if (staged) {
      console.error(
        'Break the change into smaller, logical commits. For an intentional bulk change ' +
          `(generated data, vendored import) run: ${BYPASS_ENV}=1 git commit ...`,
      );
    }
    return 1;
  }

  if (staged) {
    const total = stats.filter((entry) => !isDiffExempt(entry.path)).reduce((sum, entry) => sum + entry.added + entry.deleted, 0);
    console.log(`code-size: ${counts.size} staged code file(s) checked, ${total} changed line(s); all within limits.`);
  } else {
    console.log(`code-size: ${counts.size} tracked code file(s) checked; all within the ${MAX_FILE_LINES}-line cap.`);
  }
  return 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
