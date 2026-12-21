#!/usr/bin/env node
import { execSync } from 'node:child_process';
import { basename, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  SCHEMA_IDS, activeContainers, createRefResolver, describeContainer, findProjectRoot, isDirectory,
  loadConfig, loadSchema, matchesAny, readJson, rel, validate,
} from './lib/core.mjs';

function containerId(dir) {
  return basename(dir).split('.')[0];
}

function expectedUnit(container, unit) {
  return container.kind === 'epic' ? `${containerId(container.dir)}/${unit.phase}` : basename(container.dir);
}

function dupes(values) {
  const seen = new Set();
  return values.filter((value) => (seen.has(value) ? true : (seen.add(value), false)));
}

// Code keeps moving after a unit is accepted, so its references may stop resolving without anything being wrong.
export function isSettled(report) {
  return report?.state === 'done' && report.review?.verdict === 'ACCEPT';
}

export function checkPlan(plan, ctx) {
  const out = [];
  const taskIds = plan.tasks.map((task) => task.id);
  const acceptIds = plan.tasks.flatMap((task) => task.accept.map((item) => item.id));
  for (const id of dupes(taskIds)) out.push(`duplicate task id ${id}`);
  for (const id of dupes(acceptIds)) out.push(`duplicate accept id ${id}`);
  for (const task of plan.tasks) for (const dep of task.after ?? []) if (!taskIds.includes(dep)) out.push(`task ${task.id} waits on unknown task ${dep}`);
  for (const phase of [...(plan.after ?? []), ...(plan.successor_expects ?? []).map((item) => item.to)]) {
    if (ctx.phases && !ctx.phases.includes(phase)) out.push(`unknown phase ${phase}`);
  }
  const refs = [...(plan.read ?? []), ...(plan.gates ?? []).map((gate) => gate.ref), ...(plan.owners ?? []).flatMap((owner) => [owner.owner, owner.ssot, ...(owner.consumers ?? [])])];
  for (const ref of refs) {
    if (!ref) continue;
    const problem = ctx.refProblem(ref);
    if (!problem) continue;
    if (ctx.staleRef) ctx.staleRef(problem);
    else out.push(problem);
  }
  return out;
}

