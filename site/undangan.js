{
// Alamat API konfirmasi. Selama kosong, formulir memberi tahu bahwa konfirmasi belum dibuka.
const API = 'https://undangan-quin-sudaisi.abdurrahmansudais953.workers.dev';
const $ = q => document.querySelector(q), $$ = q => [...document.querySelectorAll(q)];
const tenang = matchMedia('(prefers-reduced-motion:reduce)').matches;
const jepit = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

// Nama tamu dari tautan ?to=Nama
const tamu = (new URLSearchParams(location.search).get('to') || '').trim().slice(0, 80);
if (tamu) { $('#tamu').textContent = tamu; $('#nama').value = tamu; }

/* ---------- Kelopak teratai (sampul dan penutup) ---------- */
const RASIO_KELOPAK = 1.9162;
function susunKelopak(wadah) {
  const W = wadah.clientWidth, H = wadah.clientHeight, s = Math.min(W, H * .56), kel = [];
  wadah.innerHTML = '<div class="alas"></div>';
  const tambah = (x, y, w, sudut, baris, gambar) => {
    const im = new Image(); im.src = `img/${gambar}.webp`; im.alt = '';
    const h = w * RASIO_KELOPAK;
    Object.assign(im.style, { left: x - w / 2 + 'px', top: y + 'px', width: w + 'px', height: h + 'px',
      transformOrigin: `${W / 2 - x + w / 2}px ${H * 1.08 - y}px`, transform: `rotate(${sudut}deg)` });
    wadah.append(im); kel.push({ im, x: x - W / 2, sudut, baris });
  };
  const w = s * .56, jarak = w * .8;
  for (let r = -1; r < 7; r++) {
    const n = Math.ceil(W / jarak / 2) + 1, geser = r % 2 ? .5 : 0;
    // dari tepi ke tengah, agar kelopak tengah selalu paling depan
    for (let i = n; i >= 0; i--) for (const t of i + geser ? [-1, 1] : [1])
      tambah(W / 2 + t * (i + geser) * jarak, H * (-.13 + r * .125) + Math.abs(i + geser) * s * .05, w, 0, r, r < 2 ? 'kelopak3' : r < 5 ? 'kelopak2' : 'kelopak');
  }
  const b = Math.min(s * 1.06, H * .64);
  for (const t of [-1, 1]) tambah(W / 2 + t * b * .52, H * .36, b * .85, t * 5, 7, 'kelopak');
  tambah(W / 2, H * .29, b, 0, 8, 'kelopak-depan');
  return kel;
}
function gerakKelopak(kel, W, H, membuka) {
  return Promise.all(kel.map((k, i) => {
    const arah = Math.abs(k.x) < 4 ? (i % 2 ? 1 : -1) : Math.sign(k.x), depan = k.baris === 8;
    const tutup = { transform: `translateY(0) rotate(${k.sudut}deg) scale(1)` };
    const buka = depan ? { transform: `translateY(${H * .95}px) rotate(0deg) scale(1.25)` }
      : { transform: `translateY(${H * .12}px) rotate(${arah * (78 + Math.abs(k.x) / W * 50)}deg) scale(1.7)` };
    const d = (membuka ? 8 - k.baris : k.baris) * 95;
    return k.im.animate(membuka ? [tutup, buka] : [buka, tutup], { duration: 2300, delay: d, fill: 'both', easing: membuka ? 'cubic-bezier(.6,.02,.35,1)' : 'cubic-bezier(.2,.7,.2,1)' }).finished;
  }));
}

/* ---------- Panggung: lapisan dengan kedalaman ---------- */
const adegan = $('#adegan'), panggung = $('#panggung');
// w: lebar (x s) | x: titik tengah (x s dari tengah) atau tepi 'L'/'R' | y: tepi bawah (x H) | d: jarak dari kamera
const RASIO = { latar: 1.7778, 'latar-lebar': 0.6667, pendopo: 0.9662, kamboja: 1.0227, perahu: 0.6209, teratai: 0.9608, bunga: 0.9978, melati: 0.6458, bangau: 1.288 };
const LAPIS = [
  { n: 'latar', d: 60 },
  { n: 'pendopo', d: 10, x: 0, pantul: 1 },
  { n: 'kamboja', d: 9, w: .8, x: -.56, y: .715, L: { x: -.84, w: .92 } },
  { n: 'kamboja', d: 9, w: .8, x: .56, y: .715, balik: 1, L: { x: .84, w: .92 } },
  { n: 'pendopo', d: 10, x: 0, utama: 1 },
  { n: 'dalam', d: 10 },
  { n: 'pintu', d: 10 },
  { n: 'bangau', d: 14, w: .16, x: 0, y: .53, terbang: 1, balik: 1 },
  { n: 'perahu', d: 6.6, w: .46, x: .1, y: .815, apung: 1 },
  { n: 'teratai', d: 5.4, w: .3, x: -.33, y: .88, L: { x: -.6, w: .4 } },
  { n: 'teratai', d: 5, w: .34, x: .36, y: .91, balik: 1, L: { x: .62, w: .44 } },
  { n: 'bunga', d: 3.2, w: .66, x: 'L', y: 1.012, L: { w: .95 } },
  { n: 'bunga', d: 3.2, w: .66, x: 'R', y: 1.012, balik: 1, L: { w: .95 } },
  { n: 'melati', d: 3, atas: 1 },
];
// letak gebyok di dalam gambar pendopo, dan lubang pintu di dalam gebyok (pecahan lebar/tinggi)
const GEBYOK = { x: .3692, y: .4501, w: .2626 }, LUBANG = { x: 268 / 1024, y: 294 / 1280, w: 490 / 1024, h: 986 / 1280 };
// untai melati: [tengah x, atas y] pada gambar selebar 1528
const UNTAI = [[119, 286], [193, 316], [248.5, 278], [302, 294]].map(([x, y], i) => { const g = new Image(); g.src = `img/untai${i + 1}.webp`; return { x, y, g }; });
// panjang gulir (x tinggi layar) dari judul sampai berada di dalam, lalu jeda menikmati ruangan
const MASUK = 2.3, JEDA = .35;
let W, H, s, lebar, pusatY, lubang, kAkhir, roncean;
function bangun() {
  W = panggung.clientWidth; H = panggung.clientHeight; s = Math.min(W, H * .56); lebar = W > H;
  adegan.textContent = '';
  const pantai = H * .62, lp = Math.min(s * .78, H * .295 / RASIO.pendopo), bp = H * (lebar ? .71 : .685);
  const pt = bp - lp * RASIO.pendopo, gw = lp * GEBYOK.w, gx = W / 2 - lp / 2 + lp * GEBYOK.x, gy = pt + lp * RASIO.pendopo * GEBYOK.y;
  lubang = { w: gw * LUBANG.w, h: gw * 1.25 * LUBANG.h, x: gx + gw * (LUBANG.x + LUBANG.w / 2), y: gy + gw * 1.25 * (LUBANG.y + LUBANG.h / 2) };
  pusatY = lubang.y;
  kAkhir = 1.08 * Math.max(W / lubang.w, 2 * Math.max(pusatY, H - pusatY) / lubang.h);
  $('#lorong').style.height = tenang ? '60svh' : (MASUK + JEDA) * H + 'px';
  for (const a of LAPIS) {
    const o = { ...a, ...(lebar ? a.L : 0) };
    const img = new Image(); img.alt = '';
    let w, h, l, t, el = img;
    if (o.n === 'dalam') { // ruang dalam, terlihat lewat lubang pintu
      const n = lebar ? 'dalam-lebar' : 'dalam', r = lebar ? .6667 : 1.7778; w = Math.max(W, H / r); h = w * r; l = (W - w) / 2; t = 0;
      el = document.createElement('div'); el.className = 'dalam';
      el.innerHTML = `<div style="left:${l}px;width:${w}px;height:${h}px"><img class="nanti" src="img/${n}.webp" alt=""><span class="lentera" style="left:50%;top:${lebar ? 29 : 31}%;width:${lebar ? 42 : 90}%"></span></div><i></i>`;
      w = W; h = H; l = 0;
    } else if (o.n === 'pintu') { // gebyok resolusi besar, menggantikan pintu kecil saat kamera mendekat
      w = Math.min(1024, Math.max(620, W)); h = w * 1.25; l = gx + gw / 2 - w / 2; t = gy + gw * .625 - h / 2; a.dasar = gw / w;
      el = document.createElement('div'); el.className = 'pintu'; el.style.perspective = w * 1.5 + 'px';
      el.innerHTML = '<div class="daun"></div><div class="daun kanan"></div><img class="nanti" src="img/gebyok.webp" alt="">';
    } else if (o.n === 'latar') {
      const n = lebar ? 'latar-lebar' : 'latar', f = lebar ? .575 : .513;
      h = Math.max(pantai / f, (H - pantai) / (1 - f), W / (1 / RASIO[n])) * 1.05; w = h / RASIO[n]; h = w * RASIO[n];
      l = (W - w) / 2; t = pantai - h * f; img.src = `img/${n}.webp`;
    } else {
      img.src = `img/${o.n}.webp`;
      w = o.n === 'pendopo' ? lp : o.w * s; h = w * RASIO[o.n];
      if (o.atas) { // rangkaian bunga diulang sepanjang lebar layar; untai melatinya digambar di kanvas agar bisa berayun
        const n = Math.max(1, Math.round(W / (s * 1.08))), u = W / n / 1528, dpr = Math.min(2, devicePixelRatio || 1), kv = document.createElement('canvas');
        w = W; h = u * 1010; l = 0; t = -u * 12; kv.width = W * dpr; kv.height = h * dpr; kv.style.cssText = 'width:100%;height:100%'; img.src = 'img/bunga-atas.webp';
        el = document.createElement('div'); el.append(kv); roncean = { pena: kv.getContext('2d'), n, u, dpr };
        for (let i = 0; i < n; i++) { const c = img.cloneNode(); c.style.cssText = `position:absolute;left:${i * W / n - .5}px;top:0;width:${W / n + 1}px;height:auto`; el.append(c); }
      } else {
        const b = o.n === 'pendopo' ? bp : o.y * H;
        l = o.x === 'L' ? -s * .05 : o.x === 'R' ? W - w + s * .05 : W / 2 + o.x * s - w / 2; t = b - h;
        if (o.pantul) { t = b - h * .02; h *= .62; img.className = 'pantul'; img.style.opacity = .3; }
        if (o.utama) { el = document.createElement('div'); el.append(img); el.insertAdjacentHTML('beforeend', '<span class="lentera" style="left:24.5%;top:56%"></span><span class="lentera" style="left:75.5%;top:56%;animation-delay:-1.7s"></span>'); }
      }
    }
    Object.assign(el.style, { width: w + 'px', height: h + 'px' });
    adegan.append(el);
    Object.assign(a, { el, l, t, cx: l + w / 2 - W / 2, cy: t + h / 2 - pusatY, W: w, sx: o.balik ? -1 : 1, sy: o.pantul ? -1 : 1 });
  }
}
// Tiap untai berayun seperti rantai: makin ke bawah makin lebar dan sedikit tertinggal; untai panjang berayun lebih pelan.
function ayun(T) {
  const { pena: p, n, u, dpr } = roncean, RUAS = 14;
  p.setTransform(1, 0, 0, 1, 0, 0); p.clearRect(0, 0, p.canvas.width, p.canvas.height);
  for (let i = 0; i < n; i++) for (const sisi of [1, -1]) UNTAI.forEach(({ x, y, g }, j) => {
    if (!g.naturalWidth) return;
    const f = i * 1.7 + j * .55 + (sisi < 0 ? .9 : 0), pjg = g.naturalHeight, w = 2 * Math.PI / (2.1 + 1.9 * pjg / 704), angin = .17 * (.65 + .35 * Math.sin(T * .37 + i + sisi));
    const r = pjg / RUAS, pusat = (i + .5) * 1528 - sisi * 764 + sisi * x; let px = pusat * u, py = y * u;
    for (let k = 0; k < RUAS; k++) {
      const v = k / RUAS, sdt = T ? angin * (.35 + .85 * v) * Math.sin(w * T + f - v * .8) + .018 * v * Math.sin(T * 2.3 + f * 2) : 0;
      const c = Math.cos(sdt) * u * dpr, sn = Math.sin(sdt) * u * dpr;
      p.setTransform(c, sn, -sn, c, px * dpr, py * dpr);
      p.drawImage(g, 0, k * r, g.naturalWidth, Math.min(r + 1.5, pjg - k * r), -g.naturalWidth / 2, 0, g.naturalWidth, Math.min(r + 1.5, pjg - k * r));
      px -= Math.sin(sdt) * r * u; py += Math.cos(sdt) * r * u;
    }
  });
}
let pintuBuka = 0, pintuLalu = 0;
const kamera = { c: tenang ? 0 : 5.2, geser: tenang ? 0 : 1 };
let arahX = 0, arahXh = 0;
function gambar(ms) {
  const q = tenang ? 0 : jepit(scrollY / (H * MASUK)), T = tenang ? 0 : ms / 1000;
  // kamera maju sampai pintu memenuhi layar, melambat saat pintu membuka, lalu masuk
  const kDekat = Math.min(kAkhir * .5, .74 * W / lubang.w, .8 * H / lubang.h), halus = v => v * v * (3 - 2 * v), ln = Math.log;
  const kPintu = Math.exp(q < .62 ? ln(kDekat) * halus(jepit(q / .46)) + .12 * jepit((q - .3) / .32) : ln(kDekat) + .12 + (ln(kAkhir) - ln(kDekat) - .12) * halus((q - .62) / .38));
  const maju = q > 0 ? Math.max(kamera.c, 10 * (1 - 1 / kPintu)) : kamera.c;
  // pintu membuka sendiri begitu kamera sampai di depannya
  const dt = Math.min(.05, (ms - pintuLalu) / 1000); pintuLalu = ms;
  pintuBuka = jepit(pintuBuka + (q > .4 ? dt / 1.9 : -dt / 1.2));
  const bukaan = tenang ? +(scrollY > H * .35) : Math.max(halus(pintuBuka), jepit((q - .5) / .14)), penuh = jepit((q - .97) / .03) === 1 || (tenang && bukaan === 1);
  arahXh += (arahX - arahXh) * .05;
  for (const a of LAPIS) {
    const j = a.d - maju, k = a.d / j;
    if (a.n === 'dalam') {
      a.el.style.visibility = bukaan > 0 ? 'visible' : 'hidden'; if (!bukaan) continue;
      const lw = lubang.w * k / 2, lh = lubang.h * k / 2, f = Math.max(lw * 2 / W, lh * 2 / H), m = penuh ? 1 : Math.min(1, f) ** 2, z = penuh ? 1.05 : Math.max(1.05 * Math.min(1, f) ** .55, f < 1 ? f * 1.04 : 1.05);
      const geser = -(kamera.geser * s * 2.6 + arahXh * s * .16) / j * (penuh ? 0 : 1), px = lubang.x + geser, py = lubang.y;
      a.el.style.clipPath = penuh ? 'none' : `inset(${Math.max(0, py - lh)}px ${Math.max(0, W - px - lw)}px ${Math.max(0, H - py - lh)}px ${Math.max(0, px - lw)}px)`;
      a.el.firstChild.style.transform = `translate(${(px - W / 2) * (1 - m)}px,${(py - H / 2) * (1 - m)}px) scale(${z})`;
      a.el.lastChild.style.opacity = .6 * (1 - bukaan); continue;
    }
    if (penuh || (a.terbang && q > .16) || (a.n === 'pintu' && k < 1.4) || j < .2 || (k > 9 && !a.utama && a.n !== 'pintu')) { a.el.style.visibility = 'hidden'; continue; }
    let x = a.cx * k - a.cx - (kamera.geser * s * 2.6 + arahXh * s * .16) / j, y = a.cy * k - a.cy, r = 0, sx = a.sx, sy = a.sy;
    if (a.apung) { x += Math.sin(T * .22) * s * .03; y += Math.sin(T * 1.1) * 1.8 * k; r = Math.sin(T * .8) * .9; }
    if (a.terbang) { const f = (T * .045 + .15) % 1; x += (f - .5) * (W + s * .4); y += Math.sin(T * .9) * 7 - f * H * .03; sy = 1 + Math.sin(T * 4.5) * .1; }
    if (a.atas && !(tenang && roncean.sudah)) { ayun(T); roncean.sudah = UNTAI.every(u => u.g.naturalWidth); }
    let b = 1;
    if (a.n === 'pintu') { b = a.dasar; const [ki, ka] = a.el.children; ki.style.transform = `rotateY(${bukaan * 100}deg)`; ka.style.transform = `rotateY(${-bukaan * 100}deg)`; a.el.style.setProperty('--b', bukaan); }
    a.el.style.visibility = 'visible';
    a.el.style.opacity = a.n === 'pintu' ? jepit((k - 1.4) / .8) : a.utama ? 1 : a.terbang ? 1 - q / .16 : k > 5 ? (9 - k) / 4 : a.pantul ? .3 : 1;
    a.el.style.transform = `translate3d(${a.l + x}px,${a.t + y}px,0) rotate(${r}deg) scale(${k * sx * b},${k * sy * b})`;
  }
  $('#judul').style.opacity = tenang ? 1 - bukaan : jepit(1 - q * 7);
  $('#gulir').style.opacity = tenang ? 1 - bukaan : jepit(1 - q * 12);
  $('#selubung').style.opacity = jepit((scrollY - $('#lorong').offsetHeight) / (H * .55));
  return penuh;
}

/* ---------- Kelopak jatuh ---------- */
const kanvas = $('#jatuh'), pena = kanvas.getContext('2d'), helai = new Image(); helai.src = 'img/helai.webp';
const jatuh = Array.from({ length: 16 }, () => ({ x: Math.random(), y: Math.random(), v: .035 + Math.random() * .05, u: 6 + Math.random() * 10, f: Math.random() * 7 }));
let lalu = 0;
function hujan(ms) {
  const dt = Math.min(.05, (ms - lalu) / 1000); lalu = ms;
  pena.clearRect(0, 0, W, H); if (!helai.naturalWidth) return;
  for (const p of jatuh) {
    p.y += p.v * dt; if (p.y > 1.05) { p.y = -.05; p.x = Math.random(); }
    const x = (p.x + Math.sin(ms / 1900 + p.f) * .05) * W;
    pena.save(); pena.translate(x, p.y * H); pena.rotate(ms / 1700 + p.f); pena.scale(1, .45 + .4 * Math.sin(ms / 800 + p.f)); pena.globalAlpha = .85;
    pena.drawImage(helai, -p.u / 2, -p.u * .8, p.u, p.u * 1.6); pena.restore();
  }
}
let jalan = 0;
function bingkai(ms) {
  jalan = 0; if (document.hidden || scrollY > $('#jalan').offsetHeight) return;
  const penuh = gambar(ms); if (tenang) return;
  kanvas.style.visibility = penuh ? 'hidden' : 'visible';
  if (!penuh) { hujan(ms); minta(); } // di dalam ruangan tidak ada yang perlu digambar ulang sampai digulir lagi
}
function minta() { if (!jalan) jalan = requestAnimationFrame(bingkai); }
addEventListener('scroll', minta, { passive: true });
document.addEventListener('visibilitychange', minta);
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') arahX = e.clientX / W - .5; }, { passive: true });

/* ---------- Judul muncul huruf demi huruf ---------- */
$$('[data-huruf]').forEach((el, b) => {
  const teks = el.textContent; el.textContent = '';
  if (el.tagName === 'P') el.setAttribute('aria-label', teks), el.setAttribute('role', 'text');
  teks.split(' ').forEach((kata, i) => {
    if (i) el.append(' ');
    const g = document.createElement('span'); g.style.whiteSpace = 'nowrap'; g.setAttribute('aria-hidden', 'true');
    for (const h of kata) { const c = document.createElement('s'); c.textContent = h; c.style.transitionDelay = b * 260 + Math.random() * 900 + 'ms'; g.append(c); }
    el.append(g);
  });
});

/* ---------- Musik: gamelan sederhana yang disintesis di peramban ---------- */
// Isi berkas (misal 'musik/lagu.mp3', sudah dipotong di bagian yang diinginkan) untuk memakai rekaman; lagu diulang terus.
// Selama kosong, atau bila berkas gagal dimuat, yang dimainkan gamelan sintesis di bawah.
const LAGU = { berkas: 'musik/lagu.mp3', keras: .7 };
let audio, keras, nada, rekaman;
function mulaiMusik() {
  if (!LAGU.berkas) return mulaiGamelan();
  rekaman = new Audio(); rekaman.loop = true; rekaman.volume = 0;
  rekaman.addEventListener('error', () => { rekaman = null; mulaiGamelan(); }, { once: true });
  rekaman.src = LAGU.berkas; rekaman.play().catch(() => { if (rekaman) $('#suara').setAttribute('aria-pressed', false); });
  const naik = setInterval(() => { if (!rekaman || rekaman.volume >= LAGU.keras - .03) return clearInterval(naik); rekaman.volume += .03; }, 80);
  $('#suara').hidden = false;
}
function bunyikan(ya) { const a = rekaman || audio; if (!a) return; if (rekaman) ya ? rekaman.play().catch(() => {}) : rekaman.pause(); else ya ? audio.resume() : audio.suspend(); }
function mulaiGamelan() {
  try {
    audio = new (window.AudioContext || window.webkitAudioContext)(); keras = audio.createGain(); keras.gain.value = .16;
    const gema = audio.createDelay(1), balik = audio.createGain(); gema.delayTime.value = .42; balik.gain.value = .32;
    keras.connect(audio.destination); keras.connect(gema); gema.connect(balik); balik.connect(gema); balik.connect(audio.destination);
    const PELOG = [293.7, 316, 345, 414, 440, 470, 516], LAGU = [4, 3, 1, 0, 1, 3, 4, 5, 4, 3, 4, 1, 3, 1, 0, 0];
    const pukul = (f, t, k, lama) => [[1, 1], [2.76, .22], [5.4, .07]].forEach(([m, a]) => {
      const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = f * m;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(k * a, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + lama / Math.sqrt(m));
      o.connect(g).connect(keras); o.start(t); o.stop(t + lama);
    });
    let i = 0, t = audio.currentTime + .3;
    nada = setInterval(() => { while (t < audio.currentTime + 1.5) {
      const n = LAGU[i % 16]; pukul(PELOG[n], t, .5, 3);
      pukul(PELOG[(n + 2) % 7] * 2, t + .46, .12, 1.4);
      if (i % 8 === 0) pukul(73.4, t, 1, 7);
      i++; t += .92;
    } }, 400);
    $('#suara').hidden = false;
  } catch { /* tanpa Web Audio, undangan tetap berjalan */ }
}
$('#suara').onclick = e => { const main = e.currentTarget.getAttribute('aria-pressed') === 'true'; bunyikan(!main); e.currentTarget.setAttribute('aria-pressed', !main); };
document.addEventListener('visibilitychange', () => { if ($('#suara').getAttribute('aria-pressed') === 'true') bunyikan(!document.hidden); });

/* ---------- Buka undangan ---------- */
let kelSampul, terbuka = false;
async function buka() {
  if (terbuka) return; terbuka = true;
  mulaiMusik();
  // tunggu gambar pemandangan siap, paling lama 8 detik
  const jeda = setTimeout(() => { $('#buka').textContent = 'Menyiapkan…'; }, 150);
  await Promise.race([Promise.all([...adegan.querySelectorAll('img:not(.nanti)')].map(g => g.decode().catch(() => {}))), new Promise(r => setTimeout(r, 8000))]);
  clearTimeout(jeda);
  const sampul = $('#sampul'), pudar = { duration: 450, fill: 'forwards' };
  $('#isi').inert = false; sampul.style.pointerEvents = 'none';
  sampul.querySelector('.isi').animate({ opacity: [1, 0] }, pudar);
  if (tenang) { sampul.remove(); $('#judul').classList.add('muncul'); document.body.classList.remove('terkunci'); minta(); return; }
  sampul.querySelector('.alas').animate({ opacity: [1, 0] }, { duration: 700, delay: 500, fill: 'forwards' });
  gerakKelopak(kelSampul, W, H, true).then(() => sampul.remove());
  const t0 = performance.now() + 700, lama = 6000;
  await new Promise(selesai => (function mundur(t) {
    const p = jepit((t - t0) / lama), e = 1 - (1 - p) ** 3;
    kamera.c = 5.2 * (1 - e); kamera.geser = 1 - e;
    if (p > .62) { $('#judul').classList.add('muncul'); document.body.classList.remove('terkunci'); }
    p < 1 ? requestAnimationFrame(mundur) : selesai();
  })(performance.now()));
}
$('#buka').onclick = buka;

/* ---------- Penutup: teratai menutup lagi ---------- */
const tutup = $('#tutup .teratai'); let kelTutup, sudahTutup = tenang;
new IntersectionObserver(([e]) => { if (e.isIntersecting && !sudahTutup) { sudahTutup = true; gerakKelopak(kelTutup, tutup.clientWidth, tutup.clientHeight, false); } }, { threshold: .25 }).observe(tutup);

/* ---------- Kalender dan hitung mundur ---------- */
const HARI = [2027, 4, 5];
$('#kalender thead tr').innerHTML = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(h => `<th scope="col">${h}</th>`).join('');
{
  const awal = (new Date(HARI[0], HARI[1], 1).getDay() + 6) % 7, jml = new Date(HARI[0], HARI[1] + 1, 0).getDate(); let b = '';
  for (let i = 0; i < Math.ceil((awal + jml) / 7) * 7; i++) {
    const n = i - awal + 1; if (i % 7 === 0) b += '<tr>';
    b += n < 1 || n > jml ? '<td></td>' : n === HARI[2] ? `<td class="h" aria-label="${n}, hari pernikahan"><span>${n}</span></td>` : `<td>${n}</td>`;
    if (i % 7 === 6) b += '</tr>';
  }
  $('#kalender tbody').innerHTML = b;
  const kini = new Date(), a = new Date(kini.getFullYear(), kini.getMonth(), kini.getDate()), z = new Date(...HARI);
  let bln = (z.getFullYear() - a.getFullYear()) * 12 + z.getMonth() - a.getMonth(); if (z.getDate() < a.getDate()) bln--;
  const patok = new Date(a.getFullYear(), a.getMonth() + bln, a.getDate()), hr = Math.round((z - patok) / 864e5);
  const bag = [[Math.floor(bln / 12), 'tahun'], [bln % 12, 'bulan'], [hr, 'hari']].filter(x => x[0]).map(x => x.join(' ')).join(', ');
  $('#mundur').textContent = +a === +z ? 'Hari ini, insyaallah.' : a > z ? 'Alhamdulillah, pernikahan telah dilangsungkan.' : bag + ' lagi menuju hari pernikahan';
}

/* ---------- Konfirmasi dan ucapan ---------- */
const form = $('#rsvp'), kabar = $('#status');
const tampil = daftar => {
  $('#kosong').hidden = daftar.length > 0;
  $('#ucapan').replaceChildren(...daftar.map(u => { const li = document.createElement('li'), b = document.createElement('b'); b.textContent = u.nama; li.append(b, u.pesan); return li; }));
};
const muat = async () => { if (!API) return; try { const r = await fetch(API + '/ucapan'); if (r.ok) tampil(await r.json()); } catch { /* daftar tetap kosong */ } };
const aturJumlah = () => { $('#blok-jumlah').hidden = form.hadir.value !== 'ya'; };
form.addEventListener('change', aturJumlah); aturJumlah();
const terima = $('#terima'), kartu = form.parentElement;
function ucapkan(d) {
  const ya = d.hadir === 'ya', n = +d.jumlah;
  terima.querySelector('img').src = ya ? 'img/mekar.webp' : 'img/kuncup.webp';
  terima.querySelector('h2').textContent = `Terima kasih, ${d.nama}`;
  terima.querySelector('.kabar').textContent = ya
    ? `Konfirmasi Anda sudah kami terima. Tempat untuk ${n > 1 ? n + ' orang' : 'Anda'} akan kami siapkan. Sampai jumpa pada Rabu, 5 Mei 2027 di Villa Joglo Ageng Guci.`
    : 'Kabar Anda sudah kami terima. Kami mengerti Anda belum bisa hadir, dan doa Anda dari jauh tetap sangat berarti bagi kami.';
  terima.querySelector('.balasan').textContent = d.pesan ? 'Terima kasih juga atas ucapan dan doanya. Semoga kebaikan yang sama kembali kepada Anda.' : '';
  terima.querySelector('.aksi').hidden = !ya;
  kartu.classList.add('selesai'); terima.hidden = false;
  terima.querySelector('h2').focus({ preventScroll: true }); kartu.scrollIntoView({ block: 'start' });
}
terima.querySelector('.lagi').onclick = () => { form.reset(); form.nama.value = ''; kabar.textContent = ''; aturJumlah(); terima.hidden = true; kartu.classList.remove('selesai'); $('#nama').focus({ preventScroll: true }); kartu.scrollIntoView({ block: 'start' }); };
form.addEventListener('submit', async e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(form)); d.nama = d.nama.trim(); d.pesan = d.pesan.trim();
  if (!d.nama) { kabar.textContent = 'Isi nama Anda terlebih dahulu.'; $('#nama').focus(); return; }
  if (!API) { kabar.textContent = 'Belum terkirim. Konfirmasi kehadiran belum dibuka, silakan coba lagi nanti.'; return; }
  const tbl = form.querySelector('button'); tbl.disabled = true; kabar.textContent = 'Mengirim…';
  try {
    const r = await fetch(API + '/konfirmasi', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(d) });
    if (!r.ok) throw r.status;
    ucapkan(d); muat();
  } catch (k) { kabar.textContent = k === 429 ? 'Terlalu banyak kiriman. Coba lagi beberapa menit lagi.' : 'Belum terkirim. Periksa koneksi internet, lalu tekan Kirim lagi.'; }
  tbl.disabled = false;
});

/* ---------- Mulai ---------- */
function tata() {
  bangun(); kanvas.width = W; kanvas.height = H;
  if (!terbuka) kelSampul = susunKelopak($('#sampul .teratai'));
  kelTutup = susunKelopak(tutup); gambar(performance.now()); minta();
}
let wl = 0; tata(); wl = innerWidth;
// bilah alamat HP mengubah tinggi saat menggulir; tata ulang hanya bila lebar berubah
addEventListener('resize', () => { if (innerWidth !== wl) { wl = innerWidth; tata(); } });
muat();
}
