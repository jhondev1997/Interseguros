package main

import (
	"context"
	"fmt"
	"log/slog"
	"os"
	"os/signal"
	"syscall"

	"matrix-rotation-api/internal/handlers"
	"matrix-rotation-api/internal/middleware"
	"matrix-rotation-api/internal/utils"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	fiberrecover "github.com/gofiber/fiber/v2/middleware/recover"
)

func main() {
	// Inicializar logger
	logger := utils.InitLogger()
	defer func() {
		if r := recover(); r != nil {
			logger.Error("Application panic", slog.Any("panic", r))
		}
	}()

	// Crear aplicación Fiber
	app := fiber.New(fiber.Config{
		AppName:      "Matrix Rotation API v1.0.0",
		ServerHeader: "Fiber",
		Prefork:      false,
	})

	// Middleware global
	app.Use(fiberrecover.New())
	app.Use(middleware.LoggingMiddleware(logger))
	app.Use(cors.New(cors.Config{
		AllowOrigins: os.Getenv("CORS_ORIGIN"),
		AllowMethods: "GET,POST,PUT,DELETE,OPTIONS",
		AllowHeaders: "Origin,Content-Type,Accept,Authorization",
	}))

	// Rutas de salud
	app.Get("/health", handlers.HealthCheck(logger))

	// Rutas de autenticación
	authGroup := app.Group("/api/v1/auth")
	authGroup.Get("/token", handlers.GetToken(logger))

	// Rutas de matriz - con autenticación JWT
	matrixGroup := app.Group("/api/v1/matrices")
	matrixGroup.Use(middleware.JWTMiddleware(logger))
	matrixGroup.Post("/qr", handlers.ProcessMatrixQR(logger))

	// Iniciar servidor
	port := os.Getenv("GO_API_PORT")
	if port == "" {
		port = "8080"
	}

	go func() {
		logger.Info("Starting Matrix Rotation API",
			slog.String("port", port),
			slog.String("environment", os.Getenv("ENVIRONMENT")))

		err := app.Listen(":" + port)
		if err != nil {
			logger.Error("Server error", slog.Any("error", err))
		}
	}()

	// Graceful shutdown
	sigChan := make(chan os.Signal, 1)
	signal.Notify(sigChan, syscall.SIGINT, syscall.SIGTERM)
	<-sigChan

	logger.Info("Shutting down Matrix Rotation API")

	ctx, cancel := context.WithTimeout(context.Background(), 5)
	defer cancel()

	if err := app.ShutdownWithContext(ctx); err != nil {
		logger.Error("Shutdown error", slog.Any("error", err))
		fmt.Fprintf(os.Stderr, "Shutdown error: %v\n", err)
	}

	logger.Info("Matrix Rotation API stopped")
}
