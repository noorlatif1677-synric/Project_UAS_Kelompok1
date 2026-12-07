import * as readlineSync from "readline-sync";

// ============================================================
// PROGRAM KASIR & MANAJEMEN STOCK TOKO BRAWIJAYA
// ============================================================

// --- [TIPE DATA, ARRAY AWAL & INISIALISASI KATALOG] ---
interface Barang {
  idBarang: string; // kode unik barang, contoh: B001
  namaBarang: string; // nama lengkap barang
  kategoriBarang: string; // makanan, minuman, sabun, dll.
  hargaBarang: number; // harga jual per satuan (Rupiah)
  stockBarang: number; // jumlah persediaan
  tersedia: boolean; // true jika stock > 0
}

const daftarBarang: Barang[] = [
  { idBarang: "B001", namaBarang: "Indomie Ayam Bawang", kategoriBarang: "makanan", hargaBarang: 3500, stockBarang: 40, tersedia: true },
  { idBarang: "B002", namaBarang: "Teh Botol 450ml", kategoriBarang: "minuman", hargaBarang: 5000, stockBarang: 25, tersedia: true },
  { idBarang: "B003", namaBarang: "Sabun Mandi Lifebuoy", kategoriBarang: "sabun", hargaBarang: 4000, stockBarang: 0, tersedia: false },
  { idBarang: "B004", namaBarang: "Aqua 600ml", kategoriBarang: "minuman", hargaBarang: 3000, stockBarang: 60, tersedia: true },
  { idBarang: "B005", namaBarang: "Roti Tawar Sari Roti", kategoriBarang: "makanan", hargaBarang: 16000, stockBarang: 8, tersedia: true },
];

function inisialisasiKatalog(): void {
  daftarBarang.push({
    idBarang: "B099",
    namaBarang: "Produk Uji Coba",
    kategoriBarang: "lainnya",
    hargaBarang: 1000,
    stockBarang: 5,
    tersedia: true,
  });

  const barangDitemukan = daftarBarang.find((b) => b.idBarang === "B001");
  if (barangDitemukan) {
    barangDitemukan.tersedia = barangDitemukan.stockBarang > 0;
  }

  const indeksHapus: number = daftarBarang.findIndex((b) => b.idBarang === "B099");
  if (indeksHapus !== -1) {
    daftarBarang.splice(indeksHapus, 1);
  }

  for (let i: number = 0; i < daftarBarang.length; i++) {
    const item = daftarBarang[i];
    if (item) {
      item.tersedia = item.stockBarang > 0;
    }
  }

  let validCount: number = 0;
  daftarBarang.forEach((b) => {
    if (b.idBarang !== "") {
      validCount += 1;
    }
  });
}

// --- [KALKULASI, FORMAT RUPIAH & AUDIT GUDANG] ---
function hitungTotalNilaiStok(daftar: Barang[]): number {
  let total: number = 0;
  for (const barang of daftar) {
    total += barang.hargaBarang * barang.stockBarang;
  }
  return total;
}

function formatRupiah(angka: number): string {
  let sisa: number = Math.trunc(Math.abs(angka));
  if (sisa === 0) {
    return "Rp0";
  }
  let hasil: string = "";
  while (sisa > 0) {
    const kelompok: number = sisa % 1000;
    sisa = Math.floor(sisa / 1000);
    const teks: string = sisa > 0 ? String(kelompok).padStart(3, "0") : String(kelompok);
    hasil = hasil === "" ? teks : teks + "." + hasil;
  }
  return "Rp" + hasil;
}

