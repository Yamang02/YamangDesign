import { afterEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { globToRegExp, headingSlugs, loadSchema, validate } from '../scripts/lib/core.mjs';

const pack = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const roots = [];
const epic = 'docs/epics/E001.2026-01-01_demo';

function write(root, path, value) {
  const target = join(root, path);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, typeof value === 'string' ? value : JSON.stringify(value, null, 2));
}

function plan(phase, extra = {}) {
  return {
    schema: 'agent-workflow.plan/v1',
    unit: `E001/${phase}`,
    goal: `Goal of ${phase}`,
    read: ['docs/ssot.md#rules'],
    files: { edit: ['src/a/**'], create: [], exclusive: ['src/shared/index.ts'] },
    tasks: [{ id: 'T1', outcome: 'Thing exists', accept: [{ id: 'T1.a', text: 'Thing is exported' }] }],
    checks: ['npm run check'],
    ...extra,
  };
}

function report(extra = {}) {
  return {
    schema: 'agent-workflow.report/v1',
    unit: 'E001/P01',
    state: 'done',
    rev: { base: 'a', result: 'b' },
    accept: [{ id: 'T1.a', state: 'met', evidence: ['src/a/thing.ts#Thing'] }],
    files: { changed: ['src/a/thing.ts'], added: [], removed: [] },
    checks: [{ cmd: 'npm run check', exit: 0 }],
    ...extra,
  };
}

function project({ reportValue = report(), plans = { P01: plan('P01'), P02: plan('P02', { after: ['P01'] }) } } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'agent-workflow-'));
  roots.push(root);
  write(root, 'agent-workflow.config.json', {
    schema: 'agent-workflow.config/v1',
    project: 'demo',
    language: 'en',
    paths: { epics: 'docs/epics', briefs: 'docs/briefs', archive: { epic: 'docs/archive', brief: 'docs/archive/briefs' }, backlog: 'docs/backlog.md' },
    checks: [{ id: 'all', paths: ['**'], commands: ['npm run check'] }],
    install: { targets: ['.claude/skills'] },
  });
  write(root, 'docs/ssot.md', '# SSOT\n\n## Rules\n\n## Rules\n');
  write(root, 'src/a/thing.ts', 'export const Thing = 1;\n');
  write(root, `${epic}/Readme.md`, '# E001\n\n<!-- agent-workflow:progress:start -->\n<!-- agent-workflow:progress:end -->\n');
  for (const [phase, value] of Object.entries(plans)) write(root, `${epic}/phases/${phase}.plan.json`, value);
  if (reportValue) write(root, `${epic}/reports/P01.json`, reportValue);
  return root;
}

function run(root, script, args = []) {
  return spawnSync(process.execPath, [join(pack, 'scripts', script), ...args], { cwd: root, encoding: 'utf8' });
}

afterEach(() => { while (roots.length) rmSync(roots.pop(), { recursive: true, force: true }); });

describe('schemas', () => {
  it('accept the templates', () => {
    assert.deepEqual(validate(loadSchema('plan'), JSON.parse(readFileSync(join(pack, 'templates/plan.json'), 'utf8'))), []);
    assert.deepEqual(validate(loadSchema('report'), JSON.parse(readFileSync(join(pack, 'templates/report.json'), 'utf8'))), []);
  });
  it('reject long strings and unknown keys', () => {
    const errors = validate(loadSchema('plan'), plan('P01', { goal: 'x'.repeat(201), extra: true }));
    assert.ok(errors.some((error) => error.includes('longer than 200')));
    assert.ok(errors.some((error) => error.includes('unknown key "extra"')));
  });
});

describe('helpers', () => {
  it('slug headings like the GitHub renderer', () => {
    const slugs = headingSlugs('# A `b` & C\n```\n# skipped\n```\n## Dup\n## Dup\n## 사용자 검증\n');
    assert.deepEqual([...slugs], ['a-b--c', 'dup', 'dup-1', '사용자-검증']);
  });
  it('match globs', () => {
    assert.ok(globToRegExp('src/**').test('src/a/b.ts'));
    assert.ok(globToRegExp('src/**/x.ts').test('src/x.ts'));
    assert.ok(!globToRegExp('src/*.ts').test('src/a/b.ts'));
  });
});

