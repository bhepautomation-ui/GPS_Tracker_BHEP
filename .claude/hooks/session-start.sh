#!/usr/bin/env bash
# SessionStart hook — auto-baca konteks Obsidian ke dalam context tiap awal sesi.
# stdout hook ini diinjeksikan ke context Claude.
ROOT="/Volumes/DATA/GPS TRACKER PROJECT"

echo "=== KONTEKS SESI (auto-loaded dari Obsidian vault) ==="
echo
echo "### knowledge/Context/Current-State.md"
cat "$ROOT/knowledge/Context/Current-State.md" 2>/dev/null || echo "(Current-State.md tidak ditemukan)"
echo
echo "### knowledge/00-INDEX.md"
cat "$ROOT/knowledge/00-INDEX.md" 2>/dev/null || echo "(00-INDEX.md tidak ditemukan)"
echo
echo "=== PROTOKOL AKHIR SESI (WAJIB sebelum sesi berakhir) ==="
echo "1. Update knowledge/Context/Current-State.md (Sudah selesai / Sedang berjalan / Next step)."
echo "2. Tambah log baru di knowledge/Sessions/YYYY-MM-DD-topik.md, hubungkan dgn [[wikilink]]."
echo "3. Bila dokumen berubah signifikan, jalankan: /graphify . --update"
