import * as http from 'http';
import * as fs from 'fs';
import * as path from 'path';
import { SkillManifest } from './types';

const HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>skill-merge</title>
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:system-ui,sans-serif;background:#0d1117;color:#c9d1d9;min-height:100vh}
header{background:#161b22;border-bottom:1px solid #30363d;padding:1rem 2rem}
h1{color:#58a6ff;font-size:1.4rem}
main{padding:2rem;max-width:1200px;margin:0 auto}
.skill-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:1rem;margin-top:1.5rem}
.skill-card{background:#161b22;border:1px solid #30363d;border-radius:6px;padding:1rem}
.skill-name{color:#58a6ff;font-weight:600;font-size:1.1rem;margin-bottom:.3rem}
.skill-version{color:#8b949e;font-size:.8rem}
.skill-desc{color:#c9d1d9;margin:.5rem 0;font-size:.9rem;line-height:1.4}
.tags{display:flex;flex-wrap:wrap;gap:.4rem;margin-top:.6rem}
.tag{background:#21262d;color:#8b949e;font-size:.75rem;padding:.2rem .6rem;border-radius:12px}
.conflicts{color:#f85149;margin-top:.5rem;font-size:.85rem}
.phase{border-top:1px solid #30363d;padding-top:1rem;margin-top:1rem}
.footer{text-align:center;color:#8b949e;font-size:.8rem;margin-top:3rem;padding:1rem}
</style>
</head>
<body>
<header><h1>skill-merge — Visual Skill Graph</h1></header>
<main>
<div class="skill-grid" id="skills"></div>
</main>
<div class="footer">skill-merge v1.0.0 — skill manifest visualization</div>
<script>
const SKILLS = __SKILLS_DATA__;
const grid = document.getElementById('skills');
for (const s of SKILLS) {
  const card = document.createElement('div');
  card.className = 'skill-card';
  const tags = s.tags.map(t => \`<span class="tag">\${t}</span>\`).join('');
  const conflicts = s.conflicts && s.conflicts.length
    ? \`<div class="conflicts">⚠ conflicts: \${s.conflicts.join(', ')}</div>\` : '';
  const deps = s.dependencies && s.dependencies.length
    ? \`<div class="phase"><strong>Depends on:</strong> \${s.dependencies.map(d=>d.id).join(', ')}</div>\` : '';
  card.innerHTML = \`
    <div class="skill-name">\${s.name}</div>
    <div class="skill-version">v\${s.version}</div>
    <div class="skill-desc">\${s.description}</div>
    <div class="tags">\${tags}</div>
    \${deps}
    \${conflicts}
  \`;
  grid.appendChild(card);
}
if (SKILLS.length === 0) {
  grid.innerHTML = '<p style="color:#8b949e;grid-column:1/-1;text-align:center;padding:3rem">No skills loaded. Run <code>skill-merge serve &lt;file.yaml&gt;</code></p>';
}
</script>
</body>
</html>`;

export function startServer(manifest: SkillManifest, port = 3333): void {
  const data = JSON.stringify(manifest.skills);
  const html = HTML.replace('__SKILLS_DATA__', data);

  const server = http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(html);
  });

  server.listen(port, () => {
    console.log(`skill-merge UI running at http://localhost:${port}`);
    console.log(`Serving ${manifest.skills.length} skills`);
  });
}