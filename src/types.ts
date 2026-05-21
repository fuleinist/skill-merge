export interface SkillDependency {
  id: string;
  version?: string;
}

export interface Skill {
  id: string;
  name: string;
  version: string;
  description: string;
  tags: string[];
  backends: string[];
  dependencies: SkillDependency[];
  conflicts: string[];
  commands: {
    install?: string;
    uninstall?: string;
  };
  metadata?: Record<string, unknown>;
}

export interface SkillManifest {
  format: string;
  skills: Skill[];
}

export interface Conflict {
  type: 'version_mismatch' | 'semantic_drift' | 'blocked' | 'circular_dep';
  skillId: string;
  message: string;
  severity: 'error' | 'warn';
  details?: unknown;
}

export interface MergeResult {
  manifest: SkillManifest;
  conflicts: Conflict[];
  merged: string[];
  skipped: string[];
}