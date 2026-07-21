#!/usr/bin/env bash
# Stop hook — pengingat menulis di akhir sesi.
# Muncul sebagai systemMessage (loop-safe, tidak membangunkan model) HANYA bila
# Current-State.md belum diperbarui > 25 menit — proxy untuk "sesi hampir berakhir
# tanpa update". Begitu file diupdate, pengingat otomatis senyap.
f="/Volumes/DATA/GPS TRACKER PROJECT/knowledge/Context/Current-State.md"
if [ -f "$f" ] && [ -n "$(find "$f" -mmin +25 2>/dev/null)" ]; then
  printf '%s' '{"systemMessage":"📝 Pengingat konteks: knowledge/Context/Current-State.md belum diupdate >25 menit. Sebelum sesi berakhir, update Current-State.md + tambah log di knowledge/Sessions/ (lalu /graphify . --update bila perlu)."}'
fi
