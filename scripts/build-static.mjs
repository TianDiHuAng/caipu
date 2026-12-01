#!/usr/bin/env node
/**
 * 静态导出构建（GitHub Pages 用）。
 *
 * 步骤：
 *   1. 生成构建期索引（public/data/*.json 与 lib/generated/*.ts）
 *   2. 把 apps/web/app（服务端页面）临时挪到 .app-server-backup，
 *      再把 apps/web/static-app（静态页面）挪到 app/
 *   3. 临时移走 middleware.ts（静态模式不再有任何中间件逻辑，语言只走 ?lang=）
 *   4. 以 STATIC_EXPORT=1 执行 next build，产物落在 apps/web/out
 *   5. 无论成功失败，finally 中把目录与中间件换回原状
 *
 * 默认构建 `npm run build:web` 不会走这里，因此 Docker / standalone 行为不变。
 */
import { existsSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const webDir = path.join(repoRoot, 'apps', 'web');
const appDir = path.join(webDir, 'app');
const staticDir = path.join(webDir, 'app-static');
const backupDir = path.join(webDir, '.app-server-backup');
const outDir = path.join(webDir, 'out');
const middlewareFile = path.join(webDir, 'middleware.ts');
const middlewareBackup = path.join(webDir, '.middleware.server.ts');
const middlewareSrc = path.join(webDir, 'src', 'middleware.ts');
const middlewareSrcBackup = path.join(webDir, '.middleware.server.src.ts');

function fail(message) {
  console.error(`[static-build] ${message}`);
  process.exit(1);
}

function run(label, command, args, options) {
  console.log(`[static-build] ${label}`);
  const result = spawnSync(command, args, { stdio: 'inherit', ...options });
  if (result.status !== 0) {
    fail(`${label} 失败（exit ${result.status ?? 'signal'}）`);
  }
}

function resolveNextBin() {
  const candidates = [
    path.join(repoRoot, 'node_modules', 'next', 'dist', 'bin', 'next'),
    path.join(webDir, 'node_modules', 'next', 'dist', 'bin', 'next')
  ];
  const hit = candidates.find((p) => existsSync(p));
  if (!hit) fail('未找到 next 可执行文件，请先在仓库根目录执行 npm install');
  return hit;
}

/* ---------- 1. 生成构建索引 ---------- */
run('生成构建索引', process.execPath, [path.join(repoRoot, 'scripts', 'gen-index.mjs')], { cwd: repoRoot });

/* ---------- 2. 切换页面目录 ---------- */
if (!existsSync(appDir)) fail(`缺少目录 ${appDir}`);
if (!existsSync(staticDir)) fail(`缺少目录 ${staticDir}`);
if (existsSync(backupDir)) rmSync(backupDir, { recursive: true, force: true });

renameSync(appDir, backupDir);
let swapped = false;
let middlewareMoved = false;
let middlewareSrcMoved = false;
let exitCode = 0;

try {
  renameSync(staticDir, appDir);
  swapped = true;

  if (existsSync(outDir)) rmSync(outDir, { recursive: true, force: true });

  /* ---------- 2.5 静态模式下隔离 middleware ----------
     output: 'export' 本身不会执行 middleware，但留在磁盘上仍会被编译并产生告警。
     这里临时把中间件挪走，保证静态产物完全不含中间件逻辑（语言只走 ?lang=）。 */
  if (existsSync(middlewareFile)) {
    renameSync(middlewareFile, middlewareBackup);
    middlewareMoved = true;
  }
  if (existsSync(middlewareSrc)) {
    renameSync(middlewareSrc, middlewareSrcBackup);
    middlewareSrcMoved = true;
  }

  /* ---------- 3. 静态构建 ---------- */
  run('next build (STATIC_EXPORT=1)', process.execPath, [resolveNextBin(), 'build'], {
    cwd: webDir,
    env: {
      ...process.env,
      STATIC_EXPORT: '1',
      NEXT_PUBLIC_BASE_PATH: process.env.NEXT_PUBLIC_BASE_PATH || '/caipu',
      NEXT_PUBLIC_ASSET_PREFIX: process.env.NEXT_PUBLIC_ASSET_PREFIX || '/caipu',
      NEXT_TELEMETRY_DISABLED: '1'
    }
  });

  if (!existsSync(path.join(outDir, 'index.html'))) fail('构建结束但没有找到 out/index.html');
  /* GitHub Pages 走 Jekyll 会忽略 _next 目录，用 .nojekyll 关掉 */
  writeFileSync(path.join(outDir, '.nojekyll'), '');
  console.log(`[static-build] 静态产物目录：${outDir}`);
} catch (error) {
  console.error(`[static-build] ${error instanceof Error ? error.message : String(error)}`);
  exitCode = 1;
} finally {
  /* ---------- 4. 还原目录与中间件 ---------- */
  if (middlewareSrcMoved && existsSync(middlewareSrcBackup)) renameSync(middlewareSrcBackup, middlewareSrc);
  if (middlewareMoved && existsSync(middlewareBackup)) renameSync(middlewareBackup, middlewareFile);
  if (swapped) {
    if (existsSync(appDir)) renameSync(appDir, staticDir);
    renameSync(backupDir, appDir);
    console.log('[static-build] 页面目录已还原（app/ 服务端版本，static-app/ 静态版本）');
  } else if (existsSync(backupDir)) {
    renameSync(backupDir, appDir);
  }
}

process.exit(exitCode);
