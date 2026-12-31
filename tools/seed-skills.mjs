// 容器启动时：把内置技能包注入 ai-config.db 的 user_skills 表（仅缺失时写入，不覆盖用户版本）
// 这样默认 AI 角色引用的 gongkao-huasheng13 / shenlun-master 开箱即生效，无需手动导入
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DB_PATH = process.env.AI_CONFIG_DB || path.join(ROOT, 'lib/ai-config.db');
const BUNDLES = ['skill-gongkao-huasheng13.json', 'skill-shenlun-master.json'];

const db = new DatabaseSync(DB_PATH);
db.exec(`
  CREATE TABLE IF NOT EXISTS user_skills (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    description TEXT DEFAULT '',
    text TEXT NOT NULL,
    files TEXT DEFAULT '[]',
    created_at TEXT DEFAULT (datetime('now','localtime'))
  );
`);

for (const f of BUNDLES) {
  const bundlePath = path.join(ROOT, 'public/app-assets', f);
  if (!fs.existsSync(bundlePath)) {
    console.log(`[seed-skills] 跳过缺失的技能包 ${f}`);
    continue;
  }
  const b = JSON.parse(fs.readFileSync(bundlePath, 'utf8'));
  const exists = db.prepare('SELECT id FROM user_skills WHERE name = ?').get(b.name);
  if (exists) {
    console.log(`[seed-skills] 技能「${b.name}」已存在，保留现有版本`);
    continue;
  }
  const paths = [...String(b.text || '').matchAll(/----- ([^\n]+) -----/g)].map((m) => ({ path: m[1], size: 0 }));
  const files = [{ path: 'SKILL.md', size: 0 }, ...paths];
  db.prepare('INSERT INTO user_skills (name, description, text, files) VALUES (?, ?, ?, ?)')
    .run(b.name, '', b.text, JSON.stringify(files));
  console.log(`[seed-skills] 已注入内置技能「${b.name}」（${files.length} 个文件）`);
}
db.close();
