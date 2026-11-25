// Buildwise 靜態檢查：網站設定、教材資料格式、課程 ID 規則。
// 執行：npm test（GitHub Actions 每次 push 也會自動執行）
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';

const root = process.cwd();
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const readJSON = file => {
  try { return JSON.parse(read(file)); }
  catch (err) { fail(`${file}：不是有效的 JSON（${err.message}）`); return null; }
};

const errors = [];
const warnings = [];
function fail(message) { errors.push(message); }
function warn(message) { warnings.push(message); }
function assert(condition, message) { if (!condition) fail(message); }

const isText = v => typeof v === 'string' && v.trim().length > 0;
const isTextArray = (v, min = 1) => Array.isArray(v) && v.length >= min && v.every(isText);
const isDate = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
const isHttpsUrl = v => { try { return new URL(v).protocol === 'https:'; } catch { return false; } };
const LESSON_ID = /^\d{2,3}$/;
const CREDENTIAL = /(?:AIza[0-9A-Za-z_-]{25}|ghp_[a-zA-Z0-9]{25}|sk-[a-zA-Z0-9]{25}|-----BEGIN [A-Z ]*PRIVATE KEY-----)/;

// ---------- 1. 網站設定 ----------
const html = read('public/index.html');
const css = read('public/assets/styles.css');
const js = read('public/assets/app.js');
const headers = read('public/_headers');
const wrangler = readJSON('wrangler.jsonc');

assert(wrangler?.name === 'buildwise-learning', 'wrangler.jsonc：Worker 名稱不正確');
assert(wrangler?.assets?.directory === './public', 'wrangler.jsonc：只能發布 public/ 目錄');
assert(wrangler && !('main' in wrangler), 'wrangler.jsonc：純靜態網站不應設定 Worker 腳本（main）');
assert(html.includes('./assets/styles.css'), 'index.html：找不到 CSS 路徑');
assert(html.includes('./assets/app.js'), 'index.html：找不到 JS 路徑');
assert(html.includes('data-page="home"'), 'index.html：缺少回首頁的 Logo 按鈕');
assert(css.length > 10000, 'styles.css 內容異常地短');
assert(js.includes('data-export-progress'), 'app.js：缺少學習進度匯出功能');
assert(js.includes('data-import-progress'), 'app.js：缺少學習進度匯入功能');
assert(js.includes("fetchContent('manifest.json')"), 'app.js：缺少教材載入流程');
assert(headers.includes('Content-Security-Policy'), '_headers：缺少 Content-Security-Policy 安全標頭');
try { new vm.Script(js, { filename: 'public/assets/app.js' }); }
catch (err) { fail(`app.js 有語法錯誤：${err.message}`); }
// 課程數、名詞數必須由資料計算，不能寫死在程式裡
for (const n of ['35', '115']) {
  if (new RegExp(`(?<![\\d.#-])${n}(?![\\d%])`).test(js)) fail(`app.js：出現寫死的數字 ${n}，課程或名詞數量請改用 DATA 計算`);
}

// ---------- 2. 教材資料 ----------
function checkDiagram(d, where) {
  if (!d || typeof d !== 'object') return fail(`${where}：缺少 diagram（概念圖）`);
  assert(['flow','grid'].includes(d.type), `${where}.diagram：缺少 type（例如 flow 或 grid）`);
  assert(Array.isArray(d.nodes) && d.nodes.length >= 2 && d.nodes.every(n => Array.isArray(n) && n.length === 3 && isText(n[0]) && isText(n[1]) && typeof n[2] === 'string'),
    `${where}.diagram：nodes 至少 2 個，每個節點格式為 ["符號", "名稱", "說明（可留空）"]`);
  if (d.relations !== undefined) {
    const names = new Set((d.nodes ?? []).map(node => node?.[1]));
    assert(d.type === 'grid' && Array.isArray(d.relations) && d.relations.length > 0 &&
      d.relations.every(row => isTextArray(row, 3) && row.length === 3 && names.has(row[0]) && names.has(row[2])),
      `${where}.diagram：relations 須連接既有節點，格式為 ["起點", "關係", "終點"]`);
  }
}

