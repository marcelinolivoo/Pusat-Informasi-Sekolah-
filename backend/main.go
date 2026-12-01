package main

import (
	"log"
	"os"
	"os/signal"
	"syscall"

	"pusat-informasi-sekolah-backend/config"
	"pusat-informasi-sekolah-backend/handlers"
	"pusat-informasi-sekolah-backend/middleware"
	"pusat-informasi-sekolah-backend/repository"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	"github.com/gofiber/fiber/v2/middleware/limiter"
	"github.com/gofiber/fiber/v2/middleware/logger"
	"github.com/gofiber/fiber/v2/middleware/recover"
	"github.com/joho/godotenv"
)

func main() {
	// Muat file .env jika ada
	_ = godotenv.Load()

	// Inisialisasi koneksi aman Neon PostgreSQL (port 5432, sslmode=require)
	db, err := config.InitNeonDB()
	if err != nil {
		log.Printf("[WARN] Berjalan dalam mode offline/demo: %v\n", err)
	} else {
		defer db.Close()
	}

	app := fiber.New(fiber.Config{
		AppName:      "Pusat Informasi Sekolah API v1.0",
		ServerHeader: "Go-Fiber-Secure",
	})

	// Middleware Global: Recovery, Request Logging, CORS & Rate Limiter
	app.Use(recover.New())
	app.Use(logger.New(logger.Config{
		Format: "[${time}] ${status} - ${method} ${path} (${latency})\n",
	}))
	app.Use(cors.New(cors.Config{
		AllowOrigins:     os.Getenv("CORS_ORIGIN"),
		AllowHeaders:     "Origin, Content-Type, Accept, Authorization",
		AllowMethods:     "GET, POST, PUT, DELETE, OPTIONS",
		AllowCredentials: true,
	}))

	// Proteksi Brute-force & DoS dengan Rate Limiting
	app.Use(limiter.New(limiter.Config{
		Max:        100, // 100 request per menit
		Expiration: 60,
	}))

	repo := repository.NewSchoolRepository(db)
	h := handlers.NewSchoolHandler(repo)

	// Health Check Endpoint (Untuk Docker / Cloud Run Health Probes)
	app.Get("/health", func(c *fiber.Ctx) error {
		return c.JSON(fiber.Map{
			"status":   "UP",
			"database": "Neon PostgreSQL (port 5432, SSL active)",
			"engine":   "Golang Fiber REST API",
		})
	})

	// Public API (Read-only untuk Siswa & Umum)
	api := app.Group("/api/v1")
	api.Get("/kegiatan-pagi", h.GetKegiatanPagi)
	api.Get("/kegiatan-pagi/export-excel", h.ExportKegiatanPagiExcel)

	// Protected Routes (Memerlukan JWT Token)
	protected := api.Group("", middleware.JWTMiddleware())

	// Khusus Admin TU & Staf Kurikulum (Mutasi Data)
	adminOnly := protected.Group("", middleware.RequireRole("ADMIN_TU", "STAF_KURIKULUM"))
	adminOnly.Post("/kegiatan-pagi", h.CreateKegiatanPagi)
	adminOnly.Put("/kegiatan-pagi/:id", h.UpdateKegiatanPagi)
	adminOnly.Delete("/kegiatan-pagi/:id", h.DeleteKegiatanPagi)

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	// Graceful shutdown listener
	go func() {
		if err := app.Listen(":" + port); err != nil {
			log.Fatalf("Error saat menjalankan server: %v", err)
		}
	}()

	quit := make(chan os.Signal, 1)
	signal.Notify(quit, os.Interrupt, syscall.SIGTERM)
	<-quit

	log.Println("[INFO] Menerima sinyal terminasi, mematikan server secara graceful...")
	_ = app.Shutdown()
}
