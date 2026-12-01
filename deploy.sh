#!/usr/bin/env bash
# ==============================================================================
# SCRIPT DEPLOYMENT DOCKER OTOMATIS: PUSAT INFORMASI SEKOLAH
# ==============================================================================

set -e

echo "========================================================"
echo "🚀 Memulai Deployment Docker: Pusat Informasi Sekolah"
echo "========================================================"

# 1. Cek ketersediaan Docker
if ! command -v docker &> /dev/null; then
    echo "❌ Error: Docker tidak ditemukan di sistem ini."
    echo "Silakan install Docker terlebih dahulu: https://docs.docker.com/get-docker/"
    exit 1
fi

# 2. Cek ketersediaan file .env
if [ ! -f .env ]; then
    echo "⚠️ File .env tidak ditemukan. Menyalin dari .env.docker.example..."
    cp .env.docker.example .env
    echo "✅ File .env berhasil dibuat. Silakan sesuaikan kredensial Neon DB Anda jika diperlukan."
fi

# 3. Build dan jalankan seluruh container
echo "📦 Melakukan build image dan menjalankan container..."
docker compose down || true
docker compose up -d --build

echo ""
echo "========================================================"
echo "🎉 Status Layanan Container:"
echo "========================================================"
docker compose ps

echo ""
echo "🌐 Akses Aplikasi:"
echo "   - Portal Web Sekolah: http://localhost (Port 80)"
echo "   - Direct Frontend Web: http://localhost:3000"
echo "   - Backend Golang API: http://localhost:8080/api/v1"
echo "   - Health Check:       http://localhost:8080/health"
echo ""
echo "💡 Perintah Tambahan:"
echo "   - Lihat logs:         docker compose logs -f"
echo "   - Hentikan layanan:   docker compose down"
echo "========================================================"