function cekRingkasanToko(daftar: Barang[]): string {
  let jumlahKritis: number = 0;
  let estimasiNilaiBersih: number = hitungTotalNilaiStok(daftar);

  const biayaOperasional: number = 50000;
  let simulasiKas: number = estimasiNilaiBersih - biayaOperasional;
  simulasiKas -= 10000;
  simulasiKas *= 1;
  simulasiKas /= 1;

  for (const item of daftar) {
    if ((item.stockBarang <= 10 || !item.tersedia) && item.kategoriBarang !== "") {
      jumlahKritis += 1;
    }

    switch (item.kategoriBarang) {
      case "makanan":
        if (item.hargaBarang >= 10000 && item.stockBarang < 10) {
          if (item.tersedia) {
            estimasiNilaiBersih += 0;
          }
        }
        break;
      case "minuman":
        if (item.stockBarang > 50) {
          estimasiNilaiBersih += 0;
        }
        break;
      case "sabun":
        if (!item.tersedia) {
          estimasiNilaiBersih += 0;
        }
        break;
      default:
        break;
    }
  }

  if (jumlahKritis > 0 && simulasiKas >= 0) {
    return `${jumlahKritis} item perlu restock`;
  } else {
    return "Semua stok aman";
  }
}

// --- [INTERAKSI USER & MENU UTAMA] ---
function bacaTeks(pesan: string): string {
  const jawaban: string = readlineSync.question(pesan);
  return jawaban.trim();
}

// --- [VALIDASI INPUT DASAR] ---
// Membaca teks wajib isi (menolak input kosong)
function bacaTeksWajib(pesan: string): string {
  while (true) {
    const hasil: string = bacaTeks(pesan);
    if (hasil === "") {
      console.log("[Error] Input tidak boleh kosong! Silakan isi kembali.");
    } else {
      return hasil;
    }
  }
}

// Membaca angka dengan validasi: tidak kosong, bukan NaN, dan tidak negatif
function bacaAngkaValid(pesan: string, bolehNol: boolean): number {
  while (true) {
    const mentah: string = bacaTeks(pesan);

    // 1. Cek input kosong
    if (mentah === "") {
      console.log("[Error] Input angka tidak boleh kosong!");
      continue;
    }

    const angka: number = Number(mentah);

    // 2. Cek bukan angka (NaN) atau tak hingga
    if (isNaN(angka) || !isFinite(angka)) {
      console.log(`[Error] "${mentah}" bukan angka yang valid! Masukkan angka.`);
      continue;
    }

    // 3. Cek nilai negatif atau nol (sesuai aturan field)
    if (bolehNol && angka < 0) {
      console.log("[Error] Nilai tidak boleh negatif (minimal 0)!");
      continue;
    }
    if (!bolehNol && angka <= 0) {
      console.log("[Error] Nilai harus lebih besar dari 0 (tidak boleh 0 atau negatif)!");
      continue;
    }

    return Math.trunc(angka);
  }
}

// --- [VALIDASI ID UNIK & INPUT DATA BARANG] ---
// Meminta ID unik yang belum terdaftar di array daftarBarang
function bacaIdBarangUnik(): string {
  while (true) {
    const idBaru: string = bacaTeksWajib("Masukkan ID Barang (contoh: B006): ").toUpperCase();

    // Cek duplikasi ID menggunakan .find()
    const duplikat = daftarBarang.find((b) => b.idBarang.toUpperCase() === idBaru);
    if (duplikat) {
      console.log(`[Error] ID "${idBaru}" sudah dipakai oleh "${duplikat.namaBarang}"! Gunakan ID lain.`);
    } else {
      return idBaru;
    }
  }
}

// Membentuk objek Barang baru dari seluruh input yang sudah tervalidasi
function buatObjekBarangBaru(): Barang {
  const idBaru: string = bacaIdBarangUnik();
  const namaBaru: string = bacaTeksWajib("Masukkan Nama Barang            : ");
  const kategoriBaru: string = bacaTeksWajib("Masukkan Kategori Barang        : ").toLowerCase();
  const hargaBaru: number = bacaAngkaValid("Masukkan Harga Satuan (Rp)      : ", false);
  const stockBaru: number = bacaAngkaValid("Masukkan Jumlah Stock Awal      : ", true);

  return {
    idBarang: idBaru,
    namaBarang: namaBaru,
    kategoriBarang: kategoriBaru,
    hargaBarang: hargaBaru,
    stockBarang: stockBaru,
    tersedia: stockBaru > 0,
  };
}

// --- [SIMPAN DATA (.PUSH) & INTEGRASI MENU] ---
// Fitur 1: Tambah Barang Baru (Create) dan simpan ke array via .push()
function tambahBarang(): void {
  console.log("\n-----------------------------------------");
  console.log("           TAMBAH BARANG BARU            ");
  console.log("-----------------------------------------");

  const barangBaru: Barang = buatObjekBarangBaru();

  // Menyimpan data baru ke array menggunakan method .push()
  daftarBarang.push(barangBaru);

  console.log(`\n[Sukses] Barang "${barangBaru.namaBarang}" (ID: ${barangBaru.idBarang}) berhasil ditambahkan!`);
}

// --- [FORMAT TABEL & DETAIL SATU BARANG] ---
// Menampilkan seluruh data dalam format tabel rapi
function tampilkanSemuaBarang(): void {
  console.log("\n-----------------------------------------------------------------------------");
  console.log("ID    | Nama Barang            | Kategori   | Harga        | Stock | Status");
  console.log("-----------------------------------------------------------------------------");

  // Penanganan kasus tepi: array daftarBarang kosong
  if (daftarBarang.length === 0) {
    console.log("Data barang masih kosong. Silakan tambah barang terlebih dahulu.");
    console.log("-----------------------------------------------------------------------------");
    return;
  }

  for (let i: number = 0; i < daftarBarang.length; i++) {
    const b = daftarBarang[i];
    if (!b) continue;

    const statusTeks: string = b.tersedia ? "Tersedia" : "Habis";
    console.log(
      `${b.idBarang.padEnd(5)} | ${b.namaBarang.padEnd(22)} | ${b.kategoriBarang.padEnd(10)} | ${formatRupiah(b.hargaBarang).padEnd(12)} | ${String(b.stockBarang).padEnd(5)} | ${statusTeks}`
    );
  }

  console.log("-----------------------------------------------------------------------------");
  console.log(`Total item: ${daftarBarang.length} | Total nilai stock: ${formatRupiah(hitungTotalNilaiStok(daftarBarang))}`);
}

// --- [READ DETAIL DATA BERDASARKAN ID] ---
// Menampilkan detail lengkap satu barang berdasarkan ID (menggunakan findIndex & find)
function lihatBarangById(): void {
  // Penanganan kasus tepi: data kosong
  if (daftarBarang.length === 0) {
    console.log("\n[Info] Data barang masih kosong, tidak ada detail yang bisa ditampilkan.");
    return;
  }

  const idCari: string = bacaTeksWajib("Masukkan ID Barang yang ingin dilihat detailnya: ").toUpperCase();

  // Mencari posisi indeks dengan findIndex() dan mengambil objek dengan find()
  const indeks: number = daftarBarang.findIndex((b) => b.idBarang.toUpperCase() === idCari);
  const barang = daftarBarang.find((b) => b.idBarang.toUpperCase() === idCari);

  // Penanganan kasus tepi: ID tidak ditemukan
  if (indeks === -1 || !barang) {
    console.log(`\n[Error] Barang dengan ID "${idCari}" tidak ditemukan!`);
    return;
  }

  const subtotalAset: number = barang.hargaBarang * barang.stockBarang;
  const statusKetersediaan: string = barang.tersedia ? "Tersedia (Siap Jual)" : "Habis (Perlu Restock)";

  console.log("\n=========================================");
  console.log(`   DETAIL BARANG (Urutan ke-${indeks + 1})`);
  console.log("=========================================");
  console.log(`ID Barang      : ${barang.idBarang}`);
  console.log(`Nama Barang    : ${barang.namaBarang}`);
  console.log(`Kategori       : ${barang.kategoriBarang}`);
  console.log(`Harga Satuan   : ${formatRupiah(barang.hargaBarang)}`);
  console.log(`Jumlah Stock   : ${barang.stockBarang} unit`);
  console.log(`Status         : ${statusKetersediaan}`);
  console.log(`Total Nilai    : ${formatRupiah(subtotalAset)}`);
  console.log("=========================================");
}

// --- [SUB-MENU READ & INTEGRASI MENU UTAMA] ---
// Fitur 2: Lihat Barang (Read) - menggabungkan tampilan semua data & detail per ID
function lihatBarang(): void {
  console.log("\n--- MENU LIHAT BARANG (READ) ---");
  console.log("1. Tampilkan Semua Data Barang");
  console.log("2. Lihat Detail Satu Barang (berdasarkan ID)");
  console.log("3. Kembali ke Menu Utama");

  const subPilihan: string = bacaTeks("Pilih opsi tampilan (1-3): ");

  switch (subPilihan) {
    case "1":
      tampilkanSemuaBarang();
      bacaTeks("\nTekan Enter untuk kembali...");
      break;
    case "2":
      lihatBarangById();
      bacaTeks("\nTekan Enter untuk kembali...");
      break;
    case "3":
      break;
    default:
      console.log(`[Error] Pilihan "${subPilihan}" tidak valid! Masukkan angka 1 sampai 3.`);
  }
}

// --- [HELPER OPSIONAL & FITUR UPDATE] ---
// Membaca angka opsional: jika user tekan Enter (kosong), kembalikan nilai lama; jika diisi, tetap divalidasi
function bacaAngkaOpsional(pesan: string, nilaiLama: number, bolehNol: boolean): number {
  while (true) {
    const mentah: string = bacaTeks(pesan);

    // Opsi melewati kolom kosong (pertahankan nilai lama)
    if (mentah === "") {
      return nilaiLama;
    }

    const angka: number = Number(mentah);

    if (isNaN(angka) || !isFinite(angka)) {
      console.log(`[Error] "${mentah}" bukan angka yang valid! Masukkan angka atau tekan Enter.`);
      continue;
    }

    if (bolehNol && angka < 0) {
      console.log("[Error] Nilai tidak boleh negatif (minimal 0)!");
      continue;
    }

    if (!bolehNol && angka <= 0) {
      console.log("[Error] Nilai harus lebih besar dari 0!");
      continue;
    }

    return Math.trunc(angka);
  }
}

// Fitur 3: Ubah Barang (Update) berdasarkan ID
function ubahBarang(): void {
  console.log("\n-----------------------------------------");
  console.log("           UBAH DATA BARANG              ");
  console.log("-----------------------------------------");

  // Kasus tepi: data kosong
  if (daftarBarang.length === 0) {
    console.log("[Info] Data barang masih kosong, tidak ada data yang bisa diubah.");
    return;
  }

  tampilkanSemuaBarang();
  const idCari: string = bacaTeksWajib("\nMasukkan ID Barang yang ingin diubah: ").toUpperCase();

  // Mencari data berdasarkan ID menggunakan find()
  const barang = daftarBarang.find((b) => b.idBarang.toUpperCase() === idCari);

  // Kasus tepi: ID tidak ditemukan
  if (!barang) {
    console.log(`[Error] Barang dengan ID "${idCari}" tidak ditemukan!`);
    return;
  }

  // Menampilkan data lama sebelum diubah
  console.log("\n--- Data Lama Barang ---");
  console.log(`ID Barang : ${barang.idBarang}`);
  console.log(`Nama      : ${barang.namaBarang}`);
  console.log(`Kategori  : ${barang.kategoriBarang}`);
  console.log(`Harga     : ${formatRupiah(barang.hargaBarang)}`);
  console.log(`Stock     : ${barang.stockBarang}`);
  console.log("------------------------");
  console.log("(Tekan Enter langsung pada kolom yang tidak ingin diubah)\n");

  const namaBaru: string = bacaTeks(`Nama Baru [${barang.namaBarang}]     : `);
  const kategoriBaru: string = bacaTeks(`Kategori Baru [${barang.kategoriBarang}] : `).toLowerCase();
  const hargaBaru: number = bacaAngkaOpsional(`Harga Baru [${barang.hargaBarang}]    : `, barang.hargaBarang, false);
  const stockBaru: number = bacaAngkaOpsional(`Stock Baru [${barang.stockBarang}]    : `, barang.stockBarang, true);

  if (namaBaru !== "") {
    barang.namaBarang = namaBaru;
  }
  if (kategoriBaru !== "") {
    barang.kategoriBarang = kategoriBaru;
  }
  barang.hargaBarang = hargaBaru;
  barang.stockBarang = stockBaru;
  barang.tersedia = stockBaru > 0;

  console.log(`\n[Sukses] Data barang "${barang.namaBarang}" (ID: ${barang.idBarang}) berhasil diperbarui!`);
}

