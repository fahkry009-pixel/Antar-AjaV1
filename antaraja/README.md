# AntarAja — Antar Cepat, Praktis, dan Terpercaya!

Aplikasi web (PWA) untuk jasa antar makanan, titipan belanja, dan antar barang di Winongan, Grati, Rejoso, dan Ranggeh.
Bisa dipasang di layar utama HP Android seperti aplikasi biasa. Hosting gratis di GitHub Pages.

## Langkah 1 — Buat akun dan repository
1. Daftar/masuk di https://github.com.
2. Klik tanda **+** di kanan atas, lalu **New repository**.
3. Isi **Repository name** dengan `antaraja`, pilih **Public**, **jangan** centang "Add a README", lalu **Create repository**.

## Langkah 2 — Upload project
Ekstrak file ZIP dulu sampai menjadi folder `antaraja`.

**Cara A (disarankan): memakai Git.** Buka terminal/Command Prompt di dalam folder `antaraja`, lalu jalankan satu per satu
(ganti `USERNAME` dengan nama pengguna GitHub Anda):
```
git init
git add .
git commit -m "AntarAja pertama"
git branch -M main
git remote add origin https://github.com/USERNAME/antaraja.git
git push -u origin main
```

**Cara B: lewat browser, tanpa Git.** Di halaman repository klik **uploading an existing file**, lalu tarik semua isi folder `antaraja`.
Perhatian: folder `.github` bersifat tersembunyi dan sering tidak ikut terpilih. Jika tidak muncul (Windows: tab *View* → centang *Hidden items*), buat manual:
**Add file → Create new file**, tulis nama `.github/workflows/deploy.yml`, tempel isi file tersebut, lalu **Commit changes**.
Pastikan perubahan masuk ke branch **main**.

## Langkah 3 — Aktifkan GitHub Pages (cukup sekali)
1. Di repository buka **Settings → Pages**.
2. Pada **Build and deployment → Source**, pilih **GitHub Actions**.

## Langkah 4 — Lihat hasil deployment
1. Buka tab **Actions**. Tunggu proses "Deploy AntarAja ke GitHub Pages" bertanda centang hijau (sekitar 1–2 menit).
2. Jika proses pertama gagal karena Pages belum aktif, selesaikan Langkah 3 lalu klik workflow tersebut → **Run workflow**.
3. Alamat website: `https://USERNAME.github.io/antaraja/` (juga tampil di langkah *deploy*).

## Langkah 5 — Buka di HP dan pasang ke layar utama
1. Buka alamat website di **Chrome Android**.
2. Tekan tombol **Pasang AntarAja** di tab Profil, atau menu **⋮ → Pasang aplikasi / Tambahkan ke layar utama**.
3. Buka ikon AntarAja dari layar utama. Tampilan penuh tanpa address bar.

## Memperbarui website
Ubah file, lalu jalankan:
```
git add .
git commit -m "Pembaruan"
git push
```
GitHub Actions akan memasang versi baru otomatis. Jika HP masih menampilkan versi lama, tutup aplikasi lalu buka lagi.

## Pengaturan yang sering diubah
- Nomor WhatsApp, layanan, penyedia peta/pencarian/rute: `js/config.js`
- Tarif: `js/pricing.js` — Jam buka: `js/operational-hours.js`

## Catatan penting layanan eksternal
- Peta, pencarian alamat, GPS, rute, dan WhatsApp **butuh internet**. Saat offline hanya tampilan dasar yang terbuka.
- Memakai server publik gratis: tile OpenStreetMap, Nominatim (maks. 1 permintaan/detik), dan server demo OSRM (hanya untuk pemakaian ringan, tanpa jaminan). Jika pesanan sudah ramai, ganti penyedia di `js/config.js`.
- Rute OSRM demo memakai profil kendaraan roda empat, jadi bisa sedikit berbeda dari rute motor.
- Leaflet dimuat dari unpkg.com (versi 1.9.4).
