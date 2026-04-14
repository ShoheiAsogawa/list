/**
 * 全リポジトリ プレビューサイト生成
 */

const fs = require('fs');
const path = require('path');

const BASE_DIR = path.join(process.env.USERPROFILE, 'Desktop', 'WEBデザイン素材コレクション');

// 全 _meta.json を収集
const repos = [];

function scanDir(dir, category, isTrending = false) {
  if (!fs.existsSync(dir)) return;
  const entries = fs.readdirSync(dir);
  for (const entry of entries) {
    const full = path.join(dir, entry);
    if (!fs.statSync(full).isDirectory()) continue;
    const metaPath = path.join(full, '_meta.json');
    if (!fs.existsSync(metaPath)) continue;
    try {
      const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
      repos.push({ ...meta, _category: category, _trending: isTrending, _localPath: full });
    } catch (e) {}
  }
}

// 通常カテゴリ
const categories = [
  'html-templates', 'landing-pages', 'ui-components', 'css-frameworks',
  'animations', 'dashboards', 'admin-templates', 'portfolios', 'css-effects', 'web-apps'
];
for (const cat of categories) scanDir(path.join(BASE_DIR, cat), cat, false);

// トレンドカテゴリ
const trendingCats = ['ui-next-gen', 'css-modern', 'web-tools', 'design-systems', 'animation-pro', 'templates-hot'];
for (const cat of trendingCats) {
  scanDir(path.join(BASE_DIR, '急上昇トレンド', cat), cat, true);
}

repos.sort((a, b) => (b.stars || 0) - (a.stars || 0));

const allCategories = [...new Set(repos.map(r => r._category))];
const allLanguages = [...new Set(repos.map(r => r.language).filter(Boolean))].sort();

console.log(`📦 ${repos.length}件のリポジトリを読み込みました`);

// カテゴリ表示名
const catLabels = {
  'html-templates': '🗂 HTML Templates',
  'landing-pages': '🚀 Landing Pages',
  'ui-components': '🧩 UI Components',
  'css-frameworks': '🎨 CSS Frameworks',
  'animations': '✨ Animations',
  'dashboards': '📊 Dashboards',
  'admin-templates': '⚙️ Admin Templates',
  'portfolios': '👤 Portfolios',
  'css-effects': '💫 CSS Effects',
  'web-apps': '🌐 Web Apps',
  'ui-next-gen': '🔥 UI Next Gen',
  'css-modern': '🎯 CSS Modern',
  'web-tools': '🛠 Web Tools',
  'design-systems': '🏗 Design Systems',
  'animation-pro': '🎬 Animation Pro',
  'templates-hot': '⚡ Templates Hot',
};

const reposJSON = JSON.stringify(repos);

