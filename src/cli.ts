#!/usr/bin/env node
import { Command } from 'commander';
import * as fs from 'fs';
import { parseManifest, parseManifestString, validateManifest, stringifyManifest } from './parser';
import { mergeManifests } from './merger';
import { diffManifests, printDiff, printSideBySide } from './diff';
import { exportToBackend, exportAllFormats } from './exporter';
import { startServer } from './serve';
import { SkillManifest } from './types';
import chalk from 'chalk';

const program = new Command();

program
  .name('skill-merge')
  .description('Merge AI agent skill sets — conflict detection, diff view, multi-backend export')
  .version('1.0.0');

program
  .command('init')
  .description('Create an empty skills.yaml in the current directory')
  .action(() => {
    const template: SkillManifest = {
      format: 'skill-manifest/v1',
      skills: []
    };
    fs.writeFileSync('skills.yaml', stringifyManifest(template));
    console.log(chalk.green('✓ Created skills.yaml'));
  });

program
  .command('merge <files...>')
  .description('Merge multiple skill files into a unified manifest')
  .option('-o, --output <file>', 'Output file (default: stdout)')
  .option('--format <yaml|json>', 'Output format', 'yaml')
  .action((files: string[], opts) => {
    try {
      const result = mergeManifests(files);

      console.log(chalk.bold(`\n── Merge Result ──`));
      console.log(chalk.green(`✓ Merged: ${result.merged.length} skills`));
      if (result.skipped.length > 0) {
        console.log(chalk.yellow(`◐ Skipped: ${result.skipped.length}`));
      }

      if (result.conflicts.length > 0) {
        const errors = result.conflicts.filter(c => c.severity === 'error');
        const warnings = result.conflicts.filter(c => c.severity === 'warn');
        if (errors.length > 0) {
          console.log(chalk.red(`\n✗ Conflicts (${errors.length}):`));
          for (const c of errors) {
            console.log(chalk.red(`  [${c.type}] ${c.skillId}: ${c.message}`));
          }
        }
        if (warnings.length > 0) {
          console.log(chalk.yellow(`\n⚠ Warnings (${warnings.length}):`));
          for (const c of warnings) {
            console.log(chalk.yellow(`  [${c.type}] ${c.skillId}: ${c.message}`));
          }
        }
      }

      const output = stringifyManifest(result.manifest, opts.format as 'yaml' | 'json');
      if (opts.output) {
        fs.writeFileSync(opts.output, output);
        console.log(chalk.green(`\n✓ Written to ${opts.output}`));
      } else {
        console.log('\n' + output);
      }
    } catch (err: any) {
      console.error(chalk.red(`Error: ${err.message}`));
      process.exit(1);
    }
  });

program
  .command('diff <file1> <file2>')
  .description('Show differences between two skill manifests')
  .option('-s, --side-by-side', 'Show side-by-side diff')
  .action((file1: string, file2: string, opts) => {
    try {
      const a = parseManifest(file1);
      const b = parseManifest(file2);
      const result = diffManifests(a, b);

      if (opts.sideBySide) {
        printSideBySide(result);
      } else {
        printDiff(result);
      }
    } catch (err: any) {
      console.error(chalk.red(`Error: ${err.message}`));
      process.exit(1);
    }
  });

program
  .command('check <file>')
  .description('Validate a skill manifest')
  .action((file: string) => {
    try {
      const manifest = parseManifest(file);
      const result = validateManifest(manifest);

      if (result.valid) {
        console.log(chalk.green(`✓ ${file} is valid`));
        console.log(chalk.gray(`  ${manifest.skills.length} skills`));
      } else {
        console.log(chalk.red(`✗ ${file} has errors:`));
        for (const err of result.errors) {
          console.log(chalk.red(`  - ${err}`));
        }
        process.exit(1);
      }
    } catch (err: any) {
      console.error(chalk.red(`Error: ${err.message}`));
      process.exit(1);
    }
  });

program
  .command('export <file>')
  .description('Export manifest to a specific backend format')
  .requiredOption('-b, --backend <name>', 'Backend: cursor, codex, claude-code, yaml, json')
  .option('-o, --output <file>', 'Output file')
  .action((file: string, opts) => {
    try {
      const manifest = parseManifest(file);
      const output = exportToBackend(manifest, opts.backend);

      if (opts.output) {
        fs.writeFileSync(opts.output, output);
        console.log(chalk.green(`✓ Exported to ${opts.output}`));
      } else {
        console.log(output);
      }
    } catch (err: any) {
      console.error(chalk.red(`Error: ${err.message}`));
      process.exit(1);
    }
  });

program
  .command('serve <file>')
  .description('Start local web UI to visualize skill manifest')
  .option('-p, --port <n>', 'Port number', '3333')
  .action((file: string, opts) => {
    try {
      const manifest = parseManifest(file);
      startServer(manifest, parseInt(opts.port));
    } catch (err: any) {
      console.error(chalk.red(`Error: ${err.message}`));
      process.exit(1);
    }
  });

program
  .command('list <file>')
  .description('List skills in a manifest')
  .option('--format <table|json|yaml>', 'Output format', 'table')
  .action((file: string, opts) => {
    try {
      const manifest = parseManifest(file);

      if (opts.format === 'json') {
        console.log(JSON.stringify(manifest.skills, null, 2));
      } else if (opts.format === 'yaml') {
        console.log(stringifyManifest(manifest));
      } else {
        console.log(chalk.bold(`\nSkills in ${file} (${manifest.skills.length}):\n`));
        for (const s of manifest.skills) {
          const tags = s.tags.join(', ');
          console.log(`  ${chalk.cyan(s.name)} ${chalk.gray(`v${s.version}`)} ${chalk.dim(tags)}`);
        }
      }
    } catch (err: any) {
      console.error(chalk.red(`Error: ${err.message}`));
      process.exit(1);
    }
  });

program.parse();