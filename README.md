# Undangan-Quin-Sudaisi

Website undangan pernikahan Sudaisi & Quin. Rabu, 5 Mei 2027, akad 08.00 dan resepsi 11.00–14.00 WIB, Villa Joglo Ageng Guci.

## Isi folder

| Folder | Isi |
| --- | --- |
| `site/` | Website (HTML, CSS, JavaScript biasa, tanpa proses build) |
| `api/` | Penyimpanan konfirmasi tamu: Cloudflare Worker dan skema D1. Sudah terpasang dengan nama `undangan-quin-sudaisi` |
| `raw/` | Ilustrasi asli ukuran penuh |
| `tools/` | Skrip pengolah gambar dan pemeriksaan tampilan |

## Melihat di komputer

```sh
cd site && python3 -m http.server 8123
```

Buka `http://localhost:8123/?to=Nama+Tamu`. Nama setelah `?to=` tampil di sampul dan terisi di formulir.

## Mengubah data

- Nama, tanggal, tempat, dan teks: `site/index.html`
- Tanggal di kalender dan hitung mundur: `HARI` di `site/undangan.js` (bulan dihitung dari 0, jadi Mei = 4)
- Musik: ganti `site/musik/lagu.mp3`. Lagu dipakai dengan izin lisan pembuatnya. Jika file tidak ada, gamelan bawaan yang berbunyi
- Gambar: ganti file di `raw/`, lalu jalankan `python3 tools/assets.py` (butuh Pillow)

## Memasang ulang konfirmasi tamu

1. Buat database D1 dan jalankan `api/schema.sql`.
2. Pasang `api/worker.js` sebagai Worker dengan binding `DB`, secret `KUNCI_REKAP`, dan variabel `ASAL` berisi alamat website.
3. Isi `API` di `site/undangan.js` dengan alamat Worker.

Selama `API` kosong, formulir memberi tahu tamu bahwa konfirmasi belum terkirim. Rekap tamu (CSV) diunduh dari `/rekap?kunci=...`. Jangan simpan kuncinya di repo ini.
