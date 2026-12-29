# Internal Request Hub

Aplikasi web internal PT KotaGede Jewellery untuk mengajukan, melacak, dan menangani request terkait sistem: pembuatan sistem baru, pengembangan sistem yang sudah ada, dan laporan error/bug.

## Kegunaan

Tanpa satu tempat bersama, request mudah tercecer di chat pribadi dan pemohon sulit mengetahui perkembangannya. Aplikasi ini:

- mengumpulkan semua request di satu tempat dengan nomor tiket;
- memudahkan karyawan non-teknis melapor dengan bahasa sehari-hari;
- memberi tim engineer satu dashboard untuk meninjau dan memperbarui tiket;
- menunjukkan sistem apa saja yang dimiliki dan pekerjaan yang sedang berjalan di masing-masing;
- memungkinkan pemohon memantau progres tanpa harus bertanya langsung.

## Pengguna

| Peran | Login | Yang dapat dilakukan |
| --- | --- | --- |
| Requester | Tidak | Mengirim request dan memantau progres melalui tautan pelacakan. |
| Engineer | Ya | Melihat, mencari, dan memperbarui tiket, serta melihat daftar sistem. |
| Admin | Ya | Semua akses engineer, ditambah mengelola daftar sistem dan user engineer. |

## Cara kerja

1. Requester membuka halaman utama, memilih jenis request, lalu mengisi formulir.
2. Aplikasi memvalidasi data, membuat nomor tiket dengan tanggal WIB (contoh: `IRH-20261228-001`), dan menyimpannya ke Google Sheets.
3. Notifikasi tiket baru dikirim ke WhatsApp melalui Fonnte. Jika pengiriman gagal, tiket tetap tersimpan.
4. Requester membuka tautan pelacakan dari halaman konfirmasi. **Simpan tautan ini**, karena tiket tidak dapat dicari dengan nomor tiket.
5. Engineer meninjau tiket, lalu memperbarui status dan progres.
6. Pembaruan langsung dapat dilihat requester saat membuka atau memuat ulang halaman pelacakan.

## Fitur

### Pengajuan request

| Jenis | Informasi utama yang diminta |
| --- | --- |
| Sistem Baru | Nama kebutuhan, masalah saat ini, hasil yang diharapkan, calon pengguna, urgensi, dan deadline (opsional). |
| Pengembangan Sistem | Sistem terkait, perubahan yang diinginkan, alasan, dan urgensi. |
| Error / Bug | Sistem bermasalah, kejadian, sejak kapan, dampak pada pekerjaan, dan keterangan tambahan (opsional). |

Semua formulir meminta nama dan divisi, serta menerima tautan lampiran (opsional).

### Pelacakan

- Menampilkan status, tahap pengerjaan, pesan progres, waktu pembaruan, dan riwayat tiket.
- Tautan memakai token acak, sehingga tidak dapat ditebak dari nomor tiket.
- Klasifikasi teknis dan nama engineer tidak ditampilkan kepada requester.

### Dashboard engineer

- Ringkasan berisi antrean kerja: tiket yang perlu ditinjau, lalu tiket yang dijadwalkan atau dikerjakan beserta posisi tahapnya. Tiket yang paling lama menunggu tampil paling atas.
- Koreksi isi request oleh engineer, misalnya salah tulis nama atau divisi. Isi sebelumnya dan nama pengoreksi tercatat di riwayat internal. Jenis request tidak dapat diganti.
- Pencarian tiket serta filter jenis request, status, dan divisi.
- Detail lengkap pengajuan dan riwayat perubahan.
- Pembaruan status, tahap pengerjaan, sistem terkait, progres untuk requester, dan klasifikasi teknis internal.
- Jika tiket sudah diperbarui orang lain sejak dibuka, penyimpanan ditahan sampai versi terbaru dimuat. Isian yang sudah diubah tetap ada.
- Saat sesi berakhir (8 jam), engineer dapat masuk lagi tanpa meninggalkan halaman atau kehilangan isian.

### Manajemen sistem

Satu sistem dapat memiliki banyak tiket. Halaman **Sistem** menampilkan semua sistem beserta tipe, kondisi, jumlah pekerjaan aktif, dan tahapnya. Detail tiap sistem memuat URL produksi, pekerjaan aktif, dan riwayat pekerjaannya.

Kondisi dihitung dari tiket, tidak diisi manual:

- **Dalam pengembangan:** ada tiket Sistem Baru yang terhubung dan belum selesai atau dibatalkan.
- **Berjalan:** selain kondisi di atas, termasuk saat ada pengembangan atau perbaikan bug.

Tiket pengembangan dan bug terhubung otomatis jika nama sistemnya sama dengan daftar. Tiket Sistem Baru dihubungkan dengan cara ini: admin menambahkan sistemnya, lalu engineer memilihnya pada kolom **Sistem terkait** di detail tiket.

### Administrasi (khusus admin)

- **Sistem:** menambah sistem, mengubah nama, tipe, dan URL produksi, menentukan apakah sistem tampil di formulir, dan menghapus sistem. Nama sistem tidak boleh sama, dan tiket yang terhubung tetap terhubung saat namanya diubah.
- **Pengguna:** menambah user, mengubah nama dan role, mengatur ulang password, mengaktifkan/menonaktifkan, dan menghapus user. Username tidak dapat diubah. Minimal satu admin aktif harus selalu tersedia.
- **Tiket:** menghapus tiket uji coba, ganda, atau spam. Tiket yang dihapus hilang dari daftar dan pelacakan, tetapi barisnya tetap ada di spreadsheet, nomornya tidak dipakai ulang, dan admin dapat memulihkannya lewat filter status **Dihapus**. Request yang tidak dikerjakan cukup diberi status Ditolak / Dibatalkan.

