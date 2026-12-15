import fs from 'node:fs';
import path from 'node:path';
import { load as loadYaml } from 'js-yaml';

const distDir = path.resolve('dist');
const manifestPath = path.resolve('src/data/flamecord-manifest.json');

if (!fs.existsSync(distDir)) {
  console.error('[validate] dist/ directory not found. Run "npm run build" first.');
  process.exit(1);
}

const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
let errors = 0;

function fail(msg) {
  console.error(`[FAIL] ${msg}`);
  errors++;
}

function ok(msg) {
  console.log(`[PASS] ${msg}`);
}

// 1. Check required static & SEO files in dist/
for (const required of ['index.html', 'robots.txt', 'sitemap-index.xml', 'search-index.json', 'CNAME', '.nojekyll']) {
  if (!fs.existsSync(path.join(distDir, required))) {
    fail(`Missing required build output: dist/${required}`);
  }
}

const searchIndex = JSON.parse(fs.readFileSync(path.join(distDir, 'search-index.json'), 'utf8'));
if (!Array.isArray(searchIndex) || searchIndex.length < 300) {
  fail(`search-index.json has unexpectedly few entries: ${searchIndex?.length}`);
} else {
  ok(`search-index.json contains ${searchIndex.length} searchable entries`);
}

// 2. Recursively collect all HTML files in dist/ and validate every internal link
function walkHtml(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(full, out);
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

const htmlFiles = walkHtml(distDir);
let checkedLinks = 0;
for (const htmlFile of htmlFiles) {
  const html = fs.readFileSync(htmlFile, 'utf8');
  const hrefRegex = /href="(\/[^"#?]*)/g;
  let m;
  while ((m = hrefRegex.exec(html)) !== null) {
    const targetPath = m[1];
    checkedLinks++;
    const rel = targetPath.replace(/^\/+/, '');
    const candidates = [
      path.join(distDir, rel),
      path.join(distDir, rel, 'index.html'),
      path.join(distDir, `${rel}.html`),
    ];
    if (!candidates.some((c) => fs.existsSync(c))) {
      fail(`Broken internal link "${targetPath}" in ${path.relative(distDir, htmlFile)}`);
    }
  }
}
ok(`Checked ${checkedLinks} internal links across ${htmlFiles.length} built HTML pages`);

// 3. Validate all manifest config options appear in built config reference HTML pages
const configRouteMap = {
  'config.yml': 'docs/configuration/config-yml/index.html',
  'flamecord.yml': 'docs/configuration/flamecord-yml/index.html',
  'waterfall.yml': 'docs/configuration/waterfall-yml/index.html',
  'modules.yml': 'docs/configuration/modules-yml/index.html',
  'messages.yml': 'docs/configuration/messages-yml/index.html',
};

let validatedConfigKeys = 0;
for (const [cfgFile, relHtml] of Object.entries(configRouteMap)) {
  const fullHtmlPath = path.join(distDir, relHtml);
  if (!fs.existsSync(fullHtmlPath)) {
    fail(`Missing built config page: ${relHtml}`);
    continue;
  }
  const html = fs.readFileSync(fullHtmlPath, 'utf8');
  for (const opt of manifest.configs[cfgFile]) {
    if (!opt.key) continue;
    validatedConfigKeys++;
    if (!html.includes(`>${opt.key}<`)) {
      fail(`Undocumented config key "${opt.key}" in ${cfgFile} (not found in ${relHtml})`);
    }
  }
}
ok(`Verified ${validatedConfigKeys} configuration options against FlameCord manifest`);

// 4. Validate commands & permissions in built HTML
const cmdsHtml = fs.readFileSync(path.join(distDir, 'docs/commands/index.html'), 'utf8');
for (const cmd of manifest.commands) {
  if (!cmdsHtml.includes(`/${cmd.name}`)) {
    fail(`Undocumented command "/${cmd.name}" in docs/commands`);
  }
}
ok(`Verified ${manifest.commands.length} commands against FlameCord manifest`);

const permsHtml = fs.readFileSync(path.join(distDir, 'docs/permissions/index.html'), 'utf8');
for (const perm of manifest.permissions) {
  const escaped = perm.replace(/</g, '&lt;').replace(/>/g, '&gt;');
  if (!permsHtml.includes(perm) && !permsHtml.includes(escaped)) {
    fail(`Undocumented permission "${perm}" in docs/permissions`);
  }
}
ok(`Verified ${manifest.permissions.length} permissions against FlameCord manifest`);

// 5. Validate YAML examples in configuration pages using js-yaml
const cfgAstroDir = path.resolve('src/pages/docs/configuration');
let yamlChecked = 0;
for (const file of fs.readdirSync(cfgAstroDir)) {
  if (!file.endsWith('.astro')) continue;
  const src = fs.readFileSync(path.join(cfgAstroDir, file), 'utf8');
  const yamlMatch = src.match(/const exampleYaml = `([\s\S]*?)`;/);
  if (yamlMatch) {
    yamlChecked++;
    try {
      loadYaml(yamlMatch[1]);
    } catch (e) {
      fail(`Invalid YAML example in ${file}: ${e.message}`);
    }
  }
}
ok(`Validated ${yamlChecked} YAML configuration examples with js-yaml`);

if (errors > 0) {
  console.error(`\nValidation failed with ${errors} error(s).`);
  process.exit(1);
}
console.log('\nAll documentation, link, manifest, and YAML checks passed!');
