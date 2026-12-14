# SmartTrack Home — Blynk IoT Dashboard

Dashboard web responsif untuk prototipe monitoring kendaraan. Project ini memakai Node.js + Express sebagai backend proxy agar Blynk Auth Token tidak dikirim ke browser.

## 1. Kebutuhan
- Node.js 18 atau lebih baru
- Akun Blynk IoT dan Device Auth Token
- Device/Template Blynk dengan datastream yang sesuai

## 2. Jalankan di komputer
1. Ekstrak ZIP.
2. Buka terminal di folder project.
3. Jalankan `npm install`.
4. Salin `.env.example` menjadi `.env`.
5. Isi `BLYNK_AUTH_TOKEN` dengan Device Auth Token dari Blynk Console.
6. Sesuaikan virtual pin di `.env`.
7. Jalankan `npm start`.
8. Buka `http://localhost:3000`.

Tanpa token, website tetap bisa dibuka dalam mode demo. Angka/koordinat demo bukan data kendaraan nyata.

## 3. Mapping datastream Blynk
Mapping awal pada project:
- V0 = Latitude
- V1 = Longitude
- V2 = Sensor getaran (0 normal, 1 terdeteksi)
- V3 = Kamera (0 standby, 1 aktif)
- V4 = Status GPS (teks/angka)
- V5 = Status perangkat (teks/angka)

Jika datastream lokasi Blynk Anda berupa satu Location datastream, sesuaikan mapping dan parsing lokasi pada `server.js`. Format data lokasi dapat berbeda bergantung konfigurasi datastream dan respons API.

Backend membaca `GET https://blynk.cloud/external/api/getAll?token=...`. Jika memakai server Blynk regional/custom, ubah `BLYNK_BASE_URL`.

## 4. Upload ke hosting
Pilih hosting yang mendukung aplikasi Node.js (VPS, Render, Railway, atau layanan Node.js hosting). Upload folder project, jalankan `npm install`, lalu set environment variables dari `.env.example` pada dashboard hosting. Jangan upload file `.env` ke repositori publik.

Hosting static-only seperti GitHub Pages tidak dapat menjalankan `server.js`; untuk itu backend harus di-host terpisah dan frontend perlu diarahkan ke URL backend.

## 5. Penting sebelum dipakai sungguhan
- Pastikan nama dan tipe datastream sesuai dengan mapping.
- Jangan pernah membagikan Device Auth Token di chat, screenshot, atau source code frontend.
- SIM800L sendiri adalah modul komunikasi GSM/GPRS; pastikan perangkat benar-benar mengirim koordinat GPS dari modul GPS/GNSS yang sesuai ke Blynk.
- Status kamera pada dashboard hanya indikator dari datastream. Feed video tidak otomatis tersedia dari Blynk; kamera perlu server/streaming atau penyimpanan terpisah.
- Riwayat aktivitas di versi awal dibuat dari perubahan status saat dashboard aktif, belum merupakan arsip permanen di database.
- Untuk produksi, tambahkan autentikasi pengguna, database, HTTPS, pembatasan akses per kendaraan, dan validasi perangkat.
