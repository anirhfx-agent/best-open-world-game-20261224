// EMBERFALL VALLEY — program grader untuk entry best-open-world-game.
//
// Tugas file ini sempit dan disengaja begitu: menyalin game yang sudah jadi
// beserta screenshot-nya ke direktori output grader, lalu menulis
// dossier.json yang dibangun helper kit dari hasil salinan tersebut.
// Tidak ada logika permainan di sini; seluruh permainan hidup di
// game/index.html dan berjalan offline di browser pemain.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildDossier } from './vendor/makefun-game.ts';

// Direktori entry adalah folder tempat file ini berada, bukan cwd proses,
// supaya program tetap benar dari mana pun grader menjalankannya.
const entryDir = dirname(fileURLToPath(import.meta.url));

// Grader menunjuk folder hasil lewat MAKEFUN_OUTPUT_DIR; tanpa variabel itu
// dipakai /output, lokasi baku yang diharapkan harness.
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** Berhenti dengan pesan yang bisa dibaca manusia dan kode keluar 1. */
function fail(reason: string): never {
  console.error(`emberfall-valley: ${reason}`);
  process.exit(1);
}

// Halaman permainan adalah satu-satunya file yang wajib ada. Kalau ia
// hilang, entry ini tidak punya apa-apa untuk dinilai, jadi gagal di awal
// sebelum menyalin apa pun ke output.
const pagePath = join(entryDir, 'game', 'index.html');
if (!existsSync(pagePath)) {
  fail(`game/index.html tidak ditemukan di ${pagePath}`);
}

// Folder tujuan mungkin belum dibuat grader; recursive membuatnya aman
// baik saat folder belum ada maupun saat sudah ada.
mkdirSync(outputDir, { recursive: true });

// Salin permainan apa adanya: satu folder statis yang dibuka browser
// secara offline, tanpa langkah build dan tanpa jaringan.
cpSync(join(entryDir, 'game'), join(outputDir, 'game'), { recursive: true });

// Screenshot ikut disalin dengan nama aslinya; urutan nama menentukan
// gambar sampul yang pertama dilihat juri.
cpSync(join(entryDir, 'screenshots'), join(outputDir, 'screenshots'), {
  recursive: true,
});

// Dossier dibangun dari direktori output, bukan dari repo, karena di
// sanalah scorer membacanya kembali. Caps di bawah adalah batas gate
// bounty ini: teks dossier, jumlah dan ukuran screenshot, serta ukuran
// pohon game. buildDossier mengembalikan byte JSON kanonik, jadi byte
// itu ditulis langsung tanpa serialisasi ulang.
const dossierBytes = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, 'dossier.json'), dossierBytes);

console.log(
  `emberfall-valley: game/ dan screenshots/ tersalin ke ${outputDir}, ` +
    `dossier.json tertulis (${dossierBytes.length} byte).`,
);
