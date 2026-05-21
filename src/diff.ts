import { diffLines, Change } from 'diff';
import { SkillManifest } from './types';
import { stringifyManifest } from './parser';
import chalk from 'chalk';

export interface DiffResult {
  added: SkillLine[];
  removed: SkillLine[];
  changed: ChangedLine[];
}

export interface SkillLine {
  skillId: string;
  raw: string;
}

export interface ChangedLine {
  skillId: string;
  oldRaw: string;
  newRaw: string;
}

export function diffManifests(manifestA: SkillManifest, manifestB: SkillManifest): DiffResult {
  const rawA = stringifyManifest(manifestA);
  const rawB = stringifyManifest(manifestB);

  const changes = diffLines(rawA, rawB);

  const result: DiffResult = { added: [], removed: [], changed: [] };

  for (const change of changes) {
    if (change.added) {
      const lines = change.value.split('\n').filter(l => l.trim());
      for (const line of lines) {
        result.added.push({ skillId: extractSkillId(line) || 'unknown', raw: line });
      }
    } else if (change.removed) {
      const lines = change.value.split('\n').filter(l => l.trim());
      for (const line of lines) {
        result.removed.push({ skillId: extractSkillId(line) || 'unknown', raw: line });
      }
    }
  }

  return result;
}

export function printDiff(result: DiffResult): void {
  if (result.added.length === 0 && result.removed.length === 0 && result.changed.length === 0) {
    console.log(chalk.green('✓ No differences'));
    return;
  }

  if (result.removed.length > 0) {
    console.log(chalk.red(`\n── Removed (${result.removed.length})`));
    for (const r of result.removed) {
      console.log(chalk.red(`- ${r.raw}`));
    }
  }

  if (result.added.length > 0) {
    console.log(chalk.green(`\n── Added (${result.added.length})`));
    for (const a of result.added) {
      console.log(chalk.green(`+ ${a.raw}`));
    }
  }

  if (result.changed.length > 0) {
    console.log(chalk.yellow(`\n── Changed (${result.changed.length})`));
    for (const c of result.changed) {
      console.log(chalk.yellow(`~ ${c.skillId}`));
      console.log(chalk.red(`  - ${c.oldRaw}`));
      console.log(chalk.green(`  + ${c.newRaw}`));
    }
  }
}

function extractSkillId(line: string): string | null {
  // Try to extract skill id from YAML lines like "  - id: my-skill"
  const match = line.match(/^\s*-\s*id:\s*"?([^"\n]+)"?/);
  if (match) return match[1];
  const match2 = line.match(/^\s*id:\s*"?([^"\n]+)"?/);
  if (match2) return match2[1];
  return null;
}

export function printSideBySide(result: DiffResult): void {
  const maxWidth = process.stdout.columns || 80;
  const halfWidth = Math.floor((maxWidth - 4) / 2);

  console.log('\n' + chalk.bold(' Skill Merge Diff ').padEnd(maxWidth, '─'));
  console.log(chalk.red('◄ REMOVED').padEnd(halfWidth) + '│' + chalk.green('ADDED ►').padEnd(halfWidth));
  console.log(''.padEnd(maxWidth, '─'));

  const maxLines = Math.max(result.removed.length, result.added.length);
  for (let i = 0; i < maxLines; i++) {
    const left = result.removed[i]?.raw || '';
    const right = result.added[i]?.raw || '';
    const leftTrunc = left.substring(0, halfWidth - 2);
    const rightTrunc = right.substring(0, halfWidth - 2);
    console.log(
      chalk.red(leftTrunc.padEnd(halfWidth)) + '│' + chalk.green(rightTrunc.padEnd(halfWidth))
    );
  }
  console.log(''.padEnd(maxWidth, '─') + '\n');
}