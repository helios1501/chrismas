/**
 * Build script cho landing page tĩnh.
 *
 * 1. Compile SCSS  ->  css/style.css
 * 2. Gom các file tĩnh (index.html, assets, css, js, config.txt) vào thư mục `public/`
 *    (Vercel kỳ vọng output directory là `public`)
 *
 * Chạy bằng:  npm run build
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'public');

/* ------------------------------------------------------------------ */
/* 1. Compile SCSS                                                     */
/* ------------------------------------------------------------------ */
function buildCss() {
  const sassJs = path.join(root, 'node_modules', 'sass', 'sass.js');
  const args = [
    sassJs,
    'scss/main.scss',
    'css/style.css',
    '--style=expanded',
    '--no-source-map',
  ];

  const res = spawnSync(process.execPath, args, {
    cwd: root,
    stdio: 'inherit',
  });

  if (res.status !== 0) {
    console.error('\n[build] ✗ Biên dịch SCSS thất bại.');
    process.exit(res.status ?? 1);
  }
  console.log('[build] ✓ css/style.css');
}

/* ------------------------------------------------------------------ */
/* 2. Copy file tĩnh vào public/                                        */
/* ------------------------------------------------------------------ */
const STATIC_FILES = ['index.html', 'config.txt'];
const STATIC_DIRS = ['assets', 'css', 'js'];

/** Xoá thư mục output cũ để không sót file stale. */
function cleanOutDir() {
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });
}

/** Copy 1 file, tạo thư mục cha nếu chưa có. */
function copyFile(relPath) {
  const from = path.join(root, relPath);
  const to = path.join(outDir, relPath);
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(from, to);
  console.log(`[build]   + ${relPath}`);
}

/** Copy đệ quy một thư mục. */
function copyDir(relPath) {
  const from = path.join(root, relPath);
  if (!fs.existsSync(from)) return;

  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const src = path.join(dir, entry.name);
      const rel = path.relative(root, src).split(path.sep).join('/');
      // Bỏ qua source map — build dùng --no-source-map nên map là artifact cũ.
      if (entry.name.endsWith('.map')) continue;
      if (entry.isDirectory()) walk(src);
      else if (entry.isFile()) copyFile(rel);
    }
  };

  walk(from);
}

function copyStatic() {
  for (const file of STATIC_FILES) {
    if (fs.existsSync(path.join(root, file))) copyFile(file);
  }
  for (const dir of STATIC_DIRS) copyDir(dir);
}

/* ------------------------------------------------------------------ */
/* 3. Chạy                                                              */
/* ------------------------------------------------------------------ */
buildCss();
cleanOutDir();
copyStatic();

console.log(`\n[build] ✓ Hoàn tất — output tại ${path.relative(root, outDir) || 'public'}/`);
