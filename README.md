# Dimsumin

Katalog dimsum dengan keranjang belanja dan pemesanan melalui WhatsApp. Pembeli bisa mencari menu, memilih tambahan dan jumlah, lalu memilih waktu antar. Saat checkout, aplikasi menyiapkan pesan berisi rincian pesanan untuk dikirim pembeli.

## Menjalankan secara lokal

Gunakan Node.js 22 dan npm.

```bash
npm ci
npm run dev
```

Buka [localhost:3000](http://localhost:3000). Jalankan `npm run build` untuk membuat versi produksi dan `npm run preview` untuk memeriksanya.

Data produk, kategori, dan harga dapat diubah di `data.json`. Tujuan WhatsApp ditentukan oleh `WHATSAPP_NUMBER` di `constants.ts`. Pakai nomor yang kamu kelola sebelum menerbitkan salinan aplikasi atau menguji checkout. Alur katalog dan checkout berjalan tanpa konfigurasi Gemini.

## Lisensi

Kode aplikasi asli tersedia di bawah [lisensi MIT](LICENSE). Merek Dimsumin, foto produk, dan aset pihak ketiga dikecualikan dari lisensi ini.
