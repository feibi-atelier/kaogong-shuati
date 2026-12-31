// Docker 构建时：把 ref-skills/ 中两个默认技能副本打包为 public/app-assets/skill-<name>.json
// 格式与上游 build-skill-bundle.mjs 一致（SKILL.md + references/*.md，排除 examples 与子目录）
// 技能本体版权归原作者（MIT），见 ref-skills/ 各副本与 README 第三方致谢
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'public/app-assets');
const SKILLS = [
  { name: 'gongkao-huasheng13', dir: 'ref-skills/huasheng13-skill-master' },
  { name: 'shenlun-master', dir: 'ref-skills/Shenlun.skill-master' },
];

fs.mkdirSync(OUT_DIR, { recursive: true });
for (const { name, dir } of SKILLS) {
  const skillDir = path.join(ROOT, dir);
  const parts = [`===== Skill: ${name}（自动注入） =====`];
  parts.push('[SKILL.md]\n' + fs.readFileSync(path.join(skillDir, 'SKILL.md'), 'utf8'));
  const fileList = [{ path: 'SKILL.md', size: 0 }];
  const refsDir = path.join(skillDir, 'references');
  if (fs.existsSync(refsDir)) {
    const refs = fs.readdirSync(refsDir).filter((f) => f.endsWith('.md')).sort();
    for (const f of refs) {
      parts.push(`\n----- references/${f} -----\n` + fs.readFileSync(path.join(refsDir, f), 'utf8'));
      fileList.push({ path: `references/${f}`, size: 0 });
    }
  }
  const text = parts.join('\n') + '\n===== Skill 结束 =====';
  const outFile = path.join(OUT_DIR, `skill-${name}.json`);
  fs.writeFileSync(outFile, JSON.stringify({ name, files: fileList.length, text }));
  console.log(`✓ ${outFile} (${(fs.statSync(outFile).size / 1024).toFixed(1)} KB, ${fileList.length} files)`);
}
