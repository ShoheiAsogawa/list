/**
 * GitHub Popular HTML/CSS Scraper
 * GitHubからスター数の多いHTML/CSSリポジトリを大量収集
 */

const https = require('https');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const BASE_DIR = path.join(process.env.USERPROFILE, 'Desktop', 'WEBデザイン素材コレクション');

// カテゴリと検索クエリのマッピング
const CATEGORIES = [
  {
    folder: 'html-templates',
    queries: [
      'html+css+template+website',
      'html5+template+responsive',
      'free+html+template',
    ],
    topics: ['html-template', 'website-template', 'html5'],
  },
  {
    folder: 'landing-pages',
    queries: [
      'landing+page+html+css',
      'html+landing+page+template',
    ],
    topics: ['landing-page', 'landing-page-template'],
  },
  {
    folder: 'ui-components',
    queries: [
      'css+ui+components',
      'html+css+components+library',
      'pure+css+components',
    ],
    topics: ['ui-components', 'css-components', 'html-components'],
  },
  {
    folder: 'css-frameworks',
    queries: [
      'css+framework',
      'css+library+utility',
    ],
    topics: ['css-framework', 'css-library'],
  },
  {
    folder: 'animations',
    queries: [
      'css+animation+effects',
      'css+transitions+animation',
    ],
    topics: ['css-animation', 'css-effects', 'animation'],
  },
  {
    folder: 'dashboards',
    queries: [
      'html+css+dashboard+template',
      'admin+dashboard+html+css',
    ],
    topics: ['dashboard', 'admin-template'],
  },
  {
    folder: 'admin-templates',
    queries: [
      'admin+panel+html+css',
      'admin+template+bootstrap',
    ],
    topics: ['admin-panel', 'admin-dashboard'],
  },
  {
    folder: 'portfolios',
    queries: [
      'portfolio+html+css+template',
      'personal+portfolio+html',
    ],
    topics: ['portfolio', 'portfolio-template'],
  },
  {
    folder: 'css-effects',
    queries: [
      'css+effects+hover',
      'css+pure+effects+buttons',
    ],
    topics: ['css-effects', 'css-tricks', 'hover-effects'],
  },
  {
    folder: 'web-apps',
    queries: [
      'html+css+javascript+web+app',
      'vanilla+js+web+app+html+css',
    ],
    topics: ['web-app', 'html-css-javascript'],
  },
];

function fetchJSON(url) {
  return new Promise((resolve, reject) => {
    const options = {
      headers: {
        'User-Agent': 'Mozilla/5.0 GitHub-Scraper',
        'Accept': 'application/vnd.github.v3+json',
      },
    };
    https.get(url, options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); }
        catch (e) { reject(e); }
      });
    }).on('error', reject);
  });
}

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    const options = {
      headers: { 'User-Agent': 'Mozilla/5.0 GitHub-Scraper' },
    };
    const file = fs.createWriteStream(dest);
    https.get(url, options, (res) => {
      if (res.statusCode === 302 || res.statusCode === 301) {
        file.close();
        downloadFile(res.headers.location, dest).then(resolve).catch(reject);
        return;
      }
      res.pipe(file);
      file.on('finish', () => { file.close(); resolve(); });
    }).on('error', (err) => {
      fs.unlink(dest, () => {});
      reject(err);
    });
  });
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function searchRepos(query, page = 1) {
  const url = `https://api.github.com/search/repositories?q=${query}&sort=stars&order=desc&per_page=10&page=${page}`;
  console.log(`  Searching: ${decodeURIComponent(query)}`);
  try {
    const data = await fetchJSON(url);
    await sleep(1200); // Rate limit対策
    return data.items || [];
  } catch (e) {
    console.error(`  Search error: ${e.message}`);
    return [];
  }
}