function checkLesson(l, where) {
  const req = ['id', 'slug', 'title', 'takeaway', 'analogy', 'example', 'caution', 'exercise', 'level'];
  for (const k of req) assert(isText(l[k]), `${where}：缺少或空白的欄位 ${k}`);
  assert(LESSON_ID.test(l.id ?? ''), `${where}：課程 id 必須是 2–3 位數字字串，例如 "36"`);
  assert(l.slug === `lesson-${l.id}`, `${where}：slug 應為 "lesson-${l.id}"`);
  assert(l.minutes === undefined || (Number.isInteger(l.minutes) && l.minutes > 0), `${where}：minutes（預估閱讀分鐘）須為正整數`);
  assert(isTextArray(l.paragraphs), `${where}：paragraphs 至少要有 1 段文字`);
  assert(isTextArray(l.keypoints), `${where}：keypoints 至少要有 1 點`);
  assert(Array.isArray(l.extra) && l.extra.every(x => isText(x?.title) && isText(x?.text)),
    `${where}：extra（深入解說）每段需要 title 與 text`);
  assert(l.deepIntro === undefined || isText(l.deepIntro), `${where}：deepIntro 若存在不可空白`);
  const w = l.walkthrough;
  assert(w && isText(w.title) && typeof w.context === 'string' && isText(w.insight) && Array.isArray(w.steps) &&
    (isText(w.context) || w.steps.length > 0) &&
    w.steps.every(s => typeof s?.label === 'string' && isText(s?.text)), `${where}：walkthrough（實際案例）需要標題、案例洞察，以及有效的案例敘事或步驟`);
  const q = l.quiz;
  assert(q && isText(q.q) && isTextArray(q.options, 2) && Number.isInteger(q.correct) && q.correct >= 0 &&
    q.correct < (q.options?.length ?? 0) && isText(q.tip), `${where}：quiz 需要 q、至少 2 個 options、有效的 correct 索引與 tip`);
  checkDiagram(l.diagram, where);
  assert(Array.isArray(l.sources) && l.sources.length >= 1 && l.sources.every(s => isText(s?.[0]) && isHttpsUrl(s?.[1])),
    `${where}：sources 至少 1 個官方來源，格式為 ["名稱", "https://..."]`);
  if (l.review !== undefined) {
    assert(isDate(l.review?.date), `${where}.review：date 格式須為 YYYY-MM-DD`);
    assert(l.review.changed === undefined || typeof l.review.changed === 'boolean', `${where}.review：changed 若存在須為布林值`);
    assert(l.review.note === undefined || isText(l.review.note), `${where}.review：note 若存在不可空白`);
  }
}

function checkTerm(t, where) {
  for (const k of ['name', 'zh', 'desc', 'use', 'lesson']) assert(isText(t[k]), `${where}：缺少或空白的欄位 ${k}`);
  assert(t.mini === undefined || isTextArray(t.mini, 3), `${where}：mini（迷你圖解）若存在須為 3 段文字`);
}

function checkUnitFile(u, file) {
  if (!u) return;
  assert(u.schemaVersion === 1, `${file}：schemaVersion 必須是 1`);
  const g = u.unit ?? {};
  for (const k of ['id', 'number', 'title', 'desc', 'icon', 'termMark']) assert(isText(g[k]), `${file}：unit 缺少 ${k}`);
  assert(/^[a-z][a-z0-9-]*$/.test(g.id ?? ''), `${file}：unit.id 只能用小寫英文、數字與 -`);
  assert(/^\d{2}$/.test(g.number ?? ''), `${file}：unit.number 須為 2 位數字字串，例如 "07"`);
  assert(isText(g.diagram?.title) && isText(g.diagram?.subtitle), `${file}：unit.diagram 需要 title 與 subtitle`);
  checkDiagram(g.diagram, `${file} unit`);
  assert(Array.isArray(u.lessons) && u.lessons.length >= 1, `${file}：至少要有 1 堂課`);
  assert(Array.isArray(u.terms), `${file}：terms 必須是陣列（沒有名詞時填 []）`);
  (u.lessons ?? []).forEach((l, i) => checkLesson(l, `${file} lessons[${i}]（${l?.id ?? '?'}）`));
  (u.terms ?? []).forEach((t, i) => checkTerm(t, `${file} terms[${i}]（${t?.name ?? '?'}）`));
  const termNames = new Set((u.terms ?? []).map(t => t.name));
  for (const n of g.coreTerms ?? []) assert(termNames.has(n), `${file}：coreTerms 的「${n}」不在本單元的 terms 裡`);
}