// --- [FITUR DELETE DENGAN KONFIRMASI Y/N] ---
// Fitur 4: Hapus Barang (Delete) berdasarkan ID menggunakan findIndex() & splice()
function hapusBarang(): void {
  console.log("\n-----------------------------------------");
  console.log("           HAPUS DATA BARANG             ");
  console.log("-----------------------------------------");

  // Kasus tepi: data kosong
  if (daftarBarang.length === 0) {
    console.log("[Info] Data barang masih kosong, tidak ada data yang bisa dihapus.");
    return;
  }

  tampilkanSemuaBarang();
  const idHapus: string = bacaTeksWajib("\nMasukkan ID Barang yang ingin dihapus: ").toUpperCase();

  // Mencari posisi indeks barang menggunakan findIndex()
  const indeks: number = daftarBarang.findIndex((b) => b.idBarang.toUpperCase() === idHapus);
  const targetBarang = daftarBarang[indeks];

  // Kasus tepi: ID tidak ditemukan
  if (indeks === -1 || !targetBarang) {
    console.log(`[Error] Barang dengan ID "${idHapus}" tidak ditemukan!`);
    return;
  }

  // Konfirmasi Y/N yang tervalidasi sebelum penghapusan
  while (true) {
    const konfirmasi: string = bacaTeks(`Yakin ingin menghapus "${targetBarang.namaBarang}" (${targetBarang.idBarang})? (Y/N): `).toUpperCase();

    if (konfirmasi === "Y") {
      // Menghapus elemen dari array menggunakan splice()
      daftarBarang.splice(indeks, 1);
      console.log(`\n[Sukses] Barang "${targetBarang.namaBarang}" (ID: ${targetBarang.idBarang}) telah dihapus.`);
      break;
    } else if (konfirmasi === "N") {
      console.log("\n[Info] Penghapusan dibatalkan. Data tetap tersimpan.");
      break;
    } else {
      console.log('[Error] Pilihan tidak valid! Ketik "Y" untuk ya atau "N" untuk batal.');
    }
  }
}

// --- [LOGIKA PENCARIAN & FILTER TAMBAHAN] ---
// Menyaring daftarBarang berdasarkan kata kunci (case-insensitive) + filter status & harga maksimal
function filterDataBarang(kataKunci: string, hanyaTersedia: boolean, hargaMaksimal: number): Barang[] {
  const kunciKecil: string = kataKunci.toLowerCase();

  return daftarBarang.filter((b) => {
    // 1. Pencocokan kata kunci case-insensitive pada ID, Nama, atau Kategori
    const cocokKataKunci: boolean =
      kunciKecil === "" ||
      b.idBarang.toLowerCase().includes(kunciKecil) ||
      b.namaBarang.toLowerCase().includes(kunciKecil) ||
      b.kategoriBarang.toLowerCase().includes(kunciKecil);

    // 2. Filter tambahan: status ketersediaan (jika dipilih hanya yang tersedia)
    const cocokStatus: boolean = !hanyaTersedia || b.tersedia;

    // 3. Filter tambahan: batas harga maksimal (0 berarti tanpa batas harga)
    const cocokHarga: boolean = hargaMaksimal === 0 || b.hargaBarang <= hargaMaksimal;

    return cocokKataKunci && cocokStatus && cocokHarga;
  });
}