async function downloadRepo(repo, targetDir) {
  const repoDir = path.join(targetDir, repo.name);
  if (fs.existsSync(repoDir)) {
    console.log(`    [skip] ${repo.name} already exists`);
    return;
  }

  const zipUrl = `https://github.com/${repo.full_name}/archive/refs/heads/${repo.default_branch || 'main'}.zip`;
  const zipPath = path.join(targetDir, `${repo.name}.zip`);

  try {
    console.log(`    [DL] ${repo.full_name} (⭐${repo.stargazers_count.toLocaleString()})`);
    await downloadFile(zipUrl, zipPath);

    // Unzip
    execSync(`powershell -Command "Expand-Archive -Path '${zipPath}' -DestinationPath '${targetDir}' -Force"`, { stdio: 'pipe' });

    // Rename extracted folder
    const extractedName = `${repo.name}-${repo.default_branch || 'main'}`;
    const extractedPath = path.join(targetDir, extractedName);
    if (fs.existsSync(extractedPath)) {
      fs.renameSync(extractedPath, repoDir);
    }

    // Remove zip
    fs.unlinkSync(zipPath);

    // Save metadata
    const meta = {
      name: repo.full_name,
      description: repo.description,
      stars: repo.stargazers_count,
      url: repo.html_url,
      homepage: repo.homepage,
      topics: repo.topics,
      language: repo.language,
      downloaded_at: new Date().toISOString(),
    };
    fs.writeFileSync(path.join(repoDir, '_meta.json'), JSON.stringify(meta, null, 2));

    console.log(`    [OK] ${repo.name}`);
  } catch (e) {
    console.error(`    [ERR] ${repo.name}: ${e.message}`);
    if (fs.existsSync(zipPath)) fs.unlinkSync(zipPath);
  }
}

async function main() {
  console.log('='.repeat(60));
  console.log('  GitHub HTML/CSS 人気リポジトリ スクレイパー');
  console.log('='.repeat(60));
  console.log(`保存先: ${BASE_DIR}\n`);

  const allRepos = new Map(); // full_name -> { repo, folder }

  // 各カテゴリのリポジトリを収集
  for (const category of CATEGORIES) {
    console.log(`\n📁 ${category.folder}`);
    const targetDir = path.join(BASE_DIR, category.folder);

    const repos = [];

    // クエリで検索
    for (const query of category.queries) {
      const results = await searchRepos(query);
      for (const repo of results) {
        if (!allRepos.has(repo.full_name)) {
          repos.push(repo);
        }
      }
    }

    // トピックで検索
    for (const topic of category.topics) {
      const results = await searchRepos(`topic:${topic}`);
      for (const repo of results) {
        if (!allRepos.has(repo.full_name)) {
          repos.push(repo);
        }
      }
    }

    // スター数でソート & 重複除去
    const unique = [...new Map(repos.map(r => [r.full_name, r])).values()]
      .filter(r => r.stargazers_count >= 100)
      .sort((a, b) => b.stargazers_count - a.stargazers_count)
      .slice(0, 15); // 各カテゴリ最大15件

    console.log(`  ${unique.length}件のリポジトリを取得`);

    // ダウンロード
    for (const repo of unique) {
      allRepos.set(repo.full_name, { repo, folder: category.folder });
      await downloadRepo(repo, targetDir);
      await sleep(500);
    }
  }

  // サマリーレポート生成
  console.log('\n\n' + '='.repeat(60));
  console.log('  完了レポート生成中...');

  let report = '# WEBデザイン素材コレクション\n\n';
  report += `収集日時: ${new Date().toLocaleString('ja-JP')}\n\n`;

  for (const category of CATEGORIES) {
    const targetDir = path.join(BASE_DIR, category.folder);
    const dirs = fs.readdirSync(targetDir).filter(f =>
      fs.statSync(path.join(targetDir, f)).isDirectory()
    );

    report += `## ${category.folder} (${dirs.length}件)\n\n`;

    for (const dir of dirs) {
      const metaPath = path.join(targetDir, dir, '_meta.json');
      if (fs.existsSync(metaPath)) {
        const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
        report += `### [${meta.name}](${meta.url})\n`;
        report += `- ⭐ Stars: ${meta.stars.toLocaleString()}\n`;
        if (meta.description) report += `- 説明: ${meta.description}\n`;
        if (meta.homepage) report += `- サイト: ${meta.homepage}\n`;
        if (meta.topics?.length) report += `- Topics: ${meta.topics.join(', ')}\n`;
        report += '\n';
      }
    }
  }

  fs.writeFileSync(path.join(BASE_DIR, 'README.md'), report);

  console.log('\n✅ 全完了！');
  console.log(`📄 レポート: ${path.join(BASE_DIR, 'README.md')}`);
  console.log(`📦 合計: ${allRepos.size}件のリポジトリ`);
}

main().catch(console.error);