describe('check-reports', () => {
  it('passes a consistent epic', () => {
    const result = run(project(), 'check-reports.mjs');
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /1 JSON unit container\(s\), 0 error/);
  });
  it('fails on missing accept, unreserved files, and failed checks', () => {
    const root = project({ reportValue: report({ accept: [], files: { changed: ['src/b.ts', 'src/shared/index.ts'], added: [], removed: [] }, checks: [{ cmd: 'npm run check', exit: 1 }] }) });
    const result = run(root, 'check-reports.mjs');
    assert.equal(result.status, 1);
    assert.match(result.stderr, /accept T1\.a from the plan is not reported/);
    assert.match(result.stderr, /src\/b\.ts is outside the plan's files/);
    assert.match(result.stderr, /exclusive resource/);
    assert.match(result.stderr, /exit is 1/);
  });
  it('fails on broken anchors and unknown phases', () => {
    const root = project({ plans: { P01: plan('P01', { read: ['docs/ssot.md#nope'], after: ['P09'] }) } });
    const result = run(root, 'check-reports.mjs');
    assert.equal(result.status, 1);
    assert.match(result.stderr, /heading #nope not found/);
    assert.match(result.stderr, /unknown phase P09/);
  });
  it('accepts declared outside-reservation files but not under forbid_extra', () => {
    const files = { changed: ['src/a/thing.ts', 'docs/ssot.md'], added: [], removed: [], outside_reservation: [{ path: 'docs/ssot.md', why: 'rule moved' }] };
    assert.equal(run(project({ reportValue: report({ files }) }), 'check-reports.mjs').status, 0);
    const strict = project({ reportValue: report({ files }), plans: { P01: plan('P01', { files: { edit: ['src/a/**'], forbid_extra: true } }) } });
    assert.match(run(strict, 'check-reports.mjs').stderr, /forbids extra files/);
  });
  it('warns instead of failing on stale refs once a unit is accepted', () => {
    const stale = { accept: [{ id: 'T1.a', state: 'met', evidence: ['src/a/gone.ts'] }] };
    const plans = { P01: plan('P01', { read: ['docs/gone.md'] }) };
    assert.equal(run(project({ reportValue: report(stale), plans }), 'check-reports.mjs').status, 1);
    const accepted = report({ ...stale, review: { verdict: 'ACCEPT', by: 'pm', rev: 'b', items: [] } });
    const result = run(project({ reportValue: accepted, plans }), 'check-reports.mjs');
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stderr, /warn .*src\/a\/gone\.ts does not exist/);
    assert.match(result.stderr, /warn .*docs\/gone\.md does not exist/);
  });
  it('requires blockers for blocked reports and evidence for met items', () => {
    const root = project({ reportValue: report({ state: 'blocked', accept: [{ id: 'T1.a', state: 'met', evidence: [] }] }) });
    const result = run(root, 'check-reports.mjs');
    assert.match(result.stderr, /needs at least one blocker/);
    assert.match(result.stderr, /met without evidence/);
  });
  it('validates findings', () => {
    const root = project();
    write(root, `${epic}/review.json`, { schema: 'agent-workflow.findings/v1', audit: { id: 'rv1', kind: 'plan-review', rev: null, verdict: 'executable' }, findings: [{ id: 'F1', severity: 'critical', rule: 'docs/ssot.md#rules', at: ['src/a/thing.ts'], fact: 'x', route: 'plan', state: 'open' }] });
    assert.match(run(root, 'check-reports.mjs').stderr, /verdict executable with an open critical finding/);
  });
});

describe('render-reports', () => {
  it('writes and checks the progress block', () => {
    const root = project();
    assert.equal(run(root, 'render-reports.mjs', [epic, '--check']).status, 1);
    assert.equal(run(root, 'render-reports.mjs', [epic, '--write']).status, 0);
    const readme = readFileSync(join(root, epic, 'Readme.md'), 'utf8');
    assert.match(readme, /\| P01 \| Goal of P01 \| - \| done \| 1\/1 \| 1\/1 \| - \|/);
    assert.match(readme, /\| P02 \| Goal of P02 \| P01 \| not started \| 0\/1 \| - \| - \|/);
    assert.equal(run(root, 'render-reports.mjs', [epic, '--check']).status, 0);
  });
  it('summarizes a report', () => {
    const root = project({ reportValue: report({ state: 'partial', accept: [{ id: 'T1.a', state: 'unverified' }] }) });
    const result = run(root, 'render-reports.mjs', ['--summary', `${epic}/reports/P01.json`]);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /E001\/P01: partial · 0\/1/);
    assert.match(result.stdout, /Not met: T1\.a\(unverified\)/);
  });
});

describe('install-skills', () => {
  it('installs and then reports no drift', () => {
    const root = project();
    assert.equal(run(root, 'install-skills.mjs', ['--check']).status, 1);
    assert.equal(run(root, 'install-skills.mjs').status, 0);
    assert.equal(run(root, 'install-skills.mjs', ['--check']).status, 0);
    assert.equal(readFileSync(join(root, '.claude/skills/pm/SKILL.md'), 'utf8'), readFileSync(join(pack, 'skills/pm/SKILL.md'), 'utf8'));
  });
});
