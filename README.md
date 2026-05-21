# skill-merge

Merge tool for combining multiple AI agent skill sets — conflict detection, diff view, multi-backend export.

## Install

```bash
npm install -g skill-merge
```

## Commands

### `skill-merge init`
Create an empty `skills.yaml` in the current directory.

### `skill-merge merge <files...>`
Merge multiple skill manifest files into a unified output with conflict detection.

```bash
skill-merge merge skills-a.yaml skills-b.yaml -o merged.yaml
```

### `skill-merge diff <file1> <file2>`
Show differences between two skill manifests.

```bash
skill-merge diff skills-a.yaml skills-b.yaml
skill-merge diff skills-a.yaml skills-b.yaml --side-by-side
```

### `skill-merge check <file>`
Validate a skill manifest.

```bash
skill-merge check skills.yaml
```

### `skill-merge export <file> --backend <name>`
Export a manifest to a specific backend format.

```bash
skill-merge export skills.yaml --backend cursor -o cursor-skills.json
skill-merge export skills.yaml --backend codex -o codex-readme.md
skill-merge export skills.yaml --backend claude-code -o cc-skills.yaml
```

Supported backends: `cursor`, `codex`, `claude-code`, `yaml`, `json`

### `skill-merge serve <file>`
Start a local web UI to visualize skill dependencies and conflicts.

```bash
skill-merge serve skills.yaml
# Opens http://localhost:3333
```

### `skill-merge list <file>`
List skills in a manifest.

```bash
skill-merge list skills.yaml
skill-merge list skills.yaml --format json
```

## Unified Skill Manifest Format

```yaml
format: skill-manifest/v1
skills:
  - id: my-skill
    name: my-skill
    version: 1.0.0
    description: Does X
    tags: [utils, code]
    backends: [claude-code, codex, cursor]
    dependencies: []
    conflicts: []
    commands:
      install: npx @skills/mine install
```

## Conflict Types

| Type | Severity | Description |
|------|----------|-------------|
| `version_mismatch` | error | Same skill ID with different versions |
| `semantic_drift` | warn | Same ID/version but different descriptions |
| `blocked` | error | Skill declares conflict with another |
| `circular_dep` | error | Circular dependency chain detected |

## License

MIT