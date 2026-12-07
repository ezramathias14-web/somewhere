# SOMEWHERE — Find places that feel like you

Platform discovery tempat berbasis mood untuk Jakarta: sebuah panduan editorial independen yang membantu orang menemukan tempat berdasarkan suasana hati, pengalaman yang diinginkan, dan aktivitas — bukan sekadar direktori bisnis.

## Teknologi yang dipakai

| Lapisan | Teknologi |
|---|---|
| **Frontend** | React + TypeScript (aplikasi single-page, komponen modular per halaman) |
| **Backend** | Bun + TypeScript — server actions di `server/src/actions.ts` (semua logika bisnis dan akses data jalan di server, bukan di browser) |
| **Database** | SQLite (server-side, file `app.db`) via **Drizzle ORM** — skema di `server/src/schema.ts`, migrasi di `drizzle/` |
| **Peta** | MapViewer bawaan platform (SDK) dengan pin bernomor dan fallback peta statis |
| **Akun** | Identitas terverifikasi platform (pemilik space = editor/admin; otorisasi ditegakkan di server) |

### Adaptasi dari spesifikasi awal

Spesifikasi produk awal menargetkan Next.js + Supabase/PostgreSQL/PostGIS + MapLibre. Implementasi ini memakai stack platform yang setara (React + server actions + SQLite/Drizzle, MapViewer SDK, identitas platform). Admin diringkas menjadi satu Editor's Desk, bukan rute CRUD terpisah.

## Fitur utama

- **Homepage editorial:** hero "Not every place is just a place." dengan folio line "Field Notes / 001", foto Jakarta sebagai editorial plate dengan caption, section bernomor (N° 01–06), tekstur grain kertas.
- **Mood discovery (6 mood):** Slow Mornings, Quiet Corners, Somewhere to Think, Creative Energy, A Little Escape, After Hours — tiap mood punya halaman dengan tempat yang diurutkan plus alasan kecocokan.
- **Discovery engine:** pencarian (debounced, dengan saran), filter kombinasi (mood, kategori, kawasan, budget, indoor/outdoor, ketenangan), sorting, dan ranking berbasis aturan yang bisa dijelaskan (mood 35%, aktivitas 25%, lokasi 20%, budget 10%, kualitas editorial 10%).
- **Surprise Me:** rekomendasi acak yang menghormati filter aktif, tidak langsung mengulang tempat yang sama, dan menjelaskan kenapa tempat itu cocok.
- **Place Detail:** foto cover besar, deskripsi editorial, "Why we love this place", tag suasana, galeri foto, alamat, jam buka, peta, directions, website, Instagram, simpan/tambah ke koleksi, tempat serupa. Fakta terverifikasi beserta tanggal verifikasi ditampilkan; data yang belum terverifikasi ditandai.
- **Koleksi editorial:** A Slow Sunday, Places to Get Lost, The Quiet Side of the City, Coffee and Conversations, Somewhere Beyond the Ordinary.
- **Panduan kota & kawasan:** Jakarta plus 10 panduan kawasan (Menteng, Cikini, Blok M, Kemang, Kota Tua, Senopati, Glodok, dan lainnya).
- **Cerita editorial:** 3 artikel tentang tempat, kawasan, dan budaya lokal.
- **Peta interaktif:** pin bernomor, filter kategori dan mood, daftar tempat, fallback peta statis.
- **Fitur personal:** Saved places, My Collections (koleksi pribadi, privat/publik), Journal pribadi, History yang bisa dihapus.
- **Submit a Place:** form usulan tempat dengan validasi, tersimpan sebagai pending untuk editor (ada batas per pengguna).
- **Newsletter:** formulir langganan yang tersimpan di database.
- **Editor's Desk (pemilik):** statistik konten, review submission, dan kontrol publish/archive.

## Kualitas konten

Katalog awal berisi 19 tempat Jakarta yang sudah terverifikasi lewat places graph (nama, alamat, jam buka, koordinat, tautan website/Instagram adalah data asli tempat tersebut) — tanpa rating, ulasan, atau statistik yang dikarang. Setiap tempat punya foto asli, deskripsi editorial, dan sumber yang bisa dilacak. Tempat yang tidak bisa diverifikasi tidak dimasukkan.

## Struktur proyek

- `client/` — aplikasi React
  - `src/views/` — halaman: Home, Discover, Moods, PlaceDetail, Collections, Guides, MapExplore, Personal, Pages
  - `src/images.ts` — pemetaan tempat → foto
  - `src/api.ts` — client RPC ke server actions
- `server/src/` — backend
  - `actions.ts` — semua server actions
  - `schema.ts` — skema database Drizzle
  - `catalog.ts` — katalog 19 tempat, 6 mood, 5 koleksi, 3 cerita
- `drizzle/` — migrasi database (0001–0003; 0003 merapikan katalog mood menjadi 6 mood editorial)
- `DATA-PLAN.md` — dokumentasi arsitektur data

## Tabel database

`places`, `place_photos`, `categories`, `moods`, `place_moods`, `experiences`, `place_experiences`, `collections`, `collection_places`, `bookmarks`, `visits`, `journal_entries`, `submissions`, `editorial_stories`, `newsletter_subscribers`, `search_history`, `cities`, `neighborhoods`, `profiles`, `user_collections`.

## Menjalankan

Install dependensi dengan Bun, lalu lihat `scripts` di `package.json` untuk perintah menjalankan dan build. Migrasi database diterapkan lewat Drizzle; katalog di-seed sekali saat pertama dibuka; data pengguna tersimpan di SQLite (`app.db`, tidak ikut di-commit).

## Catatan

Foto tempat di `client/src/assets/` **tidak termasuk** dalam push ini karena berupa file biner — salin folder tersebut dari proyek asli sebelum menjalankan. `app.db` juga sengaja tidak ikut di-commit.
