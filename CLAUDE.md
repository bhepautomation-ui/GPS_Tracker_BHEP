# CLAUDE.md — Aturan Project GPS Tracker

> [!important] Baca ini di AWAL setiap sesi
> File ini adalah **kontrak kerja** antara kamu (Claude) dan project ini.
> Sebelum melakukan apa pun, jalankan **Protokol Mulai Sesi** di bawah.

---

## 1. Tentang Project

- **Nama:** GPS Tracker Project
- **Root:** `/Volumes/DATA/GPS TRACKER PROJECT`
- **Deskripsi:** _(diisi seiring project berkembang — lihat [[Project-Overview]])_
- **Status:** Fresh start (2026-07-04)

---

## 2. Sistem Konteks — Obsidian + Graph (WAJIB)

Project ini memakai **Obsidian vault** di folder `knowledge/` sebagai *otak jangka panjang*.
Tujuannya: **konteks tidak pernah hilang antar sesi**. Semua keputusan, arsitektur,
progress, dan istilah dicatat sebagai note yang saling terhubung lewat `[[wikilink]]`
sehingga membentuk **graph pengetahuan** (buka Graph View di Obsidian untuk melihatnya).

### Struktur vault
```
knowledge/
├── 00-INDEX.md          ← peta pusat (Map of Content) = hub graph
├── Project-Overview.md  ← apa & kenapa
├── Architecture.md      ← bagaimana sistem dibangun
├── Glossary.md          ← istilah domain
├── Context/
│   └── Current-State.md ← SNAPSHOT kondisi terkini (sumber kebenaran)
├── Decisions/           ← ADR (Architecture Decision Records)
├── Sessions/            ← log per sesi (jejak kronologis)
└── Components/          ← catatan per komponen/modul
```

### Aturan graph
- Setiap kali menyebut konsep/komponen/keputusan yang punya note → tulis sebagai `[[Nama-Note]]`.
- Jangan bikin note yatim (orphan). Setiap note baru harus di-link dari `[[00-INDEX]]`
  atau dari note terkait.
- `[[Link]]` ke note yang belum ada = **boleh** — itu penanda note yang perlu dibuat nanti.

---

> [!tip] Otomasi via hook (`.claude/settings.local.json`)
> - **Baca otomatis di awal:** hook `SessionStart` (`.claude/hooks/session-start.sh`)
>   meng-inject isi `Current-State.md` + `00-INDEX.md` ke context tiap sesi mulai.
> - **Pengingat tulis di akhir:** hook `Stop` (`.claude/hooks/stop-reminder.sh`)
>   memunculkan pengingat bila `Current-State.md` belum diupdate >25 menit.
>   Menulis snapshot tetap tugasku (butuh penilaian) — hook hanya menjamin baca-otomatis
>   & mengingatkan, karena harness tidak bisa "menulis ringkasan bermakna" sendiri.

## 3. Protokol Mulai Sesi (jalankan SELALU di awal)

1. Baca `knowledge/00-INDEX.md` → orientasi. _(sudah auto-inject via hook SessionStart)_
2. Baca `knowledge/Context/Current-State.md` → tahu posisi terakhir & langkah berikutnya.
3. Lihat 1–2 entri terbaru di `knowledge/Sessions/` bila perlu detail kronologis.
4. Baru mulai bekerja.

## 4. Protokol Selama Sesi

- Ambil keputusan arsitektur/teknologi → catat sebagai ADR baru di `knowledge/Decisions/`
  (pakai `Decisions/_ADR-template.md`).
- Bikin/ubah komponen penting → update/buat note di `knowledge/Components/`.
- Selalu hubungkan note dengan `[[wikilink]]`.

## 5. Protokol Akhir Sesi (jalankan SELALU sebelum selesai)

1. Buat entri log baru di `knowledge/Sessions/` (format: `YYYY-MM-DD-topik.md`).
2. Update `knowledge/Context/Current-State.md`:
   - Apa yang sudah selesai
   - Apa yang sedang berjalan
   - **Next step** yang jelas untuk sesi berikutnya
3. Update `knowledge/00-INDEX.md` bila ada note baru.

---

## 6. Aturan Teknis & Desain

- **UI/UX:** gunakan skill [`ui-ux-pro-max`] untuk semua kerja desain/frontend
  (styles, palette, typography, aksesibilitas). Jangan pakai estetika "AI generik".
- **Obsidian notes:** gunakan skill [`obsidian-markdown`] (wikilink, callout, frontmatter),
  [`obsidian-cli`] untuk operasi vault, [`json-canvas`] untuk diagram visual `.canvas`,
  [`obsidian-bases`] untuk view database `.base`.
- **Bahasa:** komunikasi & catatan dalam Bahasa Indonesia. Kode & identifier dalam Inggris.
- **Commit/push:** hanya bila diminta user.

---

## 7. Prinsip Kerja

- Jujur soal status: kalau gagal/skip, katakan apa adanya.
- Konfirmasi dulu untuk aksi yang sulit di-undo.
- Bertindak saat sudah cukup info; jangan bertanya untuk hal yang punya default jelas.
