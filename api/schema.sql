CREATE TABLE IF NOT EXISTS konfirmasi (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nama TEXT NOT NULL, hadir TEXT NOT NULL, jumlah INTEGER NOT NULL DEFAULT 0, pesan TEXT NOT NULL DEFAULT '',
  pengirim TEXT NOT NULL, waktu TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS konfirmasi_pengirim ON konfirmasi (pengirim, waktu);
