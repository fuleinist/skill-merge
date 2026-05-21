import * as yaml from 'js-yaml';
import * as fs from 'fs';
import { SkillManifest, Skill } from './types';

export function parseManifest(filePath: string): SkillManifest {
  const raw = fs.readFileSync(filePath, 'utf-8');
  const parsed = yaml.load(raw) as SkillManifest;

  if (!parsed.format || !parsed.skills) {
    throw new Error(`Invalid manifest: missing 'format' or 'skills' at ${filePath}`);
  }

  return parsed;
}

export function parseManifestString(content: string): SkillManifest {
  const parsed = yaml.load(content) as SkillManifest;
  if (!parsed.format || !parsed.skills) {
    throw new Error('Invalid manifest: missing format or skills');
  }
  return parsed;
}

export function validateManifest(manifest: SkillManifest): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!manifest.format) {
    errors.push('Missing manifest format version');
  }

  if (!Array.isArray(manifest.skills)) {
    errors.push('Skills must be an array');
    return { valid: false, errors };
  }

  for (const skill of manifest.skills) {
    if (!skill.id) errors.push(`Skill missing id`);
    if (!skill.name) errors.push(`Skill ${skill.id || '?'} missing name`);
    if (!skill.version) errors.push(`Skill ${skill.id || '?'} missing version`);
  }

  return { valid: errors.length === 0, errors };
}

export function stringifyManifest(manifest: SkillManifest, format: 'yaml' | 'json' = 'yaml'): string {
  if (format === 'json') {
    return JSON.stringify(manifest, null, 2);
  }
  return yaml.dump(manifest, { indent: 2, lineWidth: -1 });
}