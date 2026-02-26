package handlers

import (
	"log/slog"
	"time"

	"matrix-rotation-api/internal/models"
	"matrix-rotation-api/internal/services"

	"github.com/gofiber/fiber/v2"
)

// HealthCheck retorna el estado de salud de la aplicación
func HealthCheck(logger *slog.Logger) fiber.Handler {
	return func(c *fiber.Ctx) error {
		logger.Debug("Health check requested")

		response := models.HealthResponse{
			Status:    "healthy",
			Timestamp: time.Now().UTC().Format(time.RFC3339),
			Version:   "1.0.0",
		}

		return c.JSON(response)
	}
}

// GetToken genera un token JWT (para desarrollo/testing)
func GetToken(logger *slog.Logger) fiber.Handler {
	return func(c *fiber.Ctx) error {
		logger.Debug("Token requested")

		token, expiresIn := services.GenerateToken(logger)

		return c.JSON(models.TokenResponse{
			Token:     token,
			ExpiresIn: expiresIn,
			Type:      "Bearer",
		})
	}
}

// ProcessMatrixQR procesa la matriz y calcula la descomposición QR
func ProcessMatrixQR(logger *slog.Logger) fiber.Handler {
	return func(c *fiber.Ctx) error {
		startTime := time.Now()

		// Parsear request
		var req models.MatrixRequest
		if err := c.BodyParser(&req); err != nil {
			logger.Warn("Invalid request format", slog.Any("error", err))
			return c.Status(fiber.StatusBadRequest).JSON(models.ErrorResponse{
				Success: false,
				Error:   "Invalid request format",
				Code:    fiber.StatusBadRequest,
			})
		}

		// Validar matriz
		if err := services.ValidateMatrix(req.Matrix, logger); err != nil {
			logger.Warn("Matrix validation failed", slog.Any("error", err))
			return c.Status(fiber.StatusBadRequest).JSON(models.ErrorResponse{
				Success: false,
				Error:   err.Error(),
				Code:    fiber.StatusBadRequest,
			})
		}

		// Calcular QR
		qrData, stats, err := services.CalculateQR(req.Matrix, logger)
		if err != nil {
			logger.Error("QR calculation failed", slog.Any("error", err))
			return c.Status(fiber.StatusInternalServerError).JSON(models.ErrorResponse{
				Success: false,
				Error:   "Failed to calculate QR decomposition",
				Code:    fiber.StatusInternalServerError,
			})
		}

		// Enviar a API Node.js
		if err := services.SendToNodeAPI(qrData, logger); err != nil {
			logger.Warn("Failed to send to Node API", slog.Any("error", err))
			// No fallar completamente, retornar lo calculado
		}

		processingTime := time.Since(startTime).Milliseconds()

		response := models.MatrixResponse{
			Success:          true,
			QRDecomposition:  qrData,
			Statistics:       stats,
			ProcessingTimeMs: processingTime,
			Message:          "QR decomposition calculated successfully",
		}

		logger.Info("Matrix processed successfully",
			slog.Int64("processing_time_ms", processingTime),
			slog.Int("matrix_rows", len(req.Matrix)),
			slog.Int("matrix_cols", len(req.Matrix[0])))

		return c.JSON(response)
	}
}
