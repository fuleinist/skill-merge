import { SkillManifest, Conflict, MergeResult, Skill } from './types';
import { parseManifest } from './parser';

export function mergeManifests(filePaths: string[]): MergeResult {
  const allSkills: Skill[] = [];
  const conflicts: Conflict[] = [];
  const merged: string[] = [];
  const skipped: string[] = [];
  const seen = new Map<string, { skill: Skill; source: string }>();

  for (const filePath of filePaths) {
    const manifest = parseManifest(filePath);

    for (const skill of manifest.skills) {
      const key = skill.id;

      if (seen.has(key)) {
        const existing = seen.get(key)!;

        if (existing.skill.version !== skill.version) {
          conflicts.push({
            type: 'version_mismatch',
            skillId: key,
            message: `Version conflict: ${existing.source} has ${existing.skill.version}, ${filePath} has ${skill.version}`,
            severity: 'error',
            details: { existing: existing.skill.version, incoming: skill.version }
          });
          // Keep newer version (higher semver)
          if (compareVersions(skill.version, existing.skill.version) > 0) {
            seen.set(key, { skill, source: filePath });
            merged.push(`${key} (upgraded to ${skill.version})`);
          } else {
            skipped.push(`${key} (kept ${existing.skill.version})`);
          }
        } else if (existing.skill.description !== skill.description) {
          conflicts.push({
            type: 'semantic_drift',
            skillId: key,
            message: `Same version but different descriptions for ${key}`,
            severity: 'warn',
            details: { existing: existing.skill.description, incoming: skill.description }
          });
        }

      } else {
        seen.set(key, { skill, source: filePath });
        allSkills.push(skill);
        merged.push(`${key}@${skill.version}`);
      }
    }
  }

  // Post-processing: check cross-skill conflicts and self-conflicts
  for (let i = 0; i < allSkills.length; i++) {
    const a = allSkills[i];
    for (let j = i + 1; j < allSkills.length; j++) {
      const b = allSkills[j];

      // a declares conflict with b
      if (a.conflicts && a.conflicts.includes(b.id)) {
        conflicts.push({
          type: 'blocked',
          skillId: a.id,
          message: `${a.id} conflicts with ${b.id}`,
          severity: 'error'
        });
      }
      // b declares conflict with a
      if (b.conflicts && b.conflicts.includes(a.id)) {
        conflicts.push({
          type: 'blocked',
          skillId: b.id,
          message: `${b.id} conflicts with ${a.id}`,
          severity: 'error'
        });
      }
    }
    // Self-conflict: skill declares conflict with itself
    if (a.conflicts && a.conflicts.includes(a.id)) {
      conflicts.push({
        type: 'blocked',
        skillId: a.id,
        message: `${a.id} declares conflict with itself`,
        severity: 'error'
      });
    }
  }

  // Check for circular dependencies
  const circular = detectCircularDeps(allSkills);
  for (const cycle of circular) {
    conflicts.push({
      type: 'circular_dep',
      skillId: cycle.join(' → '),
      message: `Circular dependency: ${cycle.join(' → ')}`,
      severity: 'error'
    });
  }

  const resultManifest: SkillManifest = {
    format: 'skill-manifest/v1',
    skills: allSkills
  };

  return { manifest: resultManifest, conflicts, merged, skipped };
}

function compareVersions(a: string, b: string): number {
  const pa = a.split('.').map(Number);
  const pb = b.split('.').map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const na = pa[i] || 0;
    const nb = pb[i] || 0;
    if (na > nb) return 1;
    if (na < nb) return -1;
  }
  return 0;
}

function detectCircularDeps(skills: Skill[]): string[][] {
  const cycles: string[][] = [];
  const skillMap = new Map(skills.map(s => [s.id, s]));

  function dfs(id: string, path: string[]): boolean {
    const skill = skillMap.get(id);
    if (!skill) return false;

    if (path.includes(id)) {
      const cycleStart = path.indexOf(id);
      cycles.push([...path.slice(cycleStart), id]);
      return true;
    }

    path.push(id);
    for (const dep of skill.dependencies || []) {
      dfs(dep.id, [...path]);
    }
    return false;
  }

  for (const skill of skills) {
    dfs(skill.id, []);
  }

  return cycles;
}