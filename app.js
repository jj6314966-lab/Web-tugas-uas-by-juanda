/* ===== Data (object & array) ===== */
const KONSER = [
  { id: "k1", nama: "Nada Senja Festival", genre: "Pop", tgl: "2027-03-20", lokasi: "Istora Senayan, Jakarta", artis: "Lintang, Arunika, Band Fajar" },
  { id: "k2", nama: "Rock Rebellion Night", genre: "Rock", tgl: "2027-04-17", lokasi: "Lapangan D Senayan, Jakarta", artis: "Garda Timur, Merah Saga, Dentum" },
  { id: "k3", nama: "Jazz di Tepi Pantai", genre: "Jazz", tgl: "2027-05-08", lokasi: "Pantai Ancol, Jakarta", artis: "Sekar Quartet, Biru Laut Trio" }
];
const TIKET = [
  { id: "reg", nama: "Regular", harga: 350000, kuota: 200, fasilitas: ["Area berdiri", "Akses food court"] },
  { id: "vip", nama: "VIP", harga: 750000, kuota: 80, fasilitas: ["Area tribun", "Merchandise", "Lounge"] },
  { id: "vvip", nama: "VVIP", harga: 1500000, kuota: 30, fasilitas: ["Baris depan", "Meet & greet", "Merchandise", "Lounge"] }
];
const JADWAL = {
  1: [{ jam: "15:00", acara: "Gerbang dibuka" }, { jam: "16:30", acara: "Penampilan pembuka" }, { jam: "19:00", acara: "Bintang tamu utama" }, { jam: "22:00", acara: "Acara selesai" }],
  2: [{ jam: "14:00", acara: "Gerbang dibuka" }, { jam: "15:30", acara: "Sesi akustik" }, { jam: "18:30", acara: "Penampilan utama" }, { jam: "21:30", acara: "Penutupan" }]
};

/* ===== Fungsi bantu ===== */
const rupiah = n => "Rp " + n.toLocaleString("id-ID");
const tglID = t => new Date(t).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
const baca = k => JSON.parse(localStorage.getItem(k) || "[]");
const tulis = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const cariTiket = id => TIKET.find(t => t.id === id);
const cariKonser = id => KONSER.find(k => k.id === id);

function sisaKuota(kid, tid) {
  let sisa = cariTiket(tid).kuota;
  for (const p of baca("pesanan")) {
    if (p.konser === kid && p.tiket === tid) sisa -= p.jumlah;
  }
  return sisa;
}
function isiSelect(el, data, label) {
  el.innerHTML = "";
  data.forEach(d => el.add(new Option(label(d), d.id)));
}
function galat(id, pesan) {
  document.getElementById("e-" + id).textContent = pesan || "";
  const el = document.getElementById(id);
  if (el) el.classList.toggle("salah", !!pesan);
  return !pesan;
}
function notif(teks) {
  const n = document.getElementById("notif");
  n.textContent = teks;
  setTimeout(() => (n.textContent = ""), 4000);
}

/* ===== Beranda: tampil konser + filter (jQuery) ===== */
function halBeranda() {
  let html = "";
  for (const k of KONSER) {
    html += `<article class="kartu" data-genre="${k.genre}"><span class="lencana">${k.genre}</span><h3>${k.nama}</h3>
      <p>${tglID(k.tgl)}</p><p>${k.lokasi}</p><p class="mut">${k.artis}</p>
      <a class="tombol" href="pesan.html?konser=${k.id}">Pesan tiket</a></article>`;
  }
  document.getElementById("daftarKonser").innerHTML = html;

  function saring() {
    const q = $("#cari").val().toLowerCase();
    const g = $(".filter.aktif").data("genre");
    let jumlah = 0;
    $("#daftarKonser .kartu").each(function () {
      const cocok = $(this).text().toLowerCase().includes(q) && (g === "Semua" || $(this).data("genre") === g);
      $(this).toggle(cocok);
      if (cocok) jumlah++;
    });
    $("#kosong").prop("hidden", jumlah > 0);
  }
  $("#cari").on("input", saring);
  $(".filter").on("click", function () {
    $(".filter").removeClass("aktif");
    $(this).addClass("aktif");
    saring();
  });
}

/* ===== Kategori tiket ===== */
function halTiket() {
  const pilih = document.getElementById("pilihKonser");
  isiSelect(pilih, KONSER, k => k.nama + " (" + tglID(k.tgl) + ")");
  function tampil() {
    let html = "";
    for (const t of TIKET) {
      const sisa = sisaKuota(pilih.value, t.id);
      html += `<article class="kartu ${t.id !== "reg" ? "vip" : ""}"><h3>${t.nama}</h3><p class="harga">${rupiah(t.harga)}</p>
        <ul>${t.fasilitas.map(f => `<li>${f}</li>`).join("")}</ul>
        <p class="mut">${sisa > 0 ? "Sisa " + sisa + " tiket" : "Habis terjual"}</p>
        ${sisa > 0 ? `<a class="tombol" href="pesan.html?konser=${pilih.value}&tiket=${t.id}">Pilih ${t.nama}</a>` : ""}</article>`;
    }
    document.getElementById("daftarTiket").innerHTML = html;
  }
  pilih.addEventListener("change", tampil);
  tampil();
}

