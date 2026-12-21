import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const PACK_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const CONFIG_FILE = 'agent-workflow.config.json';
export const INSTALL_MANIFEST = 'yamang-agent-skill.json';
export const SCHEMA_IDS = {
  plan: 'agent-workflow.plan/v1',
  report: 'agent-workflow.report/v1',
  findings: 'agent-workflow.findings/v1',
  config: 'agent-workflow.config/v1',
};

export function findProjectRoot(start = process.cwd()) {
  let dir = resolve(start);
  for (;;) {
    if (existsSync(join(dir, CONFIG_FILE))) return dir;
    const parent = dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
}

export function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

export function loadSchema(name) {
  const file = name === 'config' ? 'config.schema.json' : join('schemas', `${name}.v1.json`);
  return readJson(join(PACK_ROOT, file));
}

export function loadConfig(root) {
  const path = join(root, CONFIG_FILE);
  const config = readJson(path);
  const errors = validate(loadSchema('config'), config).map((error) => `${CONFIG_FILE}: ${error}`);
  return { config, errors };
}

function typeOf(value) {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  if (Number.isInteger(value)) return 'integer';
  return typeof value;
}

function typeMatches(expected, actual) {
  if (expected === actual) return true;
  return expected === 'number' && actual === 'integer';
}

function resolveRef(rootSchema, ref) {
  if (!ref.startsWith('#/')) throw new Error(`unsupported $ref ${ref}`);
  return ref.slice(2).split('/').reduce((node, key) => node[key], rootSchema);
}

export function validate(schema, value, rootSchema = schema, at = '$') {
  if (schema.$ref) return validate(resolveRef(rootSchema, schema.$ref), value, rootSchema, at);
  const errors = [];
  const actual = typeOf(value);
  if (schema.type) {
    const types = Array.isArray(schema.type) ? schema.type : [schema.type];
    if (!types.some((type) => typeMatches(type, actual))) return [`${at}: expected ${types.join('|')}, got ${actual}`];
  }
  if ('const' in schema && value !== schema.const) errors.push(`${at}: must be ${JSON.stringify(schema.const)}`);
  if (schema.enum && !schema.enum.includes(value)) errors.push(`${at}: must be one of ${schema.enum.map((item) => JSON.stringify(item)).join(', ')}`);
  if (actual === 'string') {
    if (schema.minLength !== undefined && value.length < schema.minLength) errors.push(`${at}: shorter than ${schema.minLength}`);
    if (schema.maxLength !== undefined && value.length > schema.maxLength) errors.push(`${at}: longer than ${schema.maxLength} chars (${value.length})`);
    if (schema.pattern && !new RegExp(schema.pattern, 'u').test(value)) errors.push(`${at}: does not match ${schema.pattern}`);
  }
  if (actual === 'array') {
    if (schema.minItems !== undefined && value.length < schema.minItems) errors.push(`${at}: needs at least ${schema.minItems} item(s)`);
    if (schema.items) value.forEach((item, index) => errors.push(...validate(schema.items, item, rootSchema, `${at}[${index}]`)));
  }
  if (actual === 'object') {
    for (const key of schema.required ?? []) if (!(key in value)) errors.push(`${at}: missing "${key}"`);
    const properties = schema.properties ?? {};
    for (const [key, child] of Object.entries(value)) {
      if (key in properties) errors.push(...validate(properties[key], child, rootSchema, `${at}.${key}`));
      else if (schema.additionalProperties === false) errors.push(`${at}: unknown key "${key}"`);
      else if (typeof schema.additionalProperties === 'object') errors.push(...validate(schema.additionalProperties, child, rootSchema, `${at}.${key}`));
    }
  }
  return errors;
}

export function headingSlug(text) {
  return text
    .toLowerCase()
    .replace(/<[^>]*>/g, '')
    .replace(/\\?[`*_]/g, '')
    .replace(/&amp;/g, '')
    .replace(/[^\p{L}\p{N} _-]/gu, '')
    .trim()
    .replace(/ /g, '-');
}

export function headingSlugs(markdown) {
  const slugs = new Set();
  const seen = new Map();
  let fenced = false;
  for (const line of markdown.split(/\r?\n/)) {
    if (/^\s*(```|~~~)/.test(line)) { fenced = !fenced; continue; }
    if (fenced) continue;
    const match = line.match(/^#{1,6}\s+(.+?)\s*#*\s*$/);
    if (!match) continue;
    const base = headingSlug(match[1]);
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    slugs.add(count === 0 ? base : `${base}-${count}`);
  }
  return slugs;
}

export function createRefResolver(root) {
  const cache = new Map();
  return function refProblem(ref) {
    if (/^[a-z]+:\/\//i.test(ref)) return null;
    const hash = ref.indexOf('#');
    const pathPart = (hash === -1 ? ref : ref.slice(0, hash)).replace(/:\d+(-\d+)?$/, '');
    const fragment = hash === -1 ? '' : ref.slice(hash + 1);
    if (!pathPart) return `ref "${ref}" has no path`;
    const full = join(root, pathPart);
    if (!existsSync(full)) return `ref "${ref}": ${pathPart} does not exist`;
    if (!fragment || !pathPart.endsWith('.md')) return null;
    if (!cache.has(full)) cache.set(full, headingSlugs(readFileSync(full, 'utf8')));
    return cache.get(full).has(fragment) ? null : `ref "${ref}": heading #${fragment} not found`;
  };
}

export function globToRegExp(glob) {
  let out = '';
  for (let i = 0; i < glob.length; i += 1) {
    const char = glob[i];
    if (char === '*' && glob[i + 1] === '*') {
      if (glob[i + 2] === '/') { out += '(?:.*/)?'; i += 2; } else { out += '.*'; i += 1; }
    } else if (char === '*') out += '[^/]*';
    else if (char === '?') out += '[^/]';
    else out += char.replace(/[.+^${}()|[\]\\]/g, '\\$&');
  }
  return new RegExp(`^${out}$`);
}

export function matchesAny(path, globs) {
  return globs.some((glob) => globToRegExp(glob).test(path));
}

export function toPosix(path) {
  return path.split(sep).join('/');
}

export function rel(root, path) {
  return toPosix(relative(root, path));
}

function listDirs(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => join(dir, entry.name));
}

function jsonFiles(dir, suffix) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((name) => name.endsWith(suffix)).sort().map((name) => join(dir, name));
}

