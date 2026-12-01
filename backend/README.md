# Arsitektur & Panduan Deployment: Pusat Informasi Sekolah

Sistem informasi sekolah berbasis Clean Architecture dengan backend **Golang**, frontend **ReactJS**, basis data **Neon PostgreSQL (Serverless)**, serta deployment **Docker**.

## 1. Spesifikasi Teknis & Standar Keamanan

- **Backend**: Golang 1.23 (Framework Fiber v2 / Gin REST API).
- **Frontend**: ReactJS 19, TypeScript, Tailwind CSS, SheetJS Excel Export.
- **Database**: PostgreSQL 16 pada [Neon.tech](https://neon.tech) (Serverless DB).
- **Port Koneksi Database**: Default port `5432` dengan parameter wajib `sslmode=require`.
- **Autentikasi & Otorisasi**: JSON Web Token (JWT) HMAC-SHA256 dengan RBAC (`ADMIN_TU`, `GURU`, `STAF_KURIKULUM`, `SISWA`).
- **Pencegahan SQL Injection**: Penggunaan *Parameterized Queries* (`$1, $2, ...`) via pgxpool pada seluruh operasi query dan mutasi data.
- **Enkripsi Kredensial**: Password akun di-hash menggunakan algoritma Bcrypt (cost 12) dengan salt otomatis.
- **Containerization**: Multi-stage minimal `Dockerfile` dengan non-root user (`appuser`).

---

## 2. Struktur Direktori Proyek

```
├── backend/
│   ├── config/
│   │   └── neon.go            # Inisialisasi pgxpool aman ke Neon DB (port 5432, sslmode=require)
│   ├── handlers/
│   │   └── handlers.go        # Controller REST API & Server-side Excel generator
│   ├── middleware/
│   │   └── auth.go            # Validasi JWT & RBAC role permission
│   ├── models/
│   │   └── models.go          # Go Structs model data
│   ├── repository/
│   │   └── repository.go      # Query parameterized aman anti SQL Injection
│   ├── go.mod
│   └── main.go                # Entrypoint server Fiber & graceful shutdown
├── database/
│   └── schema.sql             # DDL PostgreSQL lengkap dengan UUID v4, indexes & triggers
├── docker/
│   ├── Dockerfile             # Multi-stage Golang image (builder -> alpine non-root)
│   ├── Dockerfile.frontend    # Image client React
│   ├── docker-compose.yml     # Orkestrasi backend, frontend, proxy, dan Neon env
│   └── nginx.conf             # Konfigurasi reverse proxy
└── src/                       # Source code ReactJS Frontend interaktif
```

---

## 3. Langkah Instalasi & Menjalankan

### A. Migrasi Basis Data ke Neon (neondb.com)
1. Buat project baru di konsol [Neon](https://console.neon.tech).
2. Buka menu **SQL Editor** pada dashboard Neon.
3. Salin dan jalankan seluruh query dari file `database/schema.sql`.
4. Dapatkan connection string Anda, contoh:
   ```
   postgres://neondb_owner:YOUR_SECRET@ep-young-pond-a1b2c3d4.ap-southeast-1.aws.neon.tech:5432/schooldb?sslmode=require
   ```

### B. Menjalankan Menggunakan Docker Compose
1. Buat file `.env` di root direktori dengan variabel:
   ```env
   NEON_DB_HOST=ep-young-pond-a1b2c3d4.ap-southeast-1.aws.neon.tech
   NEON_DB_USER=neondb_owner
   NEON_DB_PASSWORD=YOUR_SECRET_PASSWORD
   NEON_DB_NAME=schooldb
   JWT_SECRET_KEY=kunci_rahasia_sekolah_super_aman_2026
   ```
2. Jalankan perintah Docker:
   ```bash
   docker compose -f docker/docker-compose.yml up --build -d
   ```
3. Akses aplikasi:
   - Frontend Web: `http://localhost:80` atau `http://localhost:3000`
   - Backend API: `http://localhost:8080/api/v1`
   - Healthcheck: `http://localhost:8080/health`