const html = `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>WEBデザイン素材コレクション — ${repos.length}件</title>
<style>
  :root {
    --bg: #0f0f13;
    --surface: #1a1a24;
    --surface2: #22222f;
    --border: #2e2e40;
    --accent: #7c6aff;
    --accent2: #ff6aac;
    --trending: #ff9500;
    --text: #e8e8f0;
    --muted: #888899;
    --green: #4ade80;
    --radius: 12px;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: var(--bg); color: var(--text); font-family: -apple-system, 'Segoe UI', sans-serif; min-height: 100vh; }

  /* Header */
  header {
    background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
    padding: 48px 32px 32px;
    text-align: center;
    border-bottom: 1px solid var(--border);
    position: relative;
    overflow: hidden;
  }
  header::before {
    content: '';
    position: absolute; inset: 0;
    background: radial-gradient(ellipse at 50% 0%, rgba(124,106,255,0.15) 0%, transparent 70%);
  }
  header h1 { font-size: 2.4rem; font-weight: 800; position: relative; letter-spacing: -0.5px; }
  header h1 span { background: linear-gradient(90deg, var(--accent), var(--accent2)); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
  header p { color: var(--muted); margin-top: 8px; font-size: 1rem; position: relative; }
  .stats-bar {
    display: flex; gap: 24px; justify-content: center; margin-top: 20px; flex-wrap: wrap; position: relative;
  }
  .stat { background: rgba(255,255,255,0.05); border: 1px solid var(--border); border-radius: 24px; padding: 6px 18px; font-size: 0.85rem; color: var(--muted); }
  .stat strong { color: var(--text); }

  /* Controls */
  .controls {
    position: sticky; top: 0; z-index: 100;
    background: rgba(15,15,19,0.92); backdrop-filter: blur(16px);
    border-bottom: 1px solid var(--border);
    padding: 16px 24px; display: flex; gap: 12px; flex-wrap: wrap; align-items: center;
  }
  .search-wrap { flex: 1; min-width: 240px; position: relative; }
  .search-wrap input {
    width: 100%; background: var(--surface); border: 1px solid var(--border);
    color: var(--text); border-radius: var(--radius); padding: 10px 16px 10px 40px;
    font-size: 0.95rem; outline: none; transition: border-color 0.2s;
  }
  .search-wrap input:focus { border-color: var(--accent); }
  .search-wrap::before { content: '🔍'; position: absolute; left: 12px; top: 50%; transform: translateY(-50%); font-size: 0.85rem; }
  select {
    background: var(--surface); border: 1px solid var(--border); color: var(--text);
    border-radius: var(--radius); padding: 10px 14px; font-size: 0.85rem; cursor: pointer; outline: none;
  }
  select:focus { border-color: var(--accent); }
  .toggle-group { display: flex; gap: 4px; }
  .toggle-btn {
    background: var(--surface); border: 1px solid var(--border); color: var(--muted);
    border-radius: var(--radius); padding: 8px 16px; cursor: pointer; font-size: 0.85rem; transition: all 0.15s;
  }
  .toggle-btn.active { background: var(--accent); color: white; border-color: var(--accent); }
  .count-badge { color: var(--muted); font-size: 0.85rem; white-space: nowrap; padding: 10px 0; }

  /* Grid */
  .grid-wrap { padding: 24px; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 16px; }

  /* Card */
  .card {
    background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius);
    padding: 20px; display: flex; flex-direction: column; gap: 12px;
    transition: transform 0.15s, border-color 0.15s, box-shadow 0.15s;
    cursor: default;
  }
  .card:hover { transform: translateY(-2px); border-color: var(--accent); box-shadow: 0 8px 32px rgba(124,106,255,0.12); }
  .card.trending { border-color: rgba(255,149,0,0.3); }
  .card.trending:hover { border-color: var(--trending); box-shadow: 0 8px 32px rgba(255,149,0,0.12); }
  .card-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; }
  .card-title { font-size: 1rem; font-weight: 700; line-height: 1.3; }
  .card-title a { color: var(--text); text-decoration: none; }
  .card-title a:hover { color: var(--accent); }
  .card-org { color: var(--muted); font-size: 0.8rem; font-weight: 400; }
  .badge-wrap { display: flex; gap: 6px; flex-shrink: 0; }
  .badge {
    font-size: 0.72rem; font-weight: 600; padding: 3px 9px; border-radius: 20px;
    white-space: nowrap;
  }
  .badge-cat { background: rgba(124,106,255,0.15); color: var(--accent); border: 1px solid rgba(124,106,255,0.3); }
  .badge-trending { background: rgba(255,149,0,0.15); color: var(--trending); border: 1px solid rgba(255,149,0,0.3); }
  .badge-lang { background: rgba(74,222,128,0.12); color: var(--green); border: 1px solid rgba(74,222,128,0.25); }
  .desc { font-size: 0.85rem; color: var(--muted); line-height: 1.5; flex: 1;
    display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .meta-row { display: flex; gap: 16px; align-items: center; flex-wrap: wrap; }
  .meta-item { display: flex; align-items: center; gap: 4px; font-size: 0.82rem; color: var(--muted); }
  .meta-item strong { color: var(--text); }
  .stars { color: #f5c518; }
  .topics { display: flex; gap: 6px; flex-wrap: wrap; }
  .topic {
    font-size: 0.72rem; background: var(--surface2); border: 1px solid var(--border);
    border-radius: 4px; padding: 2px 7px; color: var(--muted);
  }
  .card-footer { display: flex; gap: 8px; }
  .btn {
    flex: 1; padding: 8px; border-radius: 8px; text-align: center; font-size: 0.82rem; font-weight: 600;
    text-decoration: none; transition: all 0.15s; border: 1px solid;
    cursor: pointer; background: none;
  }
  .btn-gh { color: var(--muted); border-color: var(--border); }
  .btn-gh:hover { color: var(--text); background: var(--surface2); }
  .btn-open { color: var(--accent); border-color: rgba(124,106,255,0.4); }
  .btn-open:hover { background: rgba(124,106,255,0.12); }
  .score { font-size: 0.75rem; color: var(--trending); font-weight: 700; }

  /* Category tabs */
  .cat-tabs { display: flex; gap: 8px; overflow-x: auto; padding: 16px 24px 0; scrollbar-width: none; }
  .cat-tabs::-webkit-scrollbar { display: none; }
  .cat-tab {
    background: var(--surface); border: 1px solid var(--border); color: var(--muted);
    border-radius: 24px; padding: 6px 16px; cursor: pointer; font-size: 0.82rem;
    white-space: nowrap; transition: all 0.15s; user-select: none;
  }
  .cat-tab.active { background: var(--accent); color: white; border-color: var(--accent); }
  .cat-tab:hover:not(.active) { border-color: var(--accent); color: var(--text); }

  /* Empty */
  .empty { text-align: center; padding: 80px 24px; color: var(--muted); }
  .empty .icon { font-size: 3rem; margin-bottom: 16px; }

  /* Scrollbar */
  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: var(--bg); }
  ::-webkit-scrollbar-thumb { background: var(--border); border-radius: 3px; }

  @media (max-width: 600px) {
    header h1 { font-size: 1.6rem; }
    .grid { grid-template-columns: 1fr; }
    .controls { padding: 12px 16px; }
  }
</style>
</head>
<body>

<header>
  <h1>WEBデザイン<span>素材コレクション</span></h1>
  <p>GitHubから収集した人気・急上昇リポジトリ ${repos.length}件</p>
  <div class="stats-bar">
    <div class="stat"><strong>${repos.filter(r => !r._trending).length}</strong> 通常コレクション</div>
    <div class="stat"><strong>${repos.filter(r => r._trending).length}</strong> 急上昇トレンド</div>
    <div class="stat"><strong>${Math.round(repos.reduce((s,r) => s + (r.stars||0), 0) / 1000)}K+</strong> 総スター数</div>
    <div class="stat"><strong>${allCategories.length}</strong> カテゴリ</div>
  </div>
</header>

<div class="cat-tabs" id="catTabs">
  <div class="cat-tab active" data-cat="all">🌟 すべて (${repos.length})</div>
  ${allCategories.map(cat => {
    const count = repos.filter(r => r._category === cat).length;
    return `<div class="cat-tab" data-cat="${cat}">${catLabels[cat] || cat} (${count})</div>`;
  }).join('')}
</div>

<div class="controls">
  <div class="search-wrap">
    <input type="text" id="search" placeholder="リポジトリ名・説明・トピックで検索...">
  </div>
  <select id="langFilter">
    <option value="">全言語</option>
    ${allLanguages.map(l => `<option value="${l}">${l}</option>`).join('')}
  </select>
  <select id="sortBy">
    <option value="stars">⭐ スター数順</option>
    <option value="score">📈 スコア順</option>
    <option value="updated">🕐 更新順</option>
    <option value="name">🔤 名前順</option>
  </select>
  <div class="toggle-group">
    <button class="toggle-btn active" data-filter="all">全て</button>
    <button class="toggle-btn" data-filter="trending">🔥 急上昇</button>
    <button class="toggle-btn" data-filter="normal">定番</button>
  </div>
  <span class="count-badge" id="countBadge">${repos.length}件表示中</span>
</div>

<div class="grid-wrap">
  <div class="grid" id="grid"></div>
  <div class="empty" id="empty" style="display:none">
    <div class="icon">🔍</div>
    <p>該当するリポジトリが見つかりませんでした</p>
  </div>
</div>

<script>
const REPOS = ${reposJSON};
const CAT_LABELS = ${JSON.stringify(catLabels)};

let currentCat = 'all';
let currentFilter = 'all';
let currentSearch = '';
let currentLang = '';
let currentSort = 'stars';

function fmt(n) {
  if (!n) return '0';
  if (n >= 1000) return (n/1000).toFixed(1) + 'K';
  return String(n);
}

function getFiltered() {
  let list = [...REPOS];
  if (currentCat !== 'all') list = list.filter(r => r._category === currentCat);
  if (currentFilter === 'trending') list = list.filter(r => r._trending);
  if (currentFilter === 'normal') list = list.filter(r => !r._trending);
  if (currentLang) list = list.filter(r => r.language === currentLang);
  if (currentSearch) {
    const q = currentSearch.toLowerCase();
    list = list.filter(r =>
      (r.name||'').toLowerCase().includes(q) ||
      (r.description||'').toLowerCase().includes(q) ||
      (r.topics||[]).some(t => t.includes(q))
    );
  }
  if (currentSort === 'stars') list.sort((a,b) => (b.stars||0)-(a.stars||0));
  else if (currentSort === 'score') list.sort((a,b) => (b.quality_score||0)-(a.quality_score||0));
  else if (currentSort === 'updated') list.sort((a,b) => (b.updated_at||'').localeCompare(a.updated_at||''));
  else if (currentSort === 'name') list.sort((a,b) => (a.name||'').localeCompare(b.name||''));
  return list;
}

function render() {
  const list = getFiltered();
  const grid = document.getElementById('grid');
  const empty = document.getElementById('empty');
  const badge = document.getElementById('countBadge');

  badge.textContent = list.length + '件表示中';

  if (list.length === 0) {
    grid.innerHTML = '';
    empty.style.display = '';
    return;
  }
  empty.style.display = 'none';

  grid.innerHTML = list.map(r => {
    const parts = (r.name || '').split('/');
    const repoName = parts[parts.length-1] || r.name;
    const orgName = r.name && r.name.includes('/') ? r.name.split('/')[0] : '';
    const topics = (r.topics || []).slice(0, 4);
    const localPath = r._localPath ? 'file:///' + r._localPath.replace(/\\/g, '/') : '';
    const scoreHtml = r.quality_score ? \`<span class="score">📈\${r.quality_score}pts</span>\` : '';

    return \`<div class="card \${r._trending ? 'trending' : ''}">
      <div class="card-header">
        <div class="card-title">
          \${orgName ? \`<div class="card-org">\${orgName}</div>\` : ''}
          <a href="\${r.url || '#'}" target="_blank">\${repoName}</a>
        </div>
        <div class="badge-wrap">
          \${r._trending ? '<span class="badge badge-trending">🔥 急上昇</span>' : ''}
          <span class="badge badge-cat">\${CAT_LABELS[r._category] || r._category}</span>
        </div>
      </div>
      \${r.description ? \`<p class="desc">\${r.description}</p>\` : ''}
      <div class="meta-row">
        <div class="meta-item"><span class="stars">⭐</span> <strong>\${fmt(r.stars)}</strong></div>
        \${r.forks ? \`<div class="meta-item">🍴 <strong>\${fmt(r.forks)}</strong></div>\` : ''}
        \${r.language ? \`<span class="badge badge-lang">\${r.language}</span>\` : ''}
        \${scoreHtml}
      </div>
      \${topics.length ? \`<div class="topics">\${topics.map(t => \`<span class="topic">#\${t}</span>\`).join('')}</div>\` : ''}
      <div class="card-footer">
        <a class="btn btn-gh" href="\${r.url || '#'}" target="_blank">GitHub →</a>
        \${r.homepage ? \`<a class="btn btn-open" href="\${r.homepage}" target="_blank">公式サイト</a>\` : ''}
        \${localPath ? \`<a class="btn btn-open" href="\${localPath}" target="_blank">📁 ローカル</a>\` : ''}
      </div>
    </div>\`;
  }).join('');
}

// Events
document.getElementById('search').addEventListener('input', e => { currentSearch = e.target.value; render(); });
document.getElementById('langFilter').addEventListener('change', e => { currentLang = e.target.value; render(); });
document.getElementById('sortBy').addEventListener('change', e => { currentSort = e.target.value; render(); });

document.querySelectorAll('.toggle-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.toggle-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    render();
  });
});

document.getElementById('catTabs').addEventListener('click', e => {
  const tab = e.target.closest('.cat-tab');
  if (!tab) return;
  document.querySelectorAll('.cat-tab').forEach(t => t.classList.remove('active'));
  tab.classList.add('active');
  currentCat = tab.dataset.cat;
  render();
});

render();
</script>
</body>
</html>`;

const outPath = path.join(BASE_DIR, 'index.html');
fs.writeFileSync(outPath, html, 'utf8');
console.log(`✅ プレビューサイト生成完了！`);
console.log(`📄 ${outPath}`);
console.log(`📦 ${repos.length}件のリポジトリを収録`);
