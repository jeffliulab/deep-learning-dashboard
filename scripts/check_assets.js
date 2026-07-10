#!/usr/bin/env node
/* ============================================================================
 * check_assets.js — 报告里引用的图片资产校验（每轮精修后跑一次）
 *   用法: node scripts/check_assets.js
 *
 * 校验三件事：
 *   1. content/views.js 在浏览器全局作用域下能求值（DLNet / 各 cfg 函数都能解析）
 *   2. 每个 <img src="assets/media/…"> 的文件真实存在
 *   3. 每个 <img> 写的 width/height 与 PNG 文件头里的**实测**宽高一致
 *
 * 为什么必须校验第 3 条：不写或写错尺寸，图片加载完会把下方内容顶移，
 * 长报告的右侧目录跳转会落空、页面加载会跳版。人肉核对 48 张图不现实。
 * ==========================================================================*/
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.join(__dirname, "..");
const MEDIA = path.join(ROOT, "assets", "media");

/* PNG 文件头：8 字节签名 + 4 字节长度 + "IHDR" + 宽(4) + 高(4) */
function pngSize(file) {
  const fd = fs.openSync(file, "r");
  const buf = Buffer.alloc(24);
  fs.readSync(fd, buf, 0, 24, 0);
  fs.closeSync(fd);
  if (buf.toString("ascii", 12, 16) !== "IHDR") return null;
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

let fails = 0;
const fail = (m) => { fails++; console.error("  ✘ " + m); };
const ok = (m) => console.log("  ✔ " + m);

/* ---------- 1. 在一个模拟浏览器全局的沙箱里求值 ---------- */
const sandbox = { console };
sandbox.window = sandbox;
vm.createContext(sandbox);
/* net-diagram.js 仅在有神经网络架构图的站点存在，故按存在与否加载 */
const bootFiles = ["data/manifest.js", "assets/net-diagram.js", "content/views.js"]
  .filter((f) => fs.existsSync(path.join(ROOT, f)));
for (const f of bootFiles) {
  try {
    vm.runInContext(fs.readFileSync(path.join(ROOT, f), "utf8"), sandbox, { filename: f });
  } catch (e) {
    console.error("求值 " + f + " 失败: " + e.message);
    process.exit(1);
  }
}
const C = sandbox.DL_CONTENT || {};
const keys = Object.keys(C);
if (!keys.length) { console.error("未找到任何内容块"); process.exit(1); }
ok(`views.js 求值通过，共 ${keys.length} 个内容块`);

/* ---------- 2 & 3. 逐块校验图片 ---------- */
const imgRe = /<img src="assets\/media\/([^"]+)" width="(\d+)" height="(\d+)"/g;
let nImg = 0;
const seen = new Set();
for (const key of keys) {
  const html = C[key];
  let m;
  while ((m = imgRe.exec(html)) !== null) {
    nImg++;
    const [, rel, w, h] = m;
    seen.add(rel);
    const file = path.join(MEDIA, rel);
    if (!fs.existsSync(file)) { fail(`[${key}] 图片不存在: ${rel}`); continue; }
    const real = pngSize(file);
    if (!real) { fail(`[${key}] 不是合法 PNG: ${rel}`); continue; }
    if (real.width !== Number(w) || real.height !== Number(h)) {
      fail(`[${key}] ${rel} 尺寸写的是 ${w}×${h}，实测 ${real.width}×${real.height}`);
    }
  }
}
if (!fails) ok(`${nImg} 处 <img> 的路径与实测宽高全部一致`);

/* ---------- 4. manifest 与内容块的双向一致性 ----------
 * done/running 的实验必须有内容块（否则站上是可点但空白的断链）；
 * 有内容块的实验必须在 manifest 里（否则永远没有入口）。 */
const tree = sandbox.DL_TREE || { tasks: [] };
const manifestKeys = new Set();
for (const t of tree.tasks || []) {
  for (const g of t.groups || []) {
    for (const e of g.items || []) {
      const key = t.id + "/" + e.id;
      manifestKeys.add(key);
      const linkable = e.status === "done" || e.status === "running";
      if (linkable && !C[key]) fail(`manifest 里 ${key} 状态为 ${e.status}，却没有对应的内容块（站上会是空白页）`);
      if (!linkable && C[key]) fail(`${key} 已有内容块，但 manifest 状态是 ${e.status}（读者点不进去）`);
    }
  }
}
for (const key of keys) if (!manifestKeys.has(key)) fail(`内容块 ${key} 不在 manifest 里，站上没有入口`);
if (!fails) ok(`manifest 与 ${keys.length} 个内容块双向一致`);

/* ---------- 5. 反向检查：assets/media 下有没有从未被引用的图 ---------- */
function walk(dir, base) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, base);
    else if (e.name.endsWith(".png")) {
      const rel = path.relative(base, p);
      if (!seen.has(rel)) console.warn("  ⚠ 未被任何报告引用: " + rel);
    }
  }
}
if (fs.existsSync(MEDIA)) walk(MEDIA, MEDIA);

console.log(fails ? `\n共 ${fails} 处问题` : "\n全部通过");
process.exit(fails ? 1 : 0);
