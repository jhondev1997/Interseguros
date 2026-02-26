package integration

import (
	"bytes"
	"encoding/json"
	"io"
	"log/slog"
	"net/http/httptest"
	"testing"

	"matrix-rotation-api/internal/handlers"
	"matrix-rotation-api/internal/middleware"
	"matrix-rotation-api/internal/utils"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	fiberrecover "github.com/gofiber/fiber/v2/middleware/recover"
)

// setupTestApp configura la aplicación Fiber para pruebas
func setupTestApp(logger *slog.Logger) *fiber.App {
	app := fiber.New(fiber.Config{
		AppName: "Matrix Rotation API Testing",
		Prefork: false,
	})

	// Middleware
	app.Use(fiberrecover.New())
	app.Use(middleware.LoggingMiddleware(logger))
	app.Use(cors.New(cors.Config{
		AllowOrigins: "*",
		AllowMethods: "GET,POST,PUT,DELETE,OPTIONS",
		AllowHeaders: "Origin,Content-Type,Accept,Authorization",
	}))

	// Rutas de salud
	app.Get("/health", handlers.HealthCheck(logger))

	// Rutas de autenticación
	authGroup := app.Group("/api/v1/auth")
	authGroup.Get("/token", handlers.GetToken(logger))

	// Rutas de matriz con autenticación
	matrixGroup := app.Group("/api/v1/matrices")
	matrixGroup.Use(middleware.JWTMiddleware(logger))
	matrixGroup.Post("/qr", handlers.ProcessMatrixQR(logger))

	return app
}

// TestHealthCheck verifica que el endpoint de salud funciona
func TestHealthCheck(t *testing.T) {
	logger := utils.InitLogger()
	app := setupTestApp(logger)

	req := httptest.NewRequest("GET", "/health", nil)
	resp, err := app.Test(req)

	if err != nil {
		t.Fatalf("Failed to make request: %v", err)
	}

	if resp.StatusCode != fiber.StatusOK {
		t.Errorf("Expected status 200, got %d", resp.StatusCode)
	}

	var response map[string]interface{}
	body, _ := io.ReadAll(resp.Body)
	if err := json.Unmarshal(body, &response); err != nil {
		t.Errorf("Failed to decode response: %v", err)
	}

	if status, ok := response["status"].(string); !ok || status != "healthy" {
		t.Errorf("Expected status='healthy', got %v", response["status"])
	}
}

// TestGetToken verifica que se puede obtener un token JWT
func TestGetToken(t *testing.T) {
	logger := utils.InitLogger()
	app := setupTestApp(logger)

	req := httptest.NewRequest("GET", "/api/v1/auth/token", nil)
	resp, err := app.Test(req)

	if err != nil {
		t.Fatalf("Failed to make request: %v", err)
	}

	if resp.StatusCode != fiber.StatusOK {
		t.Errorf("Expected status 200, got %d", resp.StatusCode)
	}

	var response map[string]interface{}
	body, _ := io.ReadAll(resp.Body)
	if err := json.Unmarshal(body, &response); err != nil {
		t.Errorf("Failed to decode response: %v", err)
	}

	if token, ok := response["token"].(string); !ok || token == "" {
		t.Errorf("Expected non-empty token in response")
	}

	if expiresIn, ok := response["expires_in"].(float64); !ok || expiresIn <= 0 {
		t.Errorf("Expected positive expires_in in response")
	}
}

// TestProcessMatrixQR verifica que se puede procesar QR con un token válido
func TestProcessMatrixQR(t *testing.T) {
	logger := utils.InitLogger()
	app := setupTestApp(logger)

	// Primero, obtener un token
	tokenReq := httptest.NewRequest("GET", "/api/v1/auth/token", nil)
	tokenResp, err := app.Test(tokenReq)

	if err != nil {
		t.Fatalf("Failed to get token: %v", err)
	}

	var tokenResponse map[string]interface{}
	tokenBody, _ := io.ReadAll(tokenResp.Body)
	if err := json.Unmarshal(tokenBody, &tokenResponse); err != nil {
		t.Fatalf("Failed to decode token response: %v", err)
	}

	token := tokenResponse["token"].(string)

	// Ahora hacer POST a /api/v1/matrices/qr con el token
	payload := map[string]interface{}{
		"matrix": [][]float64{
			{1, 2},
			{3, 4},
		},
	}

	body, _ := json.Marshal(payload)
	qrReq := httptest.NewRequest("POST", "/api/v1/matrices/qr", bytes.NewReader(body))
	qrReq.Header.Set("Content-Type", "application/json")
	qrReq.Header.Set("Authorization", "Bearer "+token)

	qrResp, err := app.Test(qrReq)

	if err != nil {
		t.Fatalf("Failed to make QR request: %v", err)
	}

	if qrResp.StatusCode != fiber.StatusOK {
		t.Errorf("Expected status 200, got %d", qrResp.StatusCode)
	}

	var qrResponse map[string]interface{}
	qrBody, _ := io.ReadAll(qrResp.Body)
	if err := json.Unmarshal(qrBody, &qrResponse); err != nil {
		t.Errorf("Failed to decode QR response: %v", err)
	}

	if success, ok := qrResponse["success"].(bool); !ok || !success {
		t.Errorf("Expected success=true, got %v", qrResponse["success"])
	}

	if _, ok := qrResponse["qr_decomposition"]; !ok {
		t.Errorf("Expected 'qr_decomposition' field in response")
	}
}

