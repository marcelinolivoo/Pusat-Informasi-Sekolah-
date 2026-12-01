package config

import (
	"context"
	"fmt"
	"log"
	"os"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
)

type DatabaseConfig struct {
	Pool *pgxpool.Pool
}

// InitNeonDB menginisialisasi koneksi aman ke Neon PostgreSQL (neondb.com)
// Menggunakan port 5432 dan sslmode=require secara default sesuai standar keamanan.
func InitNeonDB() (*DatabaseConfig, error) {
	connString := os.Getenv("DATABASE_URL")
	if connString == "" {
		host := os.Getenv("NEON_DB_HOST")         // e.g. ep-young-pond-a1b2c3d4.ap-southeast-1.aws.neon.tech
		port := os.Getenv("NEON_DB_PORT")         // default 5432
		if port == "" {
			port = "5432"
		}
		user := os.Getenv("NEON_DB_USER")
		password := os.Getenv("NEON_DB_PASSWORD")
		dbname := os.Getenv("NEON_DB_NAME")
		sslmode := os.Getenv("NEON_DB_SSLMODE")   // default require
		if sslmode == "" {
			sslmode = "require"
		}

		connString = fmt.Sprintf("postgres://%s:%s@%s:%s/%s?sslmode=%s",
			user, password, host, port, dbname, sslmode)
	}

	// Konfigurasi connection pooling pgxpool
	poolConfig, err := pgxpool.ParseConfig(connString)
	if err != nil {
		return nil, fmt.Errorf("gagal parsing konfigurasi URL Neon DB: %w", err)
	}

	// Optimasi koneksi untuk performa dan keamanan
	poolConfig.MaxConns = 25
	poolConfig.MinConns = 5
	poolConfig.MaxConnLifetime = 30 * time.Minute
	poolConfig.MaxConnIdleTime = 5 * time.Minute
	poolConfig.HealthCheckPeriod = 1 * time.Minute

	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	pool, err := pgxpool.NewWithConfig(ctx, poolConfig)
	if err != nil {
		return nil, fmt.Errorf("gagal menghubungkan ke cluster Neon PostgreSQL: %w", err)
	}

	// Ping verifikasi koneksi port 5432
	if err := pool.Ping(ctx); err != nil {
		return nil, fmt.Errorf("ping ke database Neon gagal: %w", err)
	}

	log.Println("[INFO] Terhubung ke Neon PostgreSQL (port 5432, sslmode=require) secara aman.")
	return &DatabaseConfig{Pool: pool}, nil
}

func (db *DatabaseConfig) Close() {
	if db.Pool != nil {
		db.Pool.Close()
		log.Println("[INFO] Pool koneksi Neon PostgreSQL berhasil ditutup.")
	}
}