export function checkReport(report, plan, ctx) {
  const errors = [];
  const warnings = [];
  const planAccept = plan.tasks.flatMap((task) => task.accept.map((item) => item.id));
  const reported = report.accept.map((item) => item.id);
  for (const id of planAccept) if (!reported.includes(id)) errors.push(`accept ${id} from the plan is not reported`);
  for (const id of reported) if (!planAccept.includes(id)) errors.push(`accept ${id} is not in the plan`);
  for (const id of dupes(reported)) errors.push(`accept ${id} reported twice`);

  const reserved = [...plan.files.edit, ...(plan.files.create ?? [])];
  const exclusive = plan.files.exclusive ?? [];
  const declared = new Set((report.files.outside_reservation ?? []).map((item) => item.path));
  const touched = [...report.files.changed, ...report.files.added, ...report.files.removed];
  for (const path of touched) {
    if (matchesAny(path, exclusive)) errors.push(`${path} is an exclusive resource of another owner`);
    else if (!matchesAny(path, reserved) && !declared.has(path)) errors.push(`${path} is outside the plan's files and not declared in outside_reservation`);
  }
  if (plan.files.forbid_extra && declared.size > 0) errors.push('plan forbids extra files but outside_reservation is not empty');
  for (const path of declared) if (!touched.includes(path)) warnings.push(`outside_reservation lists ${path} but no file list contains it`);

  const blockers = report.blockers ?? [];
  const needed = (report.ssot ?? []).filter((item) => item.delta === 'needed');
  const notMet = report.accept.filter((item) => item.state !== 'met');
  const failedChecks = report.checks.filter((check) => check.exit !== 0);
  const missingChecks = plan.checks.filter((cmd) => !report.checks.some((check) => check.cmd === cmd));
  if (report.state === 'done') {
    for (const item of notMet) errors.push(`state done but accept ${item.id} is ${item.state}`);
    if (blockers.length > 0) errors.push('state done but blockers are listed');
    for (const item of needed) errors.push(`state done but SSOT update still needed: ${item.doc}`);
    for (const check of failedChecks) errors.push(`state done but check "${check.cmd}" exit is ${check.exit}`);
    for (const cmd of missingChecks) errors.push(`state done but plan check "${cmd}" was not reported`);
  } else {
    for (const cmd of missingChecks) warnings.push(`plan check "${cmd}" not reported yet`);
  }
  if ((report.state === 'blocked' || report.state === 'contract_change') && blockers.length === 0) errors.push(`state ${report.state} needs at least one blocker`);
  for (const item of report.accept) if (item.state === 'met' && (item.evidence ?? []).length === 0) errors.push(`accept ${item.id} is met without evidence`);

  const refs = [...report.accept.flatMap((item) => item.evidence ?? []), ...(report.ssot ?? []).map((item) => item.doc), ...(report.deviations ?? []).map((item) => item.ref)];
  for (const ref of refs) {
    if (!ref || ref.startsWith('cmd:')) continue;
    const problem = ctx.refProblem(ref);
    if (problem && !report.files.removed.some((path) => ref.startsWith(path))) (isSettled(report) ? warnings : errors).push(problem);
  }
  if (ctx.phases) for (const item of report.successor ?? []) if (!ctx.phases.includes(item.to)) errors.push(`successor ${item.to} is not a phase of this epic`);

  if (report.review) {
    if (report.review.verdict === 'ACCEPT' && report.state !== 'done') errors.push(`review ACCEPT on a ${report.state} report`);
    if (report.review.rev && report.rev.result && report.review.rev !== report.rev.result) warnings.push(`review rev ${report.review.rev} differs from result rev ${report.rev.result}`);
  }
  if (ctx.diff && report.rev.base && report.rev.result) {
    const actual = ctx.diff(report.rev.base, report.rev.result);
    if (actual) {
      const listed = new Set(touched);
      for (const path of actual) if (!listed.has(path)) errors.push(`${path} changed between ${report.rev.base}..${report.rev.result} but is not reported`);
      for (const path of listed) if (!actual.includes(path)) errors.push(`${path} is reported but did not change in ${report.rev.base}..${report.rev.result}`);
    }
  }
  return { errors, warnings };
}

export function checkFindings(findings, ctx) {
  const out = [];
  for (const id of dupes(findings.findings.map((item) => item.id))) out.push(`duplicate finding id ${id}`);
  for (const item of findings.findings) {
    for (const ref of [item.rule, ...item.at]) {
      const problem = ctx.refProblem(ref);
      if (problem) out.push(`${item.id}: ${problem}`);
    }
  }
  if (findings.audit.kind === 'plan-review' && findings.audit.verdict === 'executable' && findings.findings.some((item) => item.severity === 'critical' && item.state === 'open')) {
    out.push('verdict executable with an open critical finding');
  }
  return out;
}

function schemaErrors(kind, value) {
  if (value?.schema !== SCHEMA_IDS[kind]) return [`schema must be "${SCHEMA_IDS[kind]}"`];
  return validate(loadSchema(kind), value);
}

function load(path, kind, sink, root) {
  let value;
  try { value = readJson(path); } catch (error) { sink.error(rel(root, path), `invalid JSON: ${error.message}`); return null; }
  const errors = schemaErrors(kind, value);
  for (const error of errors) sink.error(rel(root, path), error);
  return errors.length === 0 ? value : null;
}

