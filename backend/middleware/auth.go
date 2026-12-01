package middleware

import (
	"errors"
	"os"
	"strings"

	"github.com/gofiber/fiber/v2"
	"github.com/golang-jwt/jwt/v5"
)

type JWTClaims struct {
	UserID   string `json:"sub"`
	Role     string `json:"role"`
	FullName string `json:"name"`
	NipOrNis string `json:"nip_or_nis"`
	jwt.RegisteredClaims
}

// JWTMiddleware memverifikasi validitas token JWT pada header Authorization
func JWTMiddleware() fiber.Handler {
	secret := os.Getenv("JWT_SECRET_KEY")
	if secret == "" {
		secret = "SEKOLAH_TERPADU_SUPER_SECRET_KEY_NEON_2026"
	}

	return func(c *fiber.Ctx) error {
		authHeader := c.Get("Authorization")
		if authHeader == "" {
			return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{
				"success": false,
				"message": "Header otentikasi (Authorization Bearer) wajib disertakan",
			})
		}

		parts := strings.Split(authHeader, " ")
		if len(parts) != 2 || strings.ToLower(parts[0]) != "bearer" {
			return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{
				"success": false,
				"message": "Format header otentikasi tidak valid. Format: Bearer <token>",
			})
		}

		tokenString := parts[1]
		claims := &JWTClaims{}

		token, err := jwt.ParseWithClaims(tokenString, claims, func(token *jwt.Token) (interface{}, error) {
			if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
				return nil, errors.New("metode enkripsi tanda tangan token tidak cocok")
			}
			return []byte(secret), nil
		})

		if err != nil || !token.Valid {
			return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{
				"success": false,
				"message": "Token tidak valid atau telah kadaluarsa",
				"error":   err.Error(),
			})
		}

		// Simpan claims pengguna ke konteks Fiber untuk handler selanjutnya
		c.Locals("user_id", claims.UserID)
		c.Locals("user_role", claims.Role)
		c.Locals("user_name", claims.FullName)

		return c.Next()
	}
}

// RequireRole membatasi endpoint berdasarkan role pengguna (RBAC)
func RequireRole(allowedRoles ...string) fiber.Handler {
	return func(c *fiber.Ctx) error {
		userRole, ok := c.Locals("user_role").(string)
		if !ok || userRole == "" {
			return c.Status(fiber.StatusForbidden).JSON(fiber.Map{
				"success": false,
				"message": "Akses ditolak: role pengguna tidak teridentifikasi",
			})
		}

		for _, role := range allowedRoles {
			if userRole == role {
				return c.Next()
			}
		}

		return c.Status(fiber.StatusForbidden).JSON(fiber.Map{
			"success": false,
			"message": "Akses ditolak: hak akses Anda tidak mencukupi untuk melakukan tindakan ini",
		})
	}
}