### Keamanan

- Password disimpan dalam bentuk hash (scrypt).
- Sesi login memakai cookie HTTP-only yang berlaku 8 jam. Status aktif dan role user diperiksa ulang pada setiap akses.
- Login dibatasi 5 kali gagal dalam 15 menit per alamat klien.

## Status tiket

| Status | Arti |
| --- | --- |
| Baru | Tiket masuk dan belum ditinjau. |
| Ditinjau | Engineer sedang memahami request. |
| Menunggu Informasi | Requester perlu memberikan informasi tambahan. |
| Dijadwalkan | Request diterima dan menunggu pengerjaan. |
| Dikerjakan | Pengerjaan atau investigasi sedang berlangsung. |
| Selesai | Request atau perbaikan telah selesai. |
| Ditolak / Dibatalkan | Request tidak dikerjakan. |

### Tahap pengerjaan

Saat berstatus **Dikerjakan**, tiket Sistem Baru dan Pengembangan dapat diberi tahap sesuai skema Divisi IT. Tahap terhapus otomatis jika statusnya berubah, dan tidak berlaku untuk tiket bug.

| Tahap | Pekerjaan |
| --- | --- |
| PRD & Aset | Dokumen bisnis (PRD) dan pengumpulan aset |
| Inisialisasi | Desain sistem, arsitektur, database, dan tech stack |
| Pengembangan | Mockup/desain UI, backend, dan database |
| Testing | Testing dan review setiap fitur atau modul, serta UAT AI |
| UAT | Pengujian oleh user dan debugging |

Setelah UAT selesai, ubah status tiket menjadi **Selesai**. Pekerjaan maintenance berikutnya dicatat sebagai tiket baru.

## Teknologi dan struktur

Next.js App Router, React, TypeScript, Tailwind CSS v4, shadcn/ui, Zod, dan Vitest. Data disimpan di Google Sheets, tanpa database.

```text
src/app/                 Halaman dan API
src/components/          Tampilan requester, engineer/admin, dan komponen bersama
src/lib/domain/          Validasi dan aturan bisnis
src/lib/infrastructure/  Integrasi Google Sheets dan Fonnte
src/lib/security/        Sesi dan pembatasan login
```

Tab berikut dibuat otomatis di spreadsheet saat pertama kali dibutuhkan:

| Tab | Isi |
| --- | --- |
| `Tickets` | Data tiket |
| `TicketEvents` | Riwayat perubahan tiket |
| `Systems` | Daftar sistem, termasuk tipe dan URL produksi |
| `EngineerUsers` | User engineer dan admin |

> Ubah tiket melalui dashboard, bukan langsung di spreadsheet. Aplikasi membaca tiket dari kolom `payload`, sehingga perubahan manual pada kolom lain tidak berpengaruh.

## Menjalankan aplikasi

1. Aktifkan Google Sheets API pada project Google Cloud dan siapkan service account.
2. Bagikan spreadsheet kepada email service account tersebut sebagai **Editor**.
3. Buat file `.env.local` di root project:

   | Variabel | Wajib | Keterangan |
   | --- | --- | --- |
   | `GOOGLE_SHEETS_ID` | Ya | ID spreadsheet |
   | `GOOGLE_SERVICE_ACCOUNT_EMAIL` | Ya | Email service account |
   | `GOOGLE_PRIVATE_KEY` | Ya | Private key service account; baris baru boleh ditulis sebagai `\n` |
   | `AUTH_SECRET` | Ya | Teks acak minimal 32 karakter untuk menandatangani sesi |
   | `INITIAL_ADMIN_PASSWORD` | Ya, untuk setup awal | Password akun `admin` pertama, minimal 12 karakter |
   | `FONNTE_TOKEN` | Tidak | Token Fonnte |
   | `FONNTE_TARGET` | Tidak | Nomor atau ID grup WhatsApp tujuan |

   Notifikasi WhatsApp hanya aktif jika kedua variabel Fonnte diisi. Untuk pengembangan, gunakan spreadsheet terpisah dari production.

4. Pasang dependensi dan jalankan:

   ```bash
   npm install
   npm run dev
   ```

5. Buka `http://localhost:3000`. Engineer masuk melalui `/login`. Akun `admin` dibuat otomatis jika belum ada user.

Jangan menyimpan token, password, atau private key di source code, dan jangan melakukan commit pada `.env.local`.

## Pemeriksaan kode

```bash
npm test
npm run lint
npm run build
```

## Deployment

Setiap push ke `main` otomatis di-deploy ke VPS dengan Docker Compose melalui [GitHub Actions](.github/workflows/deploy.yml). Test, lint, dan type check dijalankan lebih dulu; jika salah satunya gagal, deploy tidak berjalan. File Docker tidak disimpan di repository ini.

## Keterbatasan saat ini

- Lampiran hanya berupa tautan; unggah file belum tersedia.
- Tautan pelacakan yang hilang tidak dapat dipulihkan sendiri oleh requester.
- Notifikasi WhatsApp hanya dikirim untuk tiket baru, bukan perubahan status.
- Nomor tiket dijamin unik selama hanya satu instance aplikasi yang menulis ke spreadsheet yang sama.

## Dokumen terkait

- [PRODUCT.md](PRODUCT.md): tujuan dan prinsip produk
- [PRD](docs/PRD-ticketing-request.md): kebutuhan awal; sebagian belum sesuai dengan implementasi
- [DESIGN.md](DESIGN.md): panduan desain
- [AGENTS.md](AGENTS.md): aturan kerja untuk AI agent