function makeDiff(root, config) {
  const template = config.vcs?.changedFiles;
  if (!template) return null;
  return (base, result) => {
    try {
      const output = execSync(template.replaceAll('{base}', base).replaceAll('{result}', result), { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
      return output.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    } catch {
      return null;
    }
  };
}

export function checkContainer(container, root, options = {}) {
  const sink = options.sink;
  const refProblem = createRefResolver(root);
  const phases = container.kind === 'epic' ? container.units.map((unit) => unit.phase) : null;
  const reports = new Map();
  for (const unit of container.units) {
    const plan = load(unit.plan, 'plan', sink, root);
    if (!plan) continue;
    const planPath = rel(root, unit.plan);
    const expected = expectedUnit(container, unit);
    if (plan.unit !== expected) sink.error(planPath, `unit is "${plan.unit}", expected "${expected}"`);
    const report = unit.report ? load(unit.report, 'report', sink, root) : null;
    const staleRef = isSettled(report) ? (problem) => sink.warn(planPath, problem) : null;
    for (const problem of checkPlan(plan, { refProblem, phases, staleRef })) sink.error(planPath, problem);
    if (!report) continue;
    const reportPath = rel(root, unit.report);
    if (report.unit !== plan.unit) sink.error(reportPath, `unit is "${report.unit}", plan says "${plan.unit}"`);
    const result = checkReport(report, plan, { refProblem, phases, diff: options.diff });
    for (const error of result.errors) sink.error(reportPath, error);
    for (const warning of result.warnings) sink.warn(reportPath, warning);
    reports.set(unit.phase, { plan, report });
  }
  for (const [phase, entry] of reports) {
    if (entry.report.state !== 'done') continue;
    for (const dep of entry.plan.after ?? []) {
      const before = reports.get(dep);
      if (!before || before.report.state !== 'done') sink.warn(rel(root, container.dir), `${phase} is done but its predecessor ${dep} is not`);
    }
  }
  for (const stray of container.strayReports) sink.error(rel(root, stray), 'report has no matching phases/*.plan.json');
  for (const path of container.findings) {
    const findings = load(path, 'findings', sink, root);
    if (findings) for (const problem of checkFindings(findings, { refProblem })) sink.error(rel(root, path), problem);
  }
}

function parseArgs(argv) {
  const options = { targets: [], diff: false, json: false, root: null };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--diff') options.diff = true;
    else if (arg === '--json') options.json = true;
    else if (arg === '--root') { options.root = argv[i + 1]; i += 1; }
    else if (arg === '--help' || arg === '-h') options.help = true;
    else options.targets.push(arg);
  }
  return options;
}

function containerFor(target) {
  const path = resolve(target);
  if (isDirectory(path)) return describeContainer(path);
  const dir = dirname(path);
  if (basename(dir) === 'phases' || basename(dir) === 'reports') return describeContainer(dirname(dir));
  return describeContainer(dir);
}

export function main(argv = process.argv.slice(2)) {
  const options = parseArgs(argv);
  if (options.help) {
    console.log('usage: check-reports [epic-or-brief-dir | plan/report file ...] [--diff] [--json] [--root <dir>]');
    return 0;
  }
  const root = options.root ? resolve(options.root) : findProjectRoot();
  if (!root) { console.error('agent-workflow.config.json not found in this directory or any parent'); return 2; }
  const { config, errors: configErrors } = loadConfig(root);
  const errors = [];
  const warnings = [];
  const sink = { error: (at, message) => errors.push({ at, message }), warn: (at, message) => warnings.push({ at, message }) };
  for (const message of configErrors) sink.error('config', message);
  const containers = options.targets.length > 0 ? options.targets.map(containerFor) : activeContainers(root, config);
  for (const [index, container] of containers.entries()) {
    if (!container) { sink.error(options.targets[index] ?? '?', 'no phases/*.plan.json or plan.json found'); continue; }
    checkContainer(container, root, { sink, diff: options.diff ? makeDiff(root, config) : null });
  }
  if (options.json) {
    console.log(JSON.stringify({ schema: 'agent-workflow.check/v1', containers: containers.filter(Boolean).map((item) => rel(root, item.dir)), errors, warnings }, null, 2));
  } else {
    for (const item of errors) console.error(`error  ${item.at}: ${item.message}`);
    for (const item of warnings) console.error(`warn   ${item.at}: ${item.message}`);
    console.log(`agent-workflow: ${containers.filter(Boolean).length} JSON unit container(s), ${errors.length} error(s), ${warnings.length} warning(s)`);
  }
  return errors.length > 0 ? 1 : 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main();
