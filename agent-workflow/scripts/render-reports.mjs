#!/usr/bin/env node
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describeContainer, findProjectRoot, loadConfig, readJson, rel } from './lib/core.mjs';

const START = '<!-- agent-workflow:progress:start -->';
const END = '<!-- agent-workflow:progress:end -->';

const LABELS = {
  en: {
    head: ['Phase', 'Goal', 'After', 'State', 'Accept', 'Checks', 'Review'],
    states: { done: 'done', partial: 'partial', blocked: 'blocked', contract_change: 'contract change', none: 'not started' },
    generated: 'Generated from phases/*.plan.json and reports/*.json. Do not edit by hand.',
    open: 'Open',
    unmet: 'Not met',
    ssot: 'SSOT still needed',
    backlog: 'Backlog',
    deviations: 'Deviations',
  },
  ko: {
    head: ['Phase', '목표', '선행', '상태', '수용 조건', '검사', '리뷰'],
    states: { done: '완료', partial: '부분 완료', blocked: '막힘', contract_change: '계약 변경 필요', none: '시작 전' },
    generated: 'phases/*.plan.json과 reports/*.json에서 생성한다. 직접 고치지 않는다.',
    open: '확인 필요',
    unmet: '미충족',
    ssot: 'SSOT 갱신 필요',
    backlog: 'Backlog',
    deviations: '계획과 다른 점',
  },
};

function labels(config) {
  return LABELS[config.language] ?? LABELS.en;
}

function cell(value) {
  return String(value).replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
}

function acceptSummary(plan, report) {
  const total = plan.tasks.reduce((sum, task) => sum + task.accept.length, 0);
  if (!report) return `0/${total}`;
  return `${report.accept.filter((item) => item.state === 'met').length}/${total}`;
}

function checksSummary(report) {
  if (!report || report.checks.length === 0) return '-';
  const passed = report.checks.filter((check) => check.exit === 0).length;
  return `${passed}/${report.checks.length}`;
}

export function progressTable(container, config) {
  const text = labels(config);
  const rows = container.units.map((unit) => {
    const plan = readJson(unit.plan);
    const report = unit.report ? readJson(unit.report) : null;
    const state = text.states[report?.state ?? 'none'];
    const review = report?.review ? `${report.review.verdict} (${report.review.by})` : '-';
    return [unit.phase ?? plan.unit, plan.title ?? plan.goal, (plan.after ?? []).join(', ') || '-', state, acceptSummary(plan, report), checksSummary(report), review];
  });
  const lines = [
    `| ${text.head.join(' | ')} |`,
    `|${text.head.map(() => '---').join('|')}|`,
    ...rows.map((row) => `| ${row.map(cell).join(' | ')} |`),
  ];
  return [START, `_${text.generated}_`, '', ...lines, END].join('\n');
}

export function replaceBlock(markdown, block) {
  const start = markdown.indexOf(START);
  const end = markdown.indexOf(END);
  if (start === -1 || end === -1 || end < start) return null;
  return markdown.slice(0, start) + block + markdown.slice(end + END.length);
}

export function reportSummary(report, plan, config) {
  const text = labels(config);
  const lines = [`${report.unit}: ${text.states[report.state]} · ${acceptSummary(plan, report)} · checks ${checksSummary(report)}`];
  const unmet = report.accept.filter((item) => item.state !== 'met');
  if (unmet.length > 0) lines.push(`${text.unmet}: ${unmet.map((item) => `${item.id}(${item.state})`).join(', ')}`);
  for (const blocker of report.blockers ?? []) lines.push(`${text.open}: [${blocker.kind}] ${blocker.ask}`);
  const needed = (report.ssot ?? []).filter((item) => item.delta === 'needed');
  if (needed.length > 0) lines.push(`${text.ssot}: ${needed.map((item) => item.doc).join(', ')}`);
  if ((report.deviations ?? []).length > 0) lines.push(`${text.deviations}: ${report.deviations.map((item) => item.actual).join(' / ')}`);
  if ((report.backlog ?? []).length > 0) lines.push(`${text.backlog}: ${report.backlog.map((item) => item.item).join(' / ')}`);
  return lines.slice(0, 5).join('\n');
}

export function main(argv = process.argv.slice(2)) {
  const write = argv.includes('--write');
  const check = argv.includes('--check');
  const summary = argv.includes('--summary');
  const targets = argv.filter((arg) => !arg.startsWith('--'));
  const root = findProjectRoot();
  if (!root || targets.length !== 1) {
    console.error('usage: render-reports <epic-or-brief-dir> [--write|--check] | render-reports --summary <report.json>');
    return 2;
  }
  const { config } = loadConfig(root);
  const target = resolve(targets[0]);
  if (summary) {
    const report = readJson(target);
    const container = describeContainer(resolve(target, '..', report.unit.includes('/') ? '..' : '.'));
    const unit = container?.units.find((item) => item.report === target);
    if (!unit) { console.error(`no plan found for ${rel(root, target)}`); return 1; }
    console.log(reportSummary(report, readJson(unit.plan), config));
    return 0;
  }
  const container = describeContainer(target);
  if (!container) { console.error(`${rel(root, target)} has no JSON plans`); return 1; }
  const block = progressTable(container, config);
  if (!write && !check) { console.log(block); return 0; }
  const readme = join(target, 'Readme.md');
  if (!existsSync(readme)) { console.error(`${rel(root, readme)} not found`); return 1; }
  const current = readFileSync(readme, 'utf8');
  const next = replaceBlock(current, block);
  if (next === null) { console.error(`${rel(root, readme)} has no ${START} … ${END} block`); return 1; }
  if (check) {
    if (next !== current) { console.error(`${rel(root, readme)} progress block is stale; run render-reports --write`); return 1; }
    console.log(`${rel(root, readme)} progress block is current`);
    return 0;
  }
  if (next !== current) writeFileSync(readme, next);
  console.log(`${rel(root, readme)} progress block ${next === current ? 'unchanged' : 'updated'}`);
  return 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main();
