// ===== PENGATURAN (silakan diubah) =====
const NOMOR_WA = "";   // contoh: "6281234567890" (awali 62, tanpa + atau spasi)

// Foto slider di Beranda. Tambah atau ganti sesuai kebutuhan.
const FOTO_SLIDER = ["img/hero.jpg", "img/galeri2.jpg", "img/galeri1.jpg"];

// Berita yang muncul saat tombol "Muat ... berita lagi" diklik.
// foto boleh dikosongkan ("").
const BERITA_LAIN = [1, 2, 3, 4, 5, 6].map(n => ({
  judul: "[JUDUL BERITA " + (n + 3) + "]",
  tanggal: "[Tanggal]",
  foto: ""
}));

// ===== Tahun dan tanggal otomatis =====
document.querySelectorAll(".tahun").forEach(el => el.textContent = new Date().getFullYear());
const tanggal = document.getElementById("tanggal");
if (tanggal) {
  tanggal.textContent = new Date().toLocaleDateString("id-ID", {
    weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta"
  });
}

// ===== Menu di ponsel =====
const burger = document.querySelector(".burger");
if (burger) {
  burger.addEventListener("click", () => {
    const terbuka = document.querySelector(".header .menu").classList.toggle("open");
    burger.setAttribute("aria-expanded", terbuka);
  });
}

// ===== Slider foto Beranda =====
const slide = document.getElementById("slide");
if (slide) {
  let posisi = 0;
  const geser = arah => {
    posisi = (posisi + arah + FOTO_SLIDER.length) % FOTO_SLIDER.length;
    slide.src = FOTO_SLIDER[posisi];
  };
  document.querySelector(".arrow.prev").addEventListener("click", () => geser(-1));
  document.querySelector(".arrow.next").addEventListener("click", () => geser(1));
}

// ===== Muat berita tambahan =====
const muat = document.getElementById("muat");
if (muat) {
  muat.addEventListener("click", () => {
    const daftar = document.getElementById("daftar-berita");
    BERITA_LAIN.forEach(b => {
      const kartu = document.createElement("article");
      kartu.className = "news-card";
      const gambar = document.createElement(b.foto ? "img" : "div");
      if (b.foto) { gambar.src = b.foto; gambar.alt = b.judul; }
      else { gambar.className = "kosong"; gambar.textContent = "Foto"; }
      const isi = document.createElement("div");
      const judul = document.createElement("h3");
      judul.textContent = b.judul;
      const ket = document.createElement("p");
      ket.textContent = "Contoh berita · " + b.tanggal;
      isi.append(judul, ket);
      kartu.append(gambar, isi);
      daftar.append(kartu);
    });
    muat.hidden = true;
  });
}

// ===== Perbesar foto Galeri =====
const kotak = document.querySelector(".lightbox");
if (kotak) {
  const besar = kotak.querySelector("img");
  document.querySelectorAll(".shot img").forEach(img => {
    img.parentElement.addEventListener("click", () => {
      besar.src = img.src; besar.alt = img.alt; kotak.hidden = false;
      kotak.querySelector("button").focus();
    });
  });
  kotak.addEventListener("click", e => { if (e.target !== besar) kotak.hidden = true; });
  document.addEventListener("keydown", e => { if (e.key === "Escape") kotak.hidden = true; });
}

// ===== Tautan Drive yang belum diisi =====
document.querySelectorAll("[data-drive]").forEach(a => {
  a.addEventListener("click", e => {
    if (a.getAttribute("href") === "#") {
      e.preventDefault();
      alert("Tautan Google Drive belum diisi.");
    } else { a.target = "_blank"; }
  });
});

// ===== Tombol WhatsApp =====
const wa = document.getElementById("wa");
if (wa) {
  if (NOMOR_WA) { wa.href = "https://wa.me/" + NOMOR_WA; wa.target = "_blank"; wa.rel = "noopener"; }
  else wa.addEventListener("click", e => { e.preventDefault(); alert("Nomor WhatsApp belum diisi."); });
}