// --- [ANTARMUKA SEARCH & TAMPILAN JUMLAH HASIL] ---
// Fitur 5: Cari Barang (Search) dengan kata kunci + filter tambahan + tampilan jumlah hasil
function cariBarang(): void {
  console.log("\n-----------------------------------------");
  console.log("          CARI & FILTER BARANG           ");
  console.log("-----------------------------------------");

  // Penanganan kasus tepi: data kosong
  if (daftarBarang.length === 0) {
    console.log("[Info] Data barang masih kosong, tidak ada data yang bisa dicari.");
    return;
  }

  // 1. Input kata kunci (boleh kosong jika ingin menggunakan filter saja)
  const kataKunci: string = bacaTeks("Kata kunci (ID/Nama/Kategori, Enter = semua): ");

  // 2. Filter tambahan 1: Status stok tersedia
  const tanyaTersedia: string = bacaTeks("Hanya tampilkan barang yang tersedia? (Y/N, default N): ").toUpperCase();
  const hanyaTersedia: boolean = tanyaTersedia === "Y";

  // 3. Filter tambahan 2: Batas harga maksimal (0 = semua harga)
  const hargaMaks: number = bacaAngkaOpsional("Batas harga maksimal Rp (Enter = tanpa batas)    : ", 0, true);

  // Jalankan pencarian dan penyaringan
  const hasilPencarian: Barang[] = filterDataBarang(kataKunci, hanyaTersedia, hargaMaks);

  console.log("\n=============================================================================");
  console.log(`HASIL PENCARIAN: Ditemukan ${hasilPencarian.length} dari ${daftarBarang.length} barang`);
  console.log("=============================================================================");

  if (hasilPencarian.length === 0) {
    console.log("Tidak ada barang yang sesuai dengan kata kunci dan kriteria filter tersebut.");
    console.log("=============================================================================");
    return;
  }

  console.log("ID    | Nama Barang            | Kategori   | Harga        | Stock | Status");
  console.log("-----------------------------------------------------------------------------");

  hasilPencarian.forEach((b) => {
    const statusTeks: string = b.tersedia ? "Tersedia" : "Habis";
    console.log(
      `${b.idBarang.padEnd(5)} | ${b.namaBarang.padEnd(22)} | ${b.kategoriBarang.padEnd(10)} | ${formatRupiah(b.hargaBarang).padEnd(12)} | ${String(b.stockBarang).padEnd(5)} | ${statusTeks}`
    );
  });

  console.log("=============================================================================");
}

// --- [STRUKTUR KERANJANG & CETAK STRUK] ---
interface ItemKeranjang {
  idBarang: string;
  namaBarang: string;
  hargaSatuan: number;
  jumlahBeli: number;
  subtotal: number;
}

