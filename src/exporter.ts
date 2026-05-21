import { SkillManifest, Skill } from './types';
import { stringifyManifest } from './parser';

export function exportToBackend(manifest: SkillManifest, backend: string): string {
  switch (backend) {
    case 'cursor':
      return exportToCursor(manifest);
    case 'codex':
      return exportToCodex(manifest);
    case 'claude-code':
      return exportToClaudeCode(manifest);
    case 'yaml':
    case 'json':
      return stringifyManifest(manifest, backend as 'yaml' | 'json');
    default:
      throw new Error(`Unknown backend: ${backend}. Supported: cursor, codex, claude-code, yaml, json`);
  }
}

function exportToCursor(manifest: SkillManifest): string {
  const cursor = manifest.skills.map(s => ({
    name: s.name,
    description: s.description,
    install: s.commands?.install || '',
    tags: s.tags
  }));
  return JSON.stringify(cursor, null, 2);
}

function exportToCodex(manifest: SkillManifest): string {
  // Codex uses a simple prompt-based format
  let output = '# Agent Skills\n\n';
  for (const skill of manifest.skills) {
    output += `## ${skill.name} (${skill.version})\n`;
    output += `${skill.description}\n\n`;
    if (skill.commands?.install) {
      output += `Install: \`${skill.commands.install}\`\n\n`;
    }
    if (skill.dependencies.length > 0) {
      output += `Dependencies: ${skill.dependencies.map(d => d.id).join(', ')}\n\n`;
    }
  }
  return output;
}

function exportToClaudeCode(manifest: SkillManifest): string {
  // Claude Code uses a specific skills format
  const cc = {
    format: 'claude-code-skills/v1',
    skills: manifest.skills.map(s => ({
      id: s.id,
      name: s.name,
      version: s.version,
      description: s.description,
      commands: s.commands
    }))
  };
  return stringifyManifest(cc as any, 'yaml');
}

export function exportAllFormats(manifest: SkillManifest): Record<string, string> {
  return {
    yaml: exportToBackend(manifest, 'yaml'),
    json: exportToBackend(manifest, 'json'),
    cursor: exportToBackend(manifest, 'cursor'),
    codex: exportToBackend(manifest, 'codex'),
    'claude-code': exportToBackend(manifest, 'claude-code')
  };
}