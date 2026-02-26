package services

import (
	"log/slog"
	"time"

	"github.com/golang-jwt/jwt/v5"
)

// GenerateToken genera un JWT para testing/desarrollo
func GenerateToken(logger *slog.Logger) (string, int) {
	expiresIn := 86400 // 24 horas en segundos

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"sub": "user-123",
		"iat": time.Now().Unix(),
		"exp": time.Now().Add(24 * time.Hour).Unix(),
	})

	tokenString, err := token.SignedString([]byte("your-secret-key"))
	if err != nil {
		logger.Error("Failed to generate token", slog.Any("error", err))
		return "", expiresIn
	}

	logger.Debug("Token generated successfully")
	return tokenString, expiresIn
}