// Mencetak struk transaksi kasir lengkap dengan rincian item, total, bayar, dan kembalian
function cetakStrukTransaksi(keranjang: ItemKeranjang[], total: number, bayar: number, kembalian: number): void {
  console.log("\n=========================================");
  console.log("        STRUK PEMBAYARAN KASIR           ");
  console.log("             TOKO BRAWIJAYA              ");
  console.log("=========================================");

  keranjang.forEach((item, index) => {
    console.log(`${index + 1}. ${item.namaBarang} (${item.idBarang})`);
    console.log(`   ${item.jumlahBeli} x ${formatRupiah(item.hargaSatuan)} = ${formatRupiah(item.subtotal)}`);
  });

  console.log("-----------------------------------------");
  console.log(`Total Belanja : ${formatRupiah(total)}`);
  console.log(`Tunai Bayar   : ${formatRupiah(bayar)}`);
  console.log(`Kembalian     : ${formatRupiah(kembalian)}`);
  console.log("=========================================");
  console.log("   Terima kasih telah berbelanja!        ");
  console.log("=========================================");
}

// --- [LOGIKA TRANSAKSI & PENGURANGAN STOK] ---
// Fitur 6: Transaksi Kasir (pilih barang ke keranjang -> bayar -> cetak struk -> potong stok)
function transaksiKasir(): void {
  console.log("\n-----------------------------------------");
  console.log("             TRANSAKSI KASIR             ");
  console.log("-----------------------------------------");

  // Cek apakah ada barang yang stoknya tersedia
  const adaStokTersedia: boolean = daftarBarang.some((b) => b.tersedia && b.stockBarang > 0);
  if (!adaStokTersedia) {
    console.log("[Info] Semua stok barang sedang habis. Tidak dapat melakukan transaksi.");
    return;
  }

  tampilkanSemuaBarang();

  const keranjang: ItemKeranjang[] = [];
  let lanjutInput: boolean = true;

  // Tahap 1: Memasukkan barang ke keranjang belanja
  while (lanjutInput) {
    const idBeli: string = bacaTeksWajib("\nMasukkan ID Barang (atau ketik SELESAI untuk bayar): ").toUpperCase();

    if (idBeli === "SELESAI") {
      break;
    }

    const barang = daftarBarang.find((b) => b.idBarang.toUpperCase() === idBeli);
    if (!barang) {
      console.log(`[Error] Barang dengan ID "${idBeli}" tidak ditemukan!`);
      continue;
    }

    // Hitung stok tersisa setelah dikurangi item yang sudah masuk keranjang saat ini
    const itemDiKeranjang = keranjang.find((k) => k.idBarang === barang.idBarang);
    const sudahDipesan: number = itemDiKeranjang ? itemDiKeranjang.jumlahBeli : 0;
    const sisaStokBisaDibeli: number = barang.stockBarang - sudahDipesan;

    if (!barang.tersedia || sisaStokBisaDibeli <= 0) {
      console.log(`[Error] Stok "${barang.namaBarang}" sudah habis / mencapai batas maksimum keranjang!`);
      continue;
    }

    const qty: number = bacaAngkaValid(`Jumlah beli "${barang.namaBarang}" (maks ${sisaStokBisaDibeli}): `, false);
    if (qty > sisaStokBisaDibeli) {
      console.log(`[Error] Jumlah beli (${qty}) melebihi sisa stok yang tersedia (${sisaStokBisaDibeli})!`);
      continue;
    }

    // Masukkan ke keranjang atau tambahkan qty jika barang sudah ada di keranjang
    if (itemDiKeranjang) {
      itemDiKeranjang.jumlahBeli += qty;
      itemDiKeranjang.subtotal = itemDiKeranjang.jumlahBeli * itemDiKeranjang.hargaSatuan;
    } else {
      keranjang.push({
        idBarang: barang.idBarang,
        namaBarang: barang.namaBarang,
        hargaSatuan: barang.hargaBarang,
        jumlahBeli: qty,
        subtotal: barang.hargaBarang * qty,
      });
    }

    console.log(`[Keranjang] +${qty} ${barang.namaBarang} (${formatRupiah(barang.hargaBarang * qty)})`);

    const tanyaLanjut: string = bacaTeks("Tambah barang lain ke keranjang? (Y/N, default Y): ").toUpperCase();
    if (tanyaLanjut === "N") {
      lanjutInput = false;
    }
  }

  // Kasus tepi: user mengetik SELESAI saat keranjang masih kosong
  if (keranjang.length === 0) {
    console.log("\n[Info] Transaksi dibatalkan karena keranjang belanja kosong.");
    return;
  }

  // Tahap 2: Hitung total belanja & proses pembayaran
  let totalBelanja: number = 0;
  for (const item of keranjang) {
    totalBelanja += item.subtotal;
  }

  console.log(`\nTotal yang harus dibayar: ${formatRupiah(totalBelanja)}`);

  let uangBayar: number = 0;
  while (true) {
    uangBayar = bacaAngkaValid("Masukkan Uang Pembayaran (Rp) : ", false);
    if (uangBayar < totalBelanja) {
      console.log(`[Error] Uang pembayaran kurang ${formatRupiah(totalBelanja - uangBayar)}! Silakan masukkan nominal yang cukup.`);
    } else {
      break;
    }
  }

  // Tahap 3: Kurangi stok permanen di daftarBarang & cetak struk
  for (const item of keranjang) {
    const barangAsli = daftarBarang.find((b) => b.idBarang === item.idBarang);
    if (barangAsli) {
      barangAsli.stockBarang -= item.jumlahBeli;
      barangAsli.tersedia = barangAsli.stockBarang > 0;
    }
  }

  const kembalian: number = uangBayar - totalBelanja;
  cetakStrukTransaksi(keranjang, totalBelanja, uangBayar, kembalian);
}

