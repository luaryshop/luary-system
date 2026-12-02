#!/usr/bin/env node
// Monta a pasta dist/ só com o que vai ao ar (sem testes, scripts, backups, regras e guias).
// Cloudflare Pages: Build command = node scripts/build-site.mjs   |   Output directory = dist
import { cpSync, rmSync, mkdirSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = normalize(join(fileURLToPath(new URL(".", import.meta.url)), ".."));
const out = join(root, "dist");
const FILE_EXT = new Set([".html", ".js", ".css", ".xml", ".txt", ".webp", ".jpg", ".png", ".ico", ".svg", ".webmanifest"]);
const DIRS = ["public", "p"];                 // imagens do site e páginas de compartilhamento (pacote SEO)
const EXTRA = ["_headers", "_redirects"];     // configurações do Cloudflare Pages

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
let files = 0;
for (const name of readdirSync(root)) {
  const p = join(root, name);
  if (!statSync(p).isFile()) continue;
  if (FILE_EXT.has(extname(name)) || EXTRA.includes(name)) { cpSync(p, join(out, name)); files++; }
}
for (const d of DIRS) if (existsSync(join(root, d))) { cpSync(join(root, d), join(out, d), { recursive: true }); }
if (!existsSync(join(out, "index.html"))) { console.error("ERRO: index.html não foi copiado."); process.exit(1); }
const count = (dir) => readdirSync(dir, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? count(join(dir, e.name)) : 1), 0);
console.log(`dist/ pronto: ${count(out)} arquivo(s). Nada de tests/, scripts/, *.md, backups ou firestore.rules.`);
