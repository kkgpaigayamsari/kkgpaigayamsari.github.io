// ===== PENGATURAN =====
// ID spreadsheet: bagian di antara /d/ dan /edit pada alamat spreadsheet.
const SPREADSHEET_ID = '1o7rOHuPtt90hK0sRI-XdZA7p0tRFZ3llEDVgvmW3vgI';
const BERITA_AWAL = 3;    // jumlah berita saat halaman Berita dibuka
const BERITA_TAMBAH = 6;  // jumlah berita setiap tombol "Muat ... berita lagi" diklik
// ======================

const KOSONG = 'data:image/svg+xml,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400"><rect width="600" height="400" fill="#deebd9"/>' +
  '<text x="300" y="210" font-family="sans-serif" font-size="32" text-anchor="middle" fill="#004b28">Foto</text></svg>');
let FOTO_SLIDER = ['img/hero.jpg', 'img/galeri2.jpg', 'img/galeri1.jpg'];

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
function el(tag, attrs = {}, ...anak) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === '' || v == null || v === false) continue;
    if (k === 'text') e.textContent = v; else e.setAttribute(k, v);
  }
  anak.flat().forEach(a => e.append(a));
  return e;
}

// ===== Tanggal, tahun, menu ponsel =====
$$('.tahun').forEach(e => e.textContent = new Date().getFullYear());
const tanggal = $('#tanggal');
if (tanggal) tanggal.textContent = new Date().toLocaleDateString('id-ID',
  { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' });
const burger = $('.burger');
if (burger) burger.addEventListener('click', () => {
  burger.setAttribute('aria-expanded', $('.header .menu').classList.toggle('open'));
});

// ===== Slider Beranda =====
const slide = $('#slide');
if (slide) {
  let pos = 0;
  const geser = a => { pos = (pos + a + FOTO_SLIDER.length) % FOTO_SLIDER.length; slide.src = FOTO_SLIDER[pos]; };
  $('.arrow.prev').addEventListener('click', () => geser(-1));
  $('.arrow.next').addEventListener('click', () => geser(1));
}

// ===== Klik: perbesar foto, tautan kosong, WhatsApp =====
const kotak = $('.lightbox');
document.addEventListener('click', e => {
  const shot = e.target.closest('.shot');
  if (shot && kotak) {
    const gambar = $('img', shot), besar = $('img', kotak);
    besar.src = gambar.src; besar.alt = gambar.alt; kotak.hidden = false;
    $('button', kotak).focus();
    return;
  }
  if (kotak && !kotak.hidden && e.target !== $('img', kotak)) kotak.hidden = true;
  const a = e.target.closest('[data-drive]');
  if (a && a.getAttribute('href') === '#') { e.preventDefault(); alert('Tautan Google Drive belum diisi di spreadsheet.'); }
  const wa = e.target.closest('#wa');
  if (wa && !wa.dataset.ok) { e.preventDefault(); alert('Nomor WhatsApp belum diisi di spreadsheet.'); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && kotak) kotak.hidden = true; });

// ===== Membaca spreadsheet =====
function parseCSV(teks) {
  const baris = []; let b = [], f = '', kutip = false;
  for (let i = 0; i < teks.length; i++) {
    const c = teks[i];
    if (kutip) {
      if (c === '"') { if (teks[i + 1] === '"') { f += '"'; i++; } else kutip = false; } else f += c;
    } else if (c === '"') kutip = true;
    else if (c === ',') { b.push(f); f = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && teks[i + 1] === '\n') i++; b.push(f); baris.push(b); b = []; f = ''; }
    else f += c;
  }
  if (f !== '' || b.length) { b.push(f); baris.push(b); }
  return baris;
}
async function bacaSheet(nama) {
  const url = 'https://docs.google.com/spreadsheets/d/' + SPREADSHEET_ID +
    '/gviz/tq?tqx=out:csv&headers=1&sheet=' + encodeURIComponent(nama);
  const r = await fetch(url);
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const teks = await r.text();
  if (/^\s*<(!doctype|html)/i.test(teks)) throw new Error('spreadsheet belum dibagikan ke publik');
  const semua = parseCSV(teks);
  const hasil = semua.slice(1).map(b => b.map(x => x.trim())).filter(b => b.some(x => x !== ''));
  hasil.header = (semua[0] || []).map(x => x.trim());
  return hasil;
}
const cache = {};
const sheet = nama => cache[nama] || (cache[nama] = bacaSheet(nama));

// ===== Pembantu =====
function foto(v) {
  v = (v || '').trim();
  if (!v) return KOSONG;
  if (/(drive|docs)\.google\.com/.test(v)) {
    const m = v.match(/[-\w]{25,}/);
    return m ? 'https://drive.google.com/thumbnail?id=' + m[0] + '&sz=w1600' : KOSONG;
  }
  if (/^https?:\/\//i.test(v)) return v;
  if (!/\.\w{3,4}$/.test(v)) v += '.jpg';
  return 'img/' + encodeURI(v.replace(/^\/+/, ''));
}
const link = v => /^https?:\/\//i.test((v || '').trim()) ? v.trim() : '';
const waNomor = v => String(v || '').replace(/\D/g, '').replace(/^0/, '62');
const idYoutube = v => { const m = String(v).match(/(?:youtu\.be\/|v=|shorts\/|embed\/|live\/)([-\w]{11})/); return m ? m[1] : ''; };
function tautanDrive(v) {
  const l = link(v);
  return el('a', { href: l || '#', 'data-drive': '1', target: l ? '_blank' : '', rel: l ? 'noopener' : '', text: 'Buka di Drive' });
}

// ===== Pengaturan (teks, kontak, logo, slider, peta) =====
async function pengaturan() {
  const P = {};
  (await sheet('Pengaturan')).forEach(r => { if (r[0]) P[r[0]] = r[1] || ''; });
  $$('[data-teks]').forEach(e => { const v = P[e.dataset.teks]; if (v) e.textContent = v; });

  const nomor = waNomor(P.whatsapp);
  const wa = $('#wa');
  if (wa && nomor) { wa.href = 'https://wa.me/' + nomor; wa.target = '_blank'; wa.rel = 'noopener'; wa.dataset.ok = '1'; }

  const sosial = $('#sosial');
  if (sosial) {
    const daftar = [['YouTube', link(P.youtube)], ['Facebook', link(P.facebook)], ['WhatsApp', nomor ? 'https://wa.me/' + nomor : '']];
    sosial.replaceChildren(...daftar.flatMap(([n, l], i) =>
      [i ? ' · ' : '', l ? el('a', { href: l, target: '_blank', rel: 'noopener', text: n }) : n]));
  }
  const logo = $('.logo');
  if (logo && P.logo) logo.replaceWith(el('img', { class: 'logo-img', src: foto(P.logo), alt: 'Logo KKG PAI' }));
  const s = [P.slider1, P.slider2, P.slider3].filter(Boolean).map(foto);
  if (s.length && slide) { FOTO_SLIDER = s; slide.src = s[0]; }
  const peta = $('#peta');
  if (peta && P.lokasiPeta) peta.replaceWith(el('iframe', { id: 'peta', title: 'Peta lokasi sekretariat', loading: 'lazy',
    src: 'https://maps.google.com/maps?q=' + encodeURIComponent(P.lokasiPeta) + '&output=embed' }));
}

// ===== Halaman-halaman =====
async function berita() {
  const beranda = $('#beranda-berita'), daftar = $('#daftar-berita');
  if (!beranda && !daftar) return;
  const data = (await sheet('Berita')).map(r => ({ judul: r[0], ket: r[1], foto: r[2], link: link(r[3]) }));
  const kosong = () => el('p', { text: 'Belum ada berita.' });

  if (beranda) {
    beranda.replaceChildren(...(data.length ? data.slice(0, 3).map(b =>
      el('a', { class: 'news-item', href: b.link || 'berita.html', target: b.link ? '_blank' : '', rel: b.link ? 'noopener' : '' },
        el('img', { src: foto(b.foto), alt: b.judul }),
        el('div', {}, el('h3', { text: b.judul }), el('small', { text: b.ket })))) : [kosong()]));
  }
  if (daftar) {
    const tombol = $('#muat');
    let tampil = 0;
    const kartu = b => {
      const isi = [el('img', { src: foto(b.foto), alt: b.judul, loading: 'lazy' }),
        el('div', {}, el('h3', { text: b.judul }), el('p', { text: b.ket }))];
      return b.link ? el('a', { class: 'news-card', href: b.link, target: '_blank', rel: 'noopener' }, ...isi)
                    : el('article', { class: 'news-card' }, ...isi);
    };
    const atur = () => {
      if (!tombol) return;
      const sisa = data.length - tampil;
      tombol.hidden = sisa <= 0;
      tombol.textContent = 'Muat ' + Math.min(BERITA_TAMBAH, sisa) + ' berita lagi';
    };
    const tambah = n => { data.slice(tampil, tampil + n).forEach(b => daftar.append(kartu(b))); tampil = Math.min(data.length, tampil + n); atur(); };
    daftar.replaceChildren();
    if (!data.length) daftar.append(kosong());
    tambah(BERITA_AWAL);
    if (tombol) tombol.addEventListener('click', () => tambah(BERITA_TAMBAH));
  }
}

async function galeri() {
  const grid = $('#galeri'), mini = $('#beranda-galeri');
  if (!grid && !mini) return;
  const foto4 = (await sheet('Galeri')).map(r => ({ ket: r[0], foto: r[1] }));
  if (mini) mini.replaceChildren(...foto4.slice(0, 4).map(g =>
    el('a', { href: 'galeri.html' }, el('img', { src: foto(g.foto), alt: g.ket }))));
  if (grid) {
    const video = (await sheet('Video')).map(r => idYoutube(r[0])).filter(Boolean);
    grid.replaceChildren(
      ...foto4.map(g => el('button', { class: 'shot', type: 'button' }, el('img', { src: foto(g.foto), alt: g.ket }))),
      ...(video.length ? video.map(id => el('iframe', { class: 'video', src: 'https://www.youtube.com/embed/' + id,
        title: 'Video kegiatan', allowfullscreen: '', loading: 'lazy' }))
        : [el('div', { class: 'video', text: 'Video: [TAUTAN YOUTUBE]' })]));
  }
}

async function profil() {
  const ol = $('#misi');
  if (!ol) return;
  const misi = (await sheet('Misi')).map(r => r[0]);
  if (misi.length) ol.replaceChildren(...misi.map(m => el('li', { text: m })));
}

async function pengurus() {
  const grid = $('#pengurus');
  if (!grid) return;
  const data = await sheet('Pengurus');
  if (data.length) grid.replaceChildren(...data.map(r => el('article', { class: 'card person' },
    el('div', { class: 'photo' }, r[3] ? el('img', { src: foto(r[3]), alt: r[0] }) : 'Foto'),
    el('h3', { text: r[0] }), el('strong', { text: r[1] }), el('span', { text: r[2] }))));
}

async function agenda() {
  const program = $('#program'), tabel = $('#agenda');
  if (program) {
    const data = (await sheet('ProgramKerja')).map(r => r[0]);
    if (data.length) program.replaceChildren(...data.map(p => el('div', { class: 'program', text: p })));
  }
  if (tabel) {
    const data = await sheet('Agenda');
    tabel.replaceChildren(...(data.length ? data.map(r => el('tr', {}, ...[0, 1, 2, 3].map(i => el('td', { text: r[i] }))))
      : [el('tr', {}, el('td', { colspan: '4', text: 'Belum ada agenda.' }))]));
  }
}

async function materi() {
  const grid = $('#materi');
  if (!grid) return;
  const data = await sheet('Materi');
  if (data.length) grid.replaceChildren(...data.map(r => el('article', { class: 'card materi' },
    el('h3', { text: r[0] }), el('p', { text: r[1] }),
    (a => { a.className = 'btn'; return a; })(tautanDrive(r[2])))));
}

async function unduhan() {
  const tbody = $('#unduhan');
  if (!tbody) return;
  const data = await sheet('Unduhan');
  tbody.replaceChildren(...(data.length ? data.map(r => el('tr', {}, el('td', { text: r[0] }), el('td', { text: r[1] }),
    el('td', {}, tautanDrive(r[2])))) : [el('tr', {}, el('td', { colspan: '3', text: 'Belum ada dokumen.' }))]));
}

async function perpustakaan() {
  const rak = $('#buku');
  if (!rak) return;
  let data;
  try {
    data = await sheet('Perpustakaan');
    const h = (data.header || []).map(x => x.toLowerCase());
    if (h[0] !== 'judul' || h[1] !== 'penulis') throw new Error('tab "Perpustakaan" tidak ada atau judul kolomnya salah');
  } catch (err) {
    rak.replaceChildren(el('p', { text: 'Daftar buku belum bisa dimuat.' }));
    throw err;
  }
  const buku = data.map(r => ({ judul: r[0], penulis: r[1], kat: r[2], sampul: r[3], link: link(r[4]) })).filter(b => b.judul);
  const KAT = [...new Set(buku.map(b => b.kat).filter(Boolean))];
  const PER = 12;
  let kat = '', q = '', tampil = PER;
  const driveId = v => { const m = (v || '').match(/\/file\/d\/([-\w]{10,})/) || (v || '').match(/[?&]id=([-\w]{10,})/); return m ? m[1] : ''; };

  const sampul = b => {
    const kotak = el('div', { class: 'sampul' });
    const kosong = () => el('div', { class: 'sampul-kosong', text: b.judul });
    const id = driveId(b.link);
    const src = b.sampul ? foto(b.sampul) : (id ? 'https://drive.google.com/thumbnail?id=' + id + '&sz=w500' : '');
    if (!src) { kotak.append(kosong()); return kotak; }
    const img = el('img', { src, alt: 'Sampul ' + b.judul, loading: 'lazy' });
    img.addEventListener('error', () => img.replaceWith(kosong()));
    kotak.append(img);
    return kotak;
  };
  const kartu = b => {
    const id = driveId(b.link);
    const aksi = el('div', { class: 'aksi' });
    if (b.link) aksi.append(el('a', { class: 'btn small', href: b.link, target: '_blank', rel: 'noopener', text: 'Baca' }));
    if (id) aksi.append(el('a', { class: 'btn small putih', href: 'https://drive.google.com/uc?export=download&id=' + id,
      target: '_blank', rel: 'noopener', text: 'Unduh' }));
    if (!b.link) aksi.append(el('span', { class: 'penulis', text: 'Tautan belum diisi' }));
    return el('article', { class: 'buku-kartu' }, sampul(b),
      el('div', { class: 'isi' }, el('h3', { text: b.judul }),
        b.penulis ? el('p', { class: 'penulis', text: b.penulis }) : '',
        b.kat ? el('span', { class: 'tag', text: b.kat }) : '', aksi));
  };
  const cocok = () => buku.filter(b => (!kat || b.kat === kat) && (!q || (b.judul + ' ' + b.penulis).toLowerCase().includes(q)));
  const gambar = () => {
    const hasil = cocok();
    rak.replaceChildren(...(hasil.length ? hasil.slice(0, tampil).map(kartu)
      : [el('p', { text: buku.length ? 'Buku tidak ditemukan.' : 'Belum ada buku.' })]));
    $('#jumlah').textContent = hasil.length ? 'Menampilkan ' + Math.min(tampil, hasil.length) + ' dari ' + hasil.length + ' buku' : '';
    $('#lebih').hidden = tampil >= hasil.length;
  };
  const chips = ['', ...KAT].map(k => {
    const c = el('button', { class: 'chip', type: 'button', 'aria-pressed': k === '' ? 'true' : 'false', text: k || 'Semua' });
    c.addEventListener('click', () => { kat = k; tampil = PER; chips.forEach(x => x.setAttribute('aria-pressed', String(x === c))); gambar(); });
    return c;
  });
  if (KAT.length) $('#kategori').replaceChildren(...chips);
  $('#cari').addEventListener('input', e => { q = e.target.value.trim().toLowerCase(); tampil = PER; gambar(); });
  $('#lebih').addEventListener('click', () => { tampil += PER; gambar(); });
  gambar();
}

// ===== Jalankan =====
const tugas = { pengaturan, berita, galeri, profil, pengurus, agenda, materi, unduhan, perpustakaan };
const selesai = () => document.body.classList.remove('memuat');
setTimeout(selesai, 4000); // jika spreadsheet lambat, tampilkan isi bawaan
Promise.allSettled(Object.values(tugas).map(f => f())).then(hasil => {
  const gagal = hasil.map((h, i) => h.status === 'rejected' ? Object.keys(tugas)[i] + ': ' + h.reason.message : '').filter(Boolean);
  gagal.forEach(g => console.warn('Gagal membaca spreadsheet -', g));
  selesai();
  if (location.search.includes('cek'))
    alert(gagal.length ? 'Ada yang gagal dibaca:\n' + gagal.join('\n') : 'Semua data spreadsheet berhasil dibaca.');
});
