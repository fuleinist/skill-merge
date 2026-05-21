# skill-merge — SPEC.md

## 1. Concept & Vision

A CLI tool that merges skill sets from multiple AI agent backends (Claude Code, Codex, Cursor, OpenClaw). Detects naming conflicts, visualizes diffs, and produces a unified `skills.yaml` manifest compatible with all platforms. Like `npm install` for agent skills — resolve, deduplicate, and combine.

**Personality:** terse, developer-focused, fast. No废话.

## 2. Design

### Unified Skill Manifest Format

```yaml
# skills.yaml — unified skill definition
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

### CLI Commands

| Command | Description |
|---------|-------------|
| `init` | Create empty skills.yaml in current dir |
| `merge <files...>` | Merge multiple skill files, output unified |
| `diff <file1> <file2>` | Show conflicts between two skill sets |
| `check <file>` | Validate skill manifest |
| `export <file> --backend <name>` | Export unified manifest to specific backend format |
| `serve <file>` | Start local web UI for visualization |

### Conflict Detection Rules
- Same `id` + different `version` → CONFLICT (version mismatch)
- Same `id` + different `description` → WARN (semantic drift)
- Same `id` + one lists other in `conflicts` → BLOCKED
- Circular dependency → BLOCKED

### Output Formats
- `yaml` — unified YAML manifest
- `json` — JSON equivalent
- `cursor` — Cursor skills format
- `codex` — Codex skills format
- `claude-code` — Claude Code skill format

## 3. Technical Approach

- **Runtime:** Node.js 18+, TypeScript
- **CLI framework:** Commander.js
- **Diff view:** `diff` npm package with custom renderer
- **YAML parsing:** `js-yaml`
- **Web UI:** single HTML file with vanilla JS, served via CLI

## 4. Acceptance Criteria

1. `skill-merge init` creates a valid `skills.yaml`
2. `skill-merge merge a.yaml b.yaml` outputs merged result with conflict markers
3. `skill-merge diff` shows side-by-side diff with color
4. `skill-merge check` validates and reports errors
5. `skill-merge export --backend cursor` produces valid Cursor format
6. `skill-merge serve` launches a web UI showing skill graph
7. All core tests pass (`npm test`)
8. Build succeeds (`npm run build`)