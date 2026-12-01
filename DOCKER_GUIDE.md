# Panduan Lengkap Hosting di Docker: Pusat Informasi Sekolah

Dokumentasi ini menjelaskan langkah demi langkah untuk melakukan hosting dan deployment aplikasi web **Pusat Informasi Sekolah** menggunakan **Docker** dan **Docker Compose** baik di komputer lokal (*Localhost*) maupun di server produksi (*VPS Ubuntu/Debian/CentOS*).

---

## 1. Arsitektur Layanan Docker

Dalam setup ini, Docker menjalankan 3 layanan kontainer yang terhubung dalam satu jaringan virtual (`school_network`):

1. **`sekolah_backend_api` (Golang 1.23)**:
   - Menjalankan REST API server berbasis Go Fiber.
   - Terkoneksi aman ke database **Neon PostgreSQL (port 5432, TLS 1.3 / SSL Mode Require)**.
   - Mengelola otentikasi JWT dan query anti-SQL Injection.

2. **`sekolah_frontend_web` (ReactJS 19 + Vite)**:
   - Dibangun dengan multi-stage build Node.js dan disajikan via Nginx ringan.
   - Menyediakan fitur ekspor Excel (.xlsx), kalender event, pembagian kelas, kegiatan pagi, dan mode Smart TV.

3. **`sekolah_reverse_proxy` (Nginx Gateway)**:
   - Berjalan pada port `80` (HTTP) dan `443` (HTTPS).
   - Meneruskan request `/` ke frontend dan `/api/` ke backend Golang.

---

## 2. File Konfigurasi yang Tersedia

- `docker-compose.yml` : File orkestrasi utama.
- `docker/Dockerfile` : Multi-stage build untuk Backend Golang (non-root unprivileged).
- `docker/Dockerfile.frontend` : Multi-stage build untuk Frontend React.
- `docker/nginx.conf` : Konfigurasi reverse proxy dan gzip security headers.
- `.env.docker.example` : Template variabel lingkungan (kredensial Neon & JWT).
- `database/schema.sql` : Skema tabel DDL PostgreSQL untuk Neon.
- `deploy.sh` : Script otomatisasi deployment 1-perintah.

---

## 3. Langkah Hosting di Komputer Lokal (Localhost)

### Langkah 1: Siapkan File Konfigurasi `.env`
Buka terminal pada folder proyek ini, lalu salin file template:
```bash
cp .env.docker.example .env
```
Buka file `.env` dan masukkan data koneksi dari database Neon Anda:
```env
NEON_DB_HOST=ep-young-pond-a1b2c3d4.ap-southeast-1.aws.neon.tech
NEON_DB_PORT=5432
NEON_DB_USER=neondb_owner
NEON_DB_PASSWORD=password_database_neon_anda
NEON_DB_NAME=schooldb
NEON_DB_SSLMODE=require
JWT_SECRET_KEY=kunci_rahasia_sekolah_super_aman_2026_xyz
```

### Langkah 2: Migrasi Skema ke Neon DB (Hanya Sekali)
1. Buka dashboard [Neon.tech](https://console.neon.tech).
2. Pilih project Anda $\rightarrow$ Buka menu **SQL Editor**.
3. Buka file `database/schema.sql`, salin seluruh isinya dan jalankan (*Run*) di Neon.

### Langkah 3: Build & Jalankan Docker
Cukup jalankan satu perintah:
```bash
docker compose up -d --build
```
Atau menggunakan script helper:
```bash
chmod +x deploy.sh
./deploy.sh
```

### Langkah 4: Buka di Browser
- **Portal Web**: [http://localhost](http://localhost) (atau `http://localhost:3000`)
- **Backend API**: [http://localhost:8080/api/v1](http://localhost:8080/api/v1)
- **Health Check**: [http://localhost:8080/health](http://localhost:8080/health)

---

## 4. Panduan Hosting di Server VPS Publik (Ubuntu / Debian)

Jika Anda ingin menayangkan website sekolah ke internet publik (misal: di DigitalOcean, AWS EC2, Linode, IDCloudHost, atau Biznet):

### A. Persiapan Server VPS
1. Masuk ke server via SSH:
   ```bash
   ssh root@IP_SERVER_ANDA
   ```
2. Update sistem dan install Docker:
   ```bash
   apt update && apt upgrade -y
   curl -fsSL https://get.docker.com -o get-docker.sh
   sh get-docker.sh
   ```
3. Pastikan Docker Compose aktif:
   ```bash
   docker compose version
   ```

### B. Upload / Clone Kode Proyek ke VPS
Salin seluruh file proyek ke VPS di direktori `/var/www/pusat-informasi-sekolah`.

### C. Konfigurasi Domain & Firewall
1. Buka DNS Management domain sekolah Anda (misal di Cloudflare atau Niagahoster).
2. Tambahkan **DNS A Record**:
   - Tipe: `A`
   - Nama: `@` atau `portal` (misal `portal.sekolah.sch.id`)
   - Isi / Target: `IP_SERVER_VPS_ANDA`
3. Buka port firewall di VPS:
   ```bash
   ufw allow 80/tcp
   ufw allow 443/tcp
   ufw allow 22/tcp
   ufw enable
   ```

### D. Jalankan Aplikasi
```bash
cd /var/www/pusat-informasi-sekolah
cp .env.docker.example .env
nano .env   # Masukkan kredensial Neon DB Anda
docker compose up -d --build
```

---

## 5. Perintah Manajemen Docker yang Berguna

- **Melihat status kontainer**:
  ```bash
  docker compose ps
  ```
- **Melihat log backend atau frontend secara real-time**:
  ```bash
  docker compose logs -f
  # Atau spesifik layanan:
  docker compose logs -f backend
  ```
- **Merestart seluruh aplikasi**:
  ```bash
  docker compose restart
  ```
- **Menghentikan aplikasi**:
  ```bash
  docker compose down
  ```
- **Memperbarui aplikasi setelah edit kode**:
  ```bash
  docker compose up -d --build
  ```