const manifest = readJSON('public/content/manifest.json');
const units = [];
if (manifest) {
  assert(manifest.schemaVersion === 1, 'manifest.json：schemaVersion 必須是 1');
  assert(Array.isArray(manifest.units) && manifest.units.length >= 1, 'manifest.json：units 至少要列出 1 個單元檔');
  assert(new Set(manifest.units).size === manifest.units?.length, 'manifest.json：units 有重複的檔案');
  for (const f of manifest.units ?? []) {
    const file = `public/content/${f}`;
    assert(/^units\/[a-z0-9-]+\.json$/.test(f), `manifest.json：單元檔路徑格式應為 units/xx-name.json（目前：${f}）`);
    if (!fs.existsSync(path.join(root, file))) { fail(`manifest.json 列出的 ${file} 不存在`); continue; }
    const u = readJSON(file);
    checkUnitFile(u, file);
    if (u) units.push({ file, ...u });
  }
  const r = manifest.review;
  assert(isDate(r?.date), 'manifest.json：review.date 格式須為 YYYY-MM-DD');
  for (const k of ['lessons', 'terms', 'unitDiagrams', 'lessonDiagrams'])
    assert(Number.isInteger(r?.scope?.[k]) && r.scope[k] >= 0, `manifest.json：review.scope.${k} 須為非負整數`);
}

// 跨檔案檢查
const lessons = units.flatMap(u => u.lessons ?? []);
const terms = units.flatMap(u => u.terms ?? []);
const dupes = arr => [...new Set(arr.filter((x, i) => arr.indexOf(x) !== i))];
for (const [label, values] of [
  ['單元 id', units.map(u => u.unit?.id)], ['單元 number', units.map(u => u.unit?.number)],
  ['課程 id', lessons.map(l => l.id)], ['課程 slug', lessons.map(l => l.slug)], ['名詞 name', terms.map(t => t.name)],
]) { const d = dupes(values); assert(d.length === 0, `${label} 重複：${d.join('、')}`); }
const lessonIds = new Set(lessons.map(l => l.id));
for (const t of terms) assert(lessonIds.has(t.lesson), `名詞「${t.name}」的 lesson「${t.lesson}」不存在`);
if (manifest?.review?.scope) {
  assert(manifest.review.scope.lessons <= lessons.length, 'manifest.json：review.scope.lessons 不可大於目前課程數');
  assert(manifest.review.scope.terms <= terms.length, 'manifest.json：review.scope.terms 不可大於目前名詞數');
}

// ---------- 3. 課程 ID 規則：已發布的 ID 不可改名或刪除 ----------
const registry = readJSON('scripts/published-lesson-ids.json');
if (registry) {
  const ids = registry.ids ?? [];
  assert(dupes(ids).length === 0, `published-lesson-ids.json 有重複的 ID：${dupes(ids).join('、')}`);
  for (const id of ids) assert(lessonIds.has(id),
    `已發布的課程 ID「${id}」不見了。已發布的 ID 不可改名或刪除（訪客的學習進度會遺失）；若確定要下架，請先跟維護者確認。`);
  for (const id of lessonIds) assert(ids.includes(id),
    `課程 ID「${id}」尚未登記：請把它加到 scripts/published-lesson-ids.json 的 ids 最後面`);
}

// ---------- 4. 模板要跟資料格式同步 ----------
if (fs.existsSync(path.join(root, 'templates/unit.template.json'))) checkUnitFile(readJSON('templates/unit.template.json'), 'templates/unit.template.json');

// ---------- 5. 不可外洩的憑證 ----------
const publicFiles = [];
(function walk(dir) { for (const e of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
  const p = `${dir}/${e.name}`; if (e.isDirectory()) walk(p); else if (/\.(js|json|html|css|txt|md)$/.test(e.name)) publicFiles.push(p);
} })('public');
for (const f of publicFiles) assert(!CREDENTIAL.test(read(f)), `${f}：疑似含有 API 金鑰或私鑰，請立即移除並撤銷該憑證`);

// ---------- 結果 ----------
const pending = lessons.filter(l => !l.review).map(l => l.id);
if (pending.length) warn(`有 ${pending.length} 篇課程尚未查核（${pending.join('、')}），網站會標示「尚待查核」`);
for (const w of warnings) console.log(`注意：${w}`);
if (errors.length) {
  console.error(`\n檢查失敗，共 ${errors.length} 個問題：`);
  errors.forEach((e, i) => console.error(`  ${i + 1}. ${e}`));
  process.exit(1);
}
console.log(`PASS：${units.length} 個單元、${lessons.length} 篇課程、${terms.length} 個名詞；網站設定、教材格式、課程 ID 規則、憑證掃描皆通過。`);