/* ===== Jadwal (tab dengan jQuery) ===== */
function halJadwal() {
  function tampil(hari) {
    let baris = "";
    for (const j of JADWAL[hari]) baris += `<tr><td>${j.jam}</td><td>${j.acara}</td></tr>`;
    $("#panelJadwal").hide().html(`<div class="tabel-wrap"><table><thead><tr><th>Jam</th><th>Acara</th></tr></thead><tbody>${baris}</tbody></table></div>`).fadeIn(200);
  }
  $(".tab").on("click", function () {
    $(".tab").removeClass("aktif");
    $(this).addClass("aktif");
    tampil($(this).data("hari"));
  });
  tampil(1);
}

/* ===== Daftar pembeli + validasi ===== */
function halDaftar() {
  const form = document.getElementById("formDaftar");
  function tabel() {
    const data = baca("pembeli");
    document.getElementById("tbPembeli").innerHTML = data.length
      ? data.map(p => `<tr><td>${esc(p.nama)}</td><td>${esc(p.email)}</td><td>${esc(p.hp)}</td></tr>`).join("")
      : `<tr><td colspan="3">Belum ada pembeli terdaftar.</td></tr>`;
  }
  form.addEventListener("submit", e => {
    e.preventDefault();
    const nama = form.nama.value.trim(), email = form.email.value.trim().toLowerCase(), hp = form.hp.value.trim();
    const data = baca("pembeli");
    let ok = true;
    ok = galat("nama", nama.length < 3 ? "Nama minimal 3 karakter." : "") && ok;
    ok = galat("email", !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? "Format email belum benar." : data.some(p => p.email === email) ? "Email ini sudah terdaftar." : "") && ok;
    ok = galat("hp", !/^08\d{8,11}$/.test(hp) ? "Nomor HP harus diawali 08 dan 10–13 digit." : "") && ok;
    ok = galat("setuju", !form.setuju.checked ? "Centang persetujuan untuk melanjutkan." : "") && ok;
    if (!ok) return;
    data.push({ id: "p" + Date.now(), nama, email, hp });
    tulis("pembeli", data);
    form.reset();
    tabel();
    notif("Pendaftaran berhasil. Sekarang kamu bisa memesan tiket.");
  });
  tabel();
}

/* ===== Pesan tiket ===== */
function halPesan() {
  const form = document.getElementById("formPesan");
  const params = new URLSearchParams(location.search);
  const pembeli = form.pembeli;
  const dataPembeli = baca("pembeli");
  if (dataPembeli.length) isiSelect(pembeli, dataPembeli, p => p.nama + " (" + p.email + ")");
  else pembeli.innerHTML = "<option value=''>Belum ada pembeli – daftar dulu</option>";
  isiSelect(form.konser, KONSER, k => k.nama);
  isiSelect(form.kategori, TIKET, t => t.nama);
  if (cariKonser(params.get("konser"))) form.konser.value = params.get("konser");
  if (cariTiket(params.get("tiket"))) form.kategori.value = params.get("tiket");

  function hitung() {
    const jml = parseInt(form.jumlah.value) || 0;
    document.getElementById("total").textContent = rupiah(cariTiket(form.kategori.value).harga * jml);
  }
  function tabel() {
    const data = baca("pesanan");
    document.getElementById("tbPesanan").innerHTML = data.length
      ? data.map(p => `<tr><td>${p.kode}</td><td>${esc(p.nama)}</td><td>${cariKonser(p.konser).nama}</td><td>${cariTiket(p.tiket).nama} ×${p.jumlah}</td><td>${rupiah(p.total)}</td><td><button class="btn-hapus" data-kode="${p.kode}">Batalkan</button></td></tr>`).join("")
      : `<tr><td colspan="6">Belum ada pesanan.</td></tr>`;
  }
  [form.kategori, form.jumlah].forEach(el => el.addEventListener("input", hitung));
  form.addEventListener("submit", e => {
    e.preventDefault();
    const jml = parseInt(form.jumlah.value);
    const sisa = sisaKuota(form.konser.value, form.kategori.value);
    let ok = galat("pembeli", !pembeli.value ? "Pilih pembeli. Daftar dulu jika belum ada." : "");
    let msg = "";
    if (isNaN(jml) || jml < 1 || jml > 5) msg = "Jumlah tiket harus 1 sampai 5.";
    else if (jml > sisa) msg = "Sisa kuota hanya " + sisa + " tiket.";
    ok = galat("jumlah", msg) && ok;
    if (!ok) return;
    const orang = dataPembeli.find(p => p.id === pembeli.value);
    const data = baca("pesanan");
    const kode = "TKT-" + String(Date.now()).slice(-6);
    data.push({ kode, nama: orang.nama, konser: form.konser.value, tiket: form.kategori.value, jumlah: jml, total: cariTiket(form.kategori.value).harga * jml });
    tulis("pesanan", data);
    tabel();
    notif("Pesanan berhasil. Kode tiketmu: " + kode);
  });
  document.getElementById("tbPesanan").addEventListener("click", e => {
    const kode = e.target.dataset.kode;
    if (!kode) return;
    tulis("pesanan", baca("pesanan").filter(p => p.kode !== kode));
    tabel();
  });
  hitung();
  tabel();
}

/* ===== Router sederhana ===== */
const halaman = { beranda: halBeranda, tiket: halTiket, jadwal: halJadwal, daftar: halDaftar, pesan: halPesan };
document.addEventListener("DOMContentLoaded", () => halaman[document.body.dataset.hal]());