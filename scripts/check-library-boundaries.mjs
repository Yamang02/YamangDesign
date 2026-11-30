import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PACKAGES_DIR = path.join(ROOT, 'packages');
const SOURCE_EXTENSIONS = new Set(['.cjs', '.js', '.jsx', '.mjs', '.ts', '.tsx']);
const IMPORT_PATTERNS = [
  /\b(?:from\s*|import\s*)['"]([^'"]+)['"]/g,
  /\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g,
  /\brequire\s*\(\s*['"]([^'"]+)['"]\s*\)/g,
];

function isForbiddenSpecifier(specifier) {
  const normalized = specifier.replaceAll('\\', '/');
  return (
    /^@yamang\/workbench(?:\/|$)/.test(normalized) ||
    /^@(app|domain|shared)(?:\/|$)/.test(normalized) ||
    /(^|\/)apps\//.test(normalized)
  );
}

async function* sourceFiles(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name === 'dist') continue;
      yield* sourceFiles(fullPath);
      continue;
    }
    if (entry.isFile() && SOURCE_EXTENSIONS.has(path.extname(entry.name))) {
      yield fullPath;
    }
  }
}

async function main() {
  const violations = [];

  for await (const filePath of sourceFiles(PACKAGES_DIR)) {
    const source = await readFile(filePath, 'utf8');
    for (const pattern of IMPORT_PATTERNS) {
      pattern.lastIndex = 0;
      for (const match of source.matchAll(pattern)) {
        const specifier = match[1];
        if (isForbiddenSpecifier(specifier)) {
          violations.push({ filePath, specifier });
        }
      }
    }
  }

  if (violations.length > 0) {
    for (const violation of violations) {
      const relativePath = path.relative(ROOT, violation.filePath).replaceAll('\\', '/');
      console.error(`${relativePath}: forbidden import "${violation.specifier}"`);
    }
    process.exitCode = 1;
    return;
  }

  console.log('OK: no library-to-app imports found.');
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
