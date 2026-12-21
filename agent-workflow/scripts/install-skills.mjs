#!/usr/bin/env node
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PACK_ROOT, findProjectRoot, installedProblems, listFiles, loadConfig, rel } from './lib/core.mjs';

export function skillDrift(source, target) {
  const want = listFiles(source);
  const have = listFiles(target);
  const drift = [];
  for (const file of want) {
    if (!have.includes(file)) drift.push(`missing ${file}`);
    else if (readFileSync(join(source, file), 'utf8') !== readFileSync(join(target, file), 'utf8')) drift.push(`differs ${file}`);
  }
  for (const file of have) if (!want.includes(file)) drift.push(`extra ${file}`);
  return drift;
}

export function main(argv = process.argv.slice(2)) {
  const check = argv.includes('--check');
  const retire = argv.includes('--retire');
  const root = findProjectRoot();
  if (!root) { console.error('agent-workflow.config.json not found in this directory or any parent'); return 2; }
  const { config, errors } = loadConfig(root);
  for (const error of errors) console.error(error);
  if (errors.length > 0) return 1;
  const targets = config.install?.targets ?? ['.claude/skills'];
  const skillsDir = join(PACK_ROOT, 'skills');
  const skills = readdirSync(skillsDir, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort();
  let problems = 0;
  for (const targetRoot of targets) {
    for (const name of skills) {
      const source = join(skillsDir, name);
      const target = join(root, targetRoot, name);
      const drift = skillDrift(source, target);
      if (drift.length === 0) continue;
      if (check) {
        problems += 1;
        console.error(`${rel(root, target)}: ${drift.join(', ')}`);
      } else {
        rmSync(target, { recursive: true, force: true });
        mkdirSync(target, { recursive: true });
        cpSync(source, target, { recursive: true });
        console.log(`installed ${rel(root, target)}`);
      }
    }
    if (check) for (const problem of installedProblems(join(root, targetRoot))) { problems += 1; console.error(`${targetRoot}/${problem}`); }
    for (const name of config.install?.retire ?? []) {
      const target = join(root, targetRoot, name);
      if (!existsSync(target)) continue;
      if (retire && !check) { rmSync(target, { recursive: true, force: true }); console.log(`retired ${rel(root, target)}`); }
      else { problems += 1; console.error(`${rel(root, target)}: retired by agent-workflow; run install-skills --retire`); }
    }
  }
  if (check) console.log(problems === 0 ? `installed skills are intact in ${targets.join(', ')}` : `${problems} skill install problem(s)`);
  return check && problems > 0 ? 1 : 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main();