// --- [TAMPILAN MENU UTAMA & LOOPING] ---
function tampilkanMenu(): void {
  const jumlahTersedia: number = daftarBarang.filter((b) => b.tersedia).length;
  const infoGudang: string = cekRingkasanToko(daftarBarang);

  console.log("\n=========================================");
  console.log("   KASIR & MANAJEMEN STOCK TOKO BRAWIJAYA");
  console.log("=========================================");
  console.log(`Jumlah barang : ${daftarBarang.length} (tersedia: ${jumlahTersedia})`);
  console.log(`Nilai stock   : ${formatRupiah(hitungTotalNilaiStok(daftarBarang))}`);
  console.log(`Status gudang : ${infoGudang}`);
  console.log("-----------------------------------------");
  console.log("1. Tambah Barang (Create)");
  console.log("2. Lihat Barang (Read)");
  console.log("3. Ubah Barang (Update)");
  console.log("4. Hapus Barang (Delete)");
  console.log("5. Cari Barang (Search)");
  console.log("6. Transaksi Kasir");
  console.log("7. Keluar");
}

// --- [LOOPING MENU UTAMA & SWITCH CASE] ---
function mainMenu(): void {
  inisialisasiKatalog();
  let berjalan: boolean = true;

  while (berjalan) {
    tampilkanMenu();
    const pilihan: string = bacaTeks("Pilih menu (1-7): ");

    switch (pilihan) {
      case "1":
        tambahBarang();
        break;
      case "2":
        lihatBarang();
        break;
      case "3":
        ubahBarang();
        bacaTeks("\nTekan Enter untuk kembali ke menu utama...");
        break;
      case "4":
        hapusBarang();
        bacaTeks("\nTekan Enter untuk kembali ke menu utama...");
        break;
      case "5":
        cariBarang();
        bacaTeks("\nTekan Enter untuk kembali ke menu utama...");
        break;
      case "6":
        transaksiKasir();
        bacaTeks("\nTekan Enter untuk kembali ke menu utama...");
        break;
      case "7":
        berjalan = false;
        console.log("Terima kasih. Program selesai.");
        break;
      default:
        if (pilihan === "") {
          console.log("Input kosong! Masukkan angka 1 sampai 7.");
        } else {
          console.log(`Pilihan "${pilihan}" tidak valid! Masukkan angka 1 sampai 7.`);
        }
    }
  }
}

mainMenu();