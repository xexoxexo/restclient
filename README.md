# Bitquery Explorer (restclient)

Rest client berbasis **Laravel 12** untuk membaca data blockchain dari API publik [Bitquery](https://bitquery.io) (GraphQL V2), lalu menampilkannya sebagai tabel, grafik, dan penjelasan yang mudah dipahami. Login memakai [Dynamic](https://www.dynamic.xyz) (wallet atau email).

Proyek ini dibuat untuk tugas rest client pada mata kuliah Pengujian Perangkat Lunak, Sistem Informasi, UNP Kediri. Cabang utama repository ini bernama `rest`.

## Fitur

| Halaman | URL | Isi |
|---|---|---|
| Trade terbaru | `/trades` | Swap DEX terakhir per jaringan, ringkasan, dan grafik per DEX |
| Token teratas | `/tokens` | Token dengan volume USD terbesar dalam 1, 6, atau 24 jam |
| Cek wallet | `/wallet` | Transfer masuk dan keluar sebuah alamat wallet |

Fitur pendukung:

- Pencarian cepat **Ctrl+K**: tempel alamat wallet, kode transaksi, atau nama token.
- **Live Feed** (`/trades/feed`): tabel trade diperbarui otomatis, hanya untuk pengguna yang sudah masuk.
- Login dengan **Dynamic**: wallet yang terpasang, wallet HP lewat QR (WalletConnect), atau email.
- Tautan ke penjelajah blockchain dan tombol Salin untuk kode panjang.
- Tampilan gelap yang responsif, dengan penjelasan istilah di setiap halaman.

## Teknologi

- PHP 8.2+, Laravel 12
- Bitquery GraphQL V2 (dipanggil dari server dengan `Http` Laravel)
- Dynamic JavaScript SDK (dibundel dengan Vite), token diverifikasi dengan `firebase/php-jwt`
- Bootstrap 5 dan Chart.js (dari CDN)
- PHPUnit 11 dan GitHub Actions

## Cara menjalankan

Prasyarat: PHP 8.2+, Composer, Node.js 18+.

```bash
git clone https://github.com/xexoxexo/restclient.git
cd restclient

composer install
npm install

cp .env.example .env
php artisan key:generate
```

Isi `.env` (lihat tabel di bawah), lalu bangun modul login dan jalankan server:

```bash
npm run build:dynamic
php artisan serve
```

Buka http://127.0.0.1:8000. Ulangi `npm run build:dynamic` hanya kalau `resources/js/dynamic-auth.js` berubah.

## Konfigurasi `.env`

| Variabel | Keterangan |
|---|---|
| `BITQUERY_TOKEN` | Access token Bitquery (berawalan `ory_at_`). Rahasia, jangan di-commit. |
| `DYNAMIC_ENVIRONMENT_ID` | Environment ID dari https://console.dynamic.xyz (tambahkan barisnya kalau belum ada) |
| `CACHE_STORE` | Gunakan `file` |
| `SESSION_DRIVER` | Gunakan `file` |
| `BITQUERY_CACHE_TTL` | Lama cache data, dalam detik (bawaan 300) |
| `BITQUERY_LIVE_INTERVAL` | Selang pembaruan Live Feed, dalam detik (bawaan 30) |

### Menyiapkan Bitquery

1. Buat akun di https://account.bitquery.io.
2. Buka **Authorization**, **Applications**, buat aplikasi baru (usage type **Manual**).
3. Buka **Authorization**, **Tokens**, lalu **Generate New Token** dan salin tokennya ke `.env`.

Paket percobaan Bitquery terbatas, jadi hasil query disimpan di cache dan dipakai bersama semua pengunjung.

### Menyiapkan Dynamic

Di https://console.dynamic.xyz:

1. Salin **Environment ID** (menu Developers, API).
2. Aktifkan chain **EVM** dan metode masuk **Email**.
3. Tambahkan `http://127.0.0.1:8000` dan `http://localhost:8000` ke **Allowed Origins**.
4. Simpan token di penyimpanan aplikasi (bukan cookie), dan biarkan MFA serta device registration mati.

## Struktur proyek

```
app/
  Exceptions/          BitqueryException, DynamicAuthException
  Http/Controllers/    BitqueryController (3 halaman, Live Feed), DynamicAuthController (login)
  Http/Middleware/     RequireLogin (melindungi Live Feed)
  Models/              User
  Providers/           AppServiceProvider
  Services/            BitqueryService (query GraphQL, cache), DynamicJwtVerifier (verifikasi token)
config/                bitquery.php, dynamic.php
resources/views/       Layout, halaman (trades, tokens, wallet), dan partial Blade
resources/js/          dynamic-auth.js (modul login, dibundel Vite)
public/css, public/js  explorer.css dan explorer.js (dipakai Blade lewat asset())
tests/                 Unit/ dan Feature/ (PHPUnit)
.github/workflows/     ci.yaml (GitHub Actions)
vite.dynamic.config.js Konfigurasi build modul login
```

## Pengujian

Mengikuti alur materi Pengujian Perangkat Lunak: **tentukan skenario (validator) dahulu, jalankan kode yang diuji, lalu baca laporan**.

```bash
php artisan test
```

| Jenis | Skenario (validator) | Berkas |
|---|---|---|
| Unit test (white box) | `BitqueryException` dan `DynamicAuthException` bisa dibuat dan dilempar dengan pesan yang benar | `tests/Unit/AppComponentsTest.php` |
| Unit test (white box) | Model `User` menyimpan atribut, kelas service tersedia, token tidak valid ditangani dengan aman | `tests/Unit/AppComponentsTest.php` |
| Feature test (black box) | `/trades`, `/tokens`, dan `/wallet` dapat diakses (HTTP 200) | `tests/Feature/WebRoutesTest.php` |
| Feature test (black box) | Live Feed tanpa login ditolak (HTTP 401 dengan pesan yang jelas), dengan sesi login lolos | `tests/Feature/WebRoutesTest.php` |
| Feature test (black box) | Rute `/auth/dynamic` dan `/auth/logout` ada | `tests/Feature/WebRoutesTest.php` |
| Feature test (black box) | Middleware `RequireLogin` menolak tamu dan mengizinkan sesi yang sudah masuk | `tests/Feature/AppHttpTest.php` |
| Feature test (black box) | Halaman utama `/` dialihkan ke `/trades` | `tests/Feature/ExampleTest.php` |

## CI (GitHub Actions)

Workflow `.github/workflows/ci.yaml` ("Laravel CI") berjalan otomatis setiap push dan pull request ke cabang `rest` dan `main`:

1. Menyiapkan PHP 8.2 dan Node.js 22
2. `composer install`, lalu memeriksa kepatuhan PSR-4 (`composer dump-autoload --strict-psr`)
3. `php artisan key:generate`
4. `npm ci`, membangun modul login Dynamic dan aset Vite
5. Menyiapkan database SQLite
6. Menjalankan semua tes dengan `php artisan test`

Hasilnya terlihat di tab **Actions** repository ini.

## Keamanan

- Token Bitquery hanya ada di server dan tidak pernah dikirim ke browser.
- Token login dari Dynamic diverifikasi di server: tanda tangan (RS256), penerbit, masa berlaku, dan scope.
- Pesan error untuk pengunjung tidak membocorkan detail teknis. Detail hanya tampil saat `APP_DEBUG=true`.
- Cache bersama dengan data cadangan, serta batas permintaan per IP, melindungi kuota API.
- Jangan commit file `.env`. Untuk produksi, atur `APP_ENV=production`, `APP_DEBUG=false`, dan pakai HTTPS.

## Tim

- [@xexoxexo](https://github.com/xexoxexo)
- [@Fallneush](https://github.com/Fallneush)
- [@alyssakece](https://github.com/alyssakece)
- [@ayu-lestari-20](https://github.com/ayu-lestari-20)


<p align="center"><a href="https://laravel.com" target="_blank"><img src="https://raw.githubusercontent.com/laravel/art/master/logo-lockup/5%20SVG/2%20CMYK/1%20Full%20Color/laravel-logolockup-cmyk-red.svg" width="400" alt="Laravel Logo"></a></p>

<p align="center">
<a href="https://github.com/laravel/framework/actions"><img src="https://github.com/laravel/framework/workflows/tests/badge.svg" alt="Build Status"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://img.shields.io/packagist/dt/laravel/framework" alt="Total Downloads"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://img.shields.io/packagist/v/laravel/framework" alt="Latest Stable Version"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://img.shields.io/packagist/l/laravel/framework" alt="License"></a>
</p>

## About Laravel

Laravel is a web application framework with expressive, elegant syntax. We believe development must be an enjoyable and creative experience to be truly fulfilling. Laravel takes the pain out of development by easing common tasks used in many web projects, such as:

- [Simple, fast routing engine](https://laravel.com/docs/routing).
- [Powerful dependency injection container](https://laravel.com/docs/container).
- Multiple back-ends for [session](https://laravel.com/docs/session) and [cache](https://laravel.com/docs/cache) storage.
- Expressive, intuitive [database ORM](https://laravel.com/docs/eloquent).
- Database agnostic [schema migrations](https://laravel.com/docs/migrations).
- [Robust background job processing](https://laravel.com/docs/queues).
- [Real-time event broadcasting](https://laravel.com/docs/broadcasting).

Laravel is accessible, powerful, and provides tools required for large, robust applications.

## Learning Laravel

Laravel has the most extensive and thorough [documentation](https://laravel.com/docs) and video tutorial library of all modern web application frameworks, making it a breeze to get started with the framework.

You may also try the [Laravel Bootcamp](https://bootcamp.laravel.com), where you will be guided through building a modern Laravel application from scratch.

If you don't feel like reading, [Laracasts](https://laracasts.com) can help. Laracasts contains thousands of video tutorials on a range of topics including Laravel, modern PHP, unit testing, and JavaScript. Boost your skills by digging into our comprehensive video library.

## Laravel Sponsors

We would like to extend our thanks to the following sponsors for funding Laravel development. If you are interested in becoming a sponsor, please visit the [Laravel Partners program](https://partners.laravel.com).

### Premium Partners

- **[Vehikl](https://vehikl.com/)**
- **[Tighten Co.](https://tighten.co)**
- **[WebReinvent](https://webreinvent.com/)**
- **[Kirschbaum Development Group](https://kirschbaumdevelopment.com)**
- **[64 Robots](https://64robots.com)**
- **[Curotec](https://www.curotec.com/services/technologies/laravel/)**
- **[Cyber-Duck](https://cyber-duck.co.uk)**
- **[DevSquad](https://devsquad.com/hire-laravel-developers)**
- **[Jump24](https://jump24.co.uk)**
- **[Redberry](https://redberry.international/laravel/)**
- **[Active Logic](https://activelogic.com)**
- **[byte5](https://byte5.de)**
- **[OP.GG](https://op.gg)**

## Contributing

Thank you for considering contributing to the Laravel framework! The contribution guide can be found in the [Laravel documentation](https://laravel.com/docs/contributions).

## Code of Conduct

In order to ensure that the Laravel community is welcoming to all, please review and abide by the [Code of Conduct](https://laravel.com/docs/contributions#code-of-conduct).

## Security Vulnerabilities

If you discover a security vulnerability within Laravel, please send an e-mail to Taylor Otwell via [taylor@laravel.com](mailto:taylor@laravel.com). All security vulnerabilities will be promptly addressed.

## License

The Laravel framework is open-sourced software licensed under the [MIT license](https://opensource.org/licenses/MIT).