// TestProcessMatrixQRWithoutToken verifica que rechaza requests sin token
func TestProcessMatrixQRWithoutToken(t *testing.T) {
	logger := utils.InitLogger()
	app := setupTestApp(logger)

	payload := map[string]interface{}{
		"matrix": [][]float64{
			{1, 2},
			{3, 4},
		},
	}

	body, _ := json.Marshal(payload)
	req := httptest.NewRequest("POST", "/api/v1/matrices/qr", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")

	resp, err := app.Test(req)

	if err != nil {
		t.Fatalf("Failed to make request: %v", err)
	}

	if resp.StatusCode == fiber.StatusOK {
		t.Errorf("Expected status != 200, got %d", resp.StatusCode)
	}
}

// TestProcessMatrixQRInvalidMatrix verifica que rechaza matrices inválidas
func TestProcessMatrixQRInvalidMatrix(t *testing.T) {
	logger := utils.InitLogger()
	app := setupTestApp(logger)

	// Obtener token
	tokenReq := httptest.NewRequest("GET", "/api/v1/auth/token", nil)
	tokenResp, _ := app.Test(tokenReq)
	var tokenResponse map[string]interface{}
	tokenBody, _ := io.ReadAll(tokenResp.Body)
	json.Unmarshal(tokenBody, &tokenResponse)
	token := tokenResponse["token"].(string)

	// Matriz vacía
	payload := map[string]interface{}{
		"matrix": [][]float64{},
	}

	body, _ := json.Marshal(payload)
	req := httptest.NewRequest("POST", "/api/v1/matrices/qr", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Authorization", "Bearer "+token)

	resp, err := app.Test(req)

	if err != nil {
		t.Fatalf("Failed to make request: %v", err)
	}

	if resp.StatusCode == fiber.StatusOK {
		t.Errorf("Expected status != 200 for empty matrix, got %d", resp.StatusCode)
	}
}

// TestProcessMatrixQRInconsistentRows verifica que rechaza matrices con filas inconsistentes
func TestProcessMatrixQRInconsistentRows(t *testing.T) {
	logger := utils.InitLogger()
	app := setupTestApp(logger)

	// Obtener token
	tokenReq := httptest.NewRequest("GET", "/api/v1/auth/token", nil)
	tokenResp, _ := app.Test(tokenReq)
	var tokenResponse map[string]interface{}
	tokenBody, _ := io.ReadAll(tokenResp.Body)
	json.Unmarshal(tokenBody, &tokenResponse)
	token := tokenResponse["token"].(string)

	// Matriz con filas inconsistentes
	payload := map[string]interface{}{
		"matrix": [][]float64{
			{1, 2},
			{3}, // Fila de diferente tamaño
		},
	}

	body, _ := json.Marshal(payload)
	req := httptest.NewRequest("POST", "/api/v1/matrices/qr", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Authorization", "Bearer "+token)

	resp, err := app.Test(req)

	if err != nil {
		t.Fatalf("Failed to make request: %v", err)
	}

	if resp.StatusCode == fiber.StatusOK {
		t.Errorf("Expected status != 200 for inconsistent rows, got %d", resp.StatusCode)
	}
}

// TestProcessMatrixQRLargeMatrix verifica que funciona con matrices más grandes
func TestProcessMatrixQRLargeMatrix(t *testing.T) {
	logger := utils.InitLogger()
	app := setupTestApp(logger)

	// Obtener token
	tokenReq := httptest.NewRequest("GET", "/api/v1/auth/token", nil)
	tokenResp, _ := app.Test(tokenReq)
	var tokenResponse map[string]interface{}
	tokenBody, _ := io.ReadAll(tokenResp.Body)
	json.Unmarshal(tokenBody, &tokenResponse)
	token := tokenResponse["token"].(string)

	// Matriz 3x3
	payload := map[string]interface{}{
		"matrix": [][]float64{
			{1, 2, 3},
			{4, 5, 6},
			{7, 8, 9},
		},
	}

	body, _ := json.Marshal(payload)
	req := httptest.NewRequest("POST", "/api/v1/matrices/qr", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Authorization", "Bearer "+token)

	resp, err := app.Test(req)

	if err != nil {
		t.Fatalf("Failed to make request: %v", err)
	}

	if resp.StatusCode != fiber.StatusOK {
		t.Errorf("Expected status 200, got %d", resp.StatusCode)
	}

	var response map[string]interface{}
	respBody, _ := io.ReadAll(resp.Body)
	json.Unmarshal(respBody, &response)

	if success, ok := response["success"].(bool); !ok || !success {
		t.Errorf("Expected success=true")
	}
}

// TestRectangularMatrix verifica que funciona con matrices rectangulares
func TestRectangularMatrix(t *testing.T) {
	logger := utils.InitLogger()
	app := setupTestApp(logger)

	// Obtener token
	tokenReq := httptest.NewRequest("GET", "/api/v1/auth/token", nil)
	tokenResp, _ := app.Test(tokenReq)
	var tokenResponse map[string]interface{}
	tokenBody, _ := io.ReadAll(tokenResp.Body)
	json.Unmarshal(tokenBody, &tokenResponse)
	token := tokenResponse["token"].(string)

	// Matriz rectangular (2x3)
	payload := map[string]interface{}{
		"matrix": [][]float64{
			{1, 2, 3},
			{4, 5, 6},
		},
	}

	body, _ := json.Marshal(payload)
	req := httptest.NewRequest("POST", "/api/v1/matrices/qr", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Authorization", "Bearer "+token)

	resp, err := app.Test(req)

	if err != nil {
		t.Fatalf("Failed to make request: %v", err)
	}

	if resp.StatusCode != fiber.StatusOK {
		t.Errorf("Expected status 200, got %d", resp.StatusCode)
	}
}
