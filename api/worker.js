// API konfirmasi kehadiran: Cloudflare Worker + D1 (binding DB, secret KUNCI_REKAP, var ASAL)
const balas = (isi, status, asal) => new Response(JSON.stringify(isi), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'access-control-allow-origin': asal, 'access-control-allow-headers': 'content-type', 'cache-control': 'no-store' } });
const sidik = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].slice(0, 8).map(b => b.toString(16).padStart(2, '0')).join('');
// tanda kutip di depan =,+,-,@ mencegah rumus berjalan saat CSV dibuka di Excel
const sel = v => { let t = String(v ?? ''); if (/^[=+\-@\t\r]/.test(t)) t = "'" + t; return `"${t.replace(/"/g, '""')}"`; };

export default {
  async fetch(req, env) {
    const asal = env.ASAL || '*', { pathname, searchParams } = new URL(req.url);
    if (req.method === 'OPTIONS') return balas(null, 200, asal);
    try {
      if (req.method === 'GET' && pathname === '/ucapan') {
        const { results } = await env.DB.prepare("SELECT nama, pesan FROM konfirmasi WHERE pesan <> '' ORDER BY id DESC LIMIT 200").all();
        return balas(results, 200, asal);
      }
      if (req.method === 'POST' && pathname === '/konfirmasi') {
        const teks = await req.text(); if (teks.length > 4000) return balas({ galat: 'terlalu panjang' }, 413, asal);
        let d; try { d = JSON.parse(teks); } catch { return balas({ galat: 'format salah' }, 400, asal); }
        if (d?.situs) return balas({ ok: true }, 200, asal); // jebakan bot
        const nama = String(d?.nama ?? '').trim().slice(0, 80), pesan = String(d?.pesan ?? '').trim().slice(0, 500), hadir = d?.hadir;
        if (!nama || !['ya', 'tidak'].includes(hadir)) return balas({ galat: 'data belum lengkap' }, 400, asal);
        const jumlah = hadir === 'ya' ? Math.min(5, Math.max(1, parseInt(d.jumlah) || 1)) : 0;
        const pengirim = await sidik((req.headers.get('cf-connecting-ip') || '') + (env.KUNCI_REKAP || ''));
        const n = await env.DB.prepare("SELECT COUNT(*) AS n FROM konfirmasi WHERE pengirim = ? AND waktu > datetime('now','-10 minutes')").bind(pengirim).first('n');
        if (n >= 8) return balas({ galat: 'terlalu sering' }, 429, asal);
        await env.DB.prepare('INSERT INTO konfirmasi (nama, hadir, jumlah, pesan, pengirim) VALUES (?,?,?,?,?)').bind(nama, hadir, jumlah, pesan, pengirim).run();
        return balas({ ok: true }, 201, asal);
      }
      if (req.method === 'GET' && pathname === '/rekap') {
        if (!env.KUNCI_REKAP || searchParams.get('kunci') !== env.KUNCI_REKAP) return balas({ galat: 'kunci salah' }, 403, asal);
        const { results } = await env.DB.prepare('SELECT waktu, nama, hadir, jumlah, pesan FROM konfirmasi ORDER BY id').all();
        return new Response('\ufeff' + [['waktu (UTC)', 'nama', 'hadir', 'jumlah', 'pesan'], ...results.map(Object.values)].map(b => b.map(sel).join(',')).join('\r\n'), { headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': 'attachment; filename="rekap-tamu.csv"' } });
      }
      return balas({ galat: 'tidak ditemukan' }, 404, asal);
    } catch (e) { console.error(e); return balas({ galat: 'gangguan server' }, 500, asal); }
  },
};