export function describeContainer(dir) {
  const phasesDir = join(dir, 'phases');
  const reportsDir = join(dir, 'reports');
  const plans = jsonFiles(phasesDir, '.plan.json');
  const briefPlan = join(dir, 'plan.json');
  const briefReport = join(dir, 'report.json');
  const findings = ['findings.json', 'review.json'].map((name) => join(dir, name)).filter((path) => existsSync(path));
  if (plans.length > 0) {
    return {
      kind: 'epic',
      dir,
      units: plans.map((plan) => {
        const phase = plan.slice(phasesDir.length + 1).replace(/\.plan\.json$/, '');
        const report = join(reportsDir, `${phase}.json`);
        return { phase, plan, report: existsSync(report) ? report : null };
      }),
      strayReports: jsonFiles(reportsDir, '.json').filter((report) => !plans.some((plan) => plan.endsWith(`${report.slice(reportsDir.length + 1).replace(/\.json$/, '')}.plan.json`))),
      findings,
    };
  }
  if (existsSync(briefPlan)) {
    return { kind: 'brief', dir, units: [{ phase: null, plan: briefPlan, report: existsSync(briefReport) ? briefReport : null }], strayReports: [], findings };
  }
  return null;
}

export function activeContainers(root, config) {
  const dirs = [...listDirs(join(root, config.paths.epics)), ...listDirs(join(root, config.paths.briefs))];
  return dirs.map(describeContainer).filter(Boolean);
}

export function listFiles(dir, prefix = '') {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? listFiles(join(dir, entry.name), `${prefix}${entry.name}/`) : [`${prefix}${entry.name}`])).sort();
}

// Content digest of a directory. CRLF counts as LF so a Windows checkout has the same digest.
export function treeDigest(dir) {
  const hash = createHash('sha256');
  for (const file of listFiles(dir)) {
    const content = readFileSync(join(dir, file), 'latin1').replaceAll('\r\n', '\n');
    hash.update(`${file}\0${Buffer.byteLength(content, 'latin1')}\0`).update(content, 'latin1');
  }
  return hash.digest('hex');
}

// Compares installed copies with the digests recorded at install time; needs no access to the source repository.
export function installedProblems(targetDir, packDir = PACK_ROOT) {
  const path = join(targetDir, INSTALL_MANIFEST);
  if (!existsSync(path)) return [];
  const { digests = {}, packDigest } = readJson(path);
  const problems = [];
  for (const [id, digest] of Object.entries(digests)) {
    const dir = join(targetDir, id);
    if (!existsSync(dir)) problems.push(`${id}: missing`);
    else if (treeDigest(dir) !== digest) problems.push(`${id}: edited after install; change the source and reinstall`);
  }
  if (packDir && packDigest && treeDigest(packDir) !== packDigest) problems.push(`${INSTALL_MANIFEST}: agent-workflow/ was edited after install; change the source and reinstall`);
  return problems;
}

export function isDirectory(path) {
  return existsSync(path) && statSync(path).isDirectory();
}
