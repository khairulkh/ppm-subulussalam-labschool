#!/usr/bin/env node
/* cek-repo.mjs — penjaga repo ramping & aman sebelum commit/push. Tanpa dependency.
   Pakai:
     node tools/cek-repo.mjs            cek semua file yang akan ikut di-push
     node tools/cek-repo.mjs --staged   cek file yang di-stage saja (dipakai pre-commit hook)
   Exit 0 = LULUS, 1 = GAGAL. */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const MAX_FILE = 1 * 1024 * 1024;        // 1 MB per file
const WARN_IMG = 500 * 1024;             // gambar > 500 KB = belum dikompres
const MAX_TOTAL = 100 * 1024 * 1024;     // 100 MB seluruh repo
const staged = process.argv.includes('--staged');
const root = process.cwd();

const masalah = [];
const peringatan = [];
const ok = [];

function git(args) {
  return execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
}
function daftarFile() {
  try {
    const out = staged
      ? git(['diff', '--cached', '--name-only', '--diff-filter=ACMR', '-z'])
      : git(['ls-files', '-c', '-o', '--exclude-standard', '-z']);
    return out.split('\0').filter(Boolean);
  } catch {
    // bukan repo git: telusuri manual
    const hasil = [];
    const lewati = new Set(['.git', 'node_modules', 'dist', '.astro']);
    (function jalan(dir) {
      for (const e of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
        if (lewati.has(e.name)) continue;
        const rel = dir ? `${dir}/${e.name}` : e.name;
        if (e.isDirectory()) jalan(rel); else hasil.push(rel);
      }
    })('');
    return hasil;
  }
}

const files = daftarFile().filter((f) => fs.existsSync(path.join(root, f)));
const ukuran = (f) => fs.statSync(path.join(root, f)).size;
const mb = (b) => (b / 1024 / 1024).toFixed(1) + ' MB';
const kb = (b) => Math.round(b / 1024) + ' KB';

// 1. .gitignore
if (!staged) {
  const gi = path.join(root, '.gitignore');
  if (!fs.existsSync(gi)) masalah.push('.gitignore tidak ada');
  else {
    const isi = fs.readFileSync(gi, 'utf8');
    const wajib = ['node_modules', 'dist', '.env'];
    const kurang = wajib.filter((w) => !isi.includes(w));
    if (kurang.length) masalah.push(`.gitignore belum memuat: ${kurang.join(', ')}`);
    else ok.push('.gitignore lengkap');
  }
}

// 2. path terlarang
const terlarang = [
  [/^(.*\/)?node_modules\//, 'node_modules'],
  [/^dist\//, 'dist/ (hasil build, dibuat GitHub Actions)'],
  [/^\.astro\//, '.astro/ (cache)'],
  [/(^|\/)\.env(\.|$)(?!example)/, '.env (rahasia)'],
  [/\.(log|bak|tmp)$/i, 'file log/backup/tmp'],
  [/(^|\/)(\.replica|kerja|riset|foto-mentah|capture)\//, 'bahan kerja (taruh di folder kerja\\, bukan repo)'],
  [/\.(psd|ai|fig|sketch|xd|indd|raw|cr2|nef|heic)$/i, 'file desain/foto mentah'],
  [/\.(mp4|mov|avi|mkv|wav)$/i, 'video/audio (unggah ke YouTube, lalu embed)'],
  [/\.(zip|rar|7z)$/i, 'arsip zip/rar'],
];
const kenaLarangan = [];
for (const f of files) for (const [re, alasan] of terlarang) if (re.test(f)) { kenaLarangan.push(`${f}  (${alasan})`); break; }
if (kenaLarangan.length) masalah.push(`File terlarang (${kenaLarangan.length}):\n      ` + kenaLarangan.slice(0, 15).join('\n      '));
else ok.push('tidak ada file terlarang');

// 3. ukuran per file
const besar = files.map((f) => [f, ukuran(f)]).filter(([, s]) => s > MAX_FILE).sort((a, b) => b[1] - a[1]);
if (besar.length) masalah.push(`File > 1 MB (${besar.length}), kompres dulu (optimize-images.mjs):\n      ` + besar.slice(0, 15).map(([f, s]) => `${mb(s)}  ${f}`).join('\n      '));
else ok.push('semua file <= 1 MB');

const gambarBerat = files.filter((f) => /\.(jpe?g|png|webp|avif|gif)$/i.test(f)).map((f) => [f, ukuran(f)]).filter(([, s]) => s > WARN_IMG && s <= MAX_FILE);
if (gambarBerat.length) peringatan.push(`Gambar > 500 KB (${gambarBerat.length}), sebaiknya dikompres ulang:\n      ` + gambarBerat.slice(0, 10).map(([f, s]) => `${kb(s)}  ${f}`).join('\n      '));

// 4. total
if (!staged) {
  const total = files.reduce((a, f) => a + ukuran(f), 0);
  if (total > MAX_TOTAL) masalah.push(`Total repo ${mb(total)} > 100 MB`);
  else ok.push(`total repo ${mb(total)} (batas 100 MB)`);
}

// 5. path lokal & rahasia di file teks
const teks = files.filter((f) => /\.(html?|css|js|mjs|cjs|ts|astro|md|mdx|json|ya?ml|txt|svg|xml)$/i.test(f) && ukuran(f) < 2 * 1024 * 1024);
const polaLokal = /([A-Za-z]:[\\/]+Users[\\/]|file:\/\/\/)/;
const polaRahasia = /(ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|sk-[A-Za-z0-9]{20,}|nvapi-[A-Za-z0-9_-]{20,}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY-----|tvly-[A-Za-z0-9]{20,})/;
const lokal = [], rahasia = [];
for (const f of teks) {
  if (f === 'tools/cek-repo.mjs') continue;
  const isi = fs.readFileSync(path.join(root, f), 'utf8');
  const baris = isi.split(/\r?\n/);
  baris.forEach((b, i) => {
    if (polaLokal.test(b)) lokal.push(`${f}:${i + 1}`);
    if (polaRahasia.test(b)) rahasia.push(`${f}:${i + 1}`);
  });
}
if (lokal.length) masalah.push(`Path lokal komputer di kode (tidak jalan di server/GitHub):\n      ` + lokal.slice(0, 10).join('\n      '));
else ok.push('tidak ada path lokal (C:\\Users...)');
if (rahasia.length) masalah.push(`KEMUNGKINAN RAHASIA/TOKEN di file (jangan di-push):\n      ` + rahasia.slice(0, 10).join('\n      '));
else ok.push('tidak ada token/rahasia terdeteksi');

// 6. workflow deploy
if (!staged) {
  if (!fs.existsSync(path.join(root, '.github/workflows/deploy.yml'))) masalah.push('.github/workflows/deploy.yml tidak ada');
  else ok.push('workflow deploy ada');
}

// laporan
console.log(`cek-repo ${staged ? '(staged)' : ''} — ${files.length} file diperiksa`);
for (const o of ok) console.log(`  OK     ${o}`);
for (const p of peringatan) console.log(`  AWAS   ${p}`);
for (const m of masalah) console.log(`  GAGAL  ${m}`);
console.log(masalah.length ? `HASIL: GAGAL (${masalah.length} masalah)` : 'HASIL: LULUS');
process.exit(masalah.length ? 1 : 0);
