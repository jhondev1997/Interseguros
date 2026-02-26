package services

import (
	"bytes"
	"encoding/json"
	"fmt"
	"log/slog"
	"math"
	"net/http"
	"os"
	"time"

	"matrix-rotation-api/internal/models"
)

// CalculateQR calcula la descomposición QR de una matriz usando Gram-Schmidt
// Esta es una implementación simplificada para demostración
// En producción, usar gonum/matrix para mayor eficiencia
func CalculateQR(matrix [][]float64, logger *slog.Logger) (models.QRData, models.StatsData, error) {
	rows := len(matrix)
	if rows == 0 {
		return models.QRData{}, models.StatsData{}, fmt.Errorf("empty matrix")
	}

	cols := len(matrix[0])

	// Calcular dimensiones mínimas
	minDim := rows
	if cols < rows {
		minDim = cols
	}

	// Inicializar matrices
	Q := make([][]float64, rows)
	for i := range Q {
		Q[i] = make([]float64, minDim)
	}

	R := make([][]float64, minDim)
	for i := range R {
		R[i] = make([]float64, cols)
	}

	// Algoritmo de Gram-Schmidt modificado
	for j := 0; j < minDim; j++ {
		// Extraer columna j de la matriz original
		v := make([]float64, rows)
		for i := 0; i < rows; i++ {
			if j < len(matrix[i]) {
				v[i] = matrix[i][j]
			}
		}

		// Ortonormalizar
		for i := 0; i < j; i++ {
			dot := 0.0
			for k := 0; k < rows; k++ {
				dot += Q[k][i] * v[k]
			}
			R[i][j] = dot
			for k := 0; k < rows; k++ {
				v[k] -= dot * Q[k][i]
			}
		}

		// Calcular norma
		norm := 0.0
		for i := 0; i < rows; i++ {
			norm += v[i] * v[i]
		}
		norm = math.Sqrt(norm)

		if norm > 1e-10 {
			R[j][j] = norm
			for i := 0; i < rows; i++ {
				Q[i][j] = v[i] / norm
			}
		}
	}

	// Completar R si es necesario
	for j := minDim; j < cols; j++ {
		for i := 0; i < minDim; i++ {
			dot := 0.0
			for k := 0; k < rows; k++ {
				if j < len(matrix[k]) {
					dot += Q[k][i] * matrix[k][j]
				}
			}
			R[i][j] = dot
		}
	}

	// Calcular estadísticas
	stats := calculateStatistics(matrix, logger)

	logger.Debug("QR decomposition calculated",
		slog.Int("rows", rows),
		slog.Int("cols", cols))

	return models.QRData{
		Q: Q,
		R: R,
	}, stats, nil
}

// ValidateMatrix valida que la matriz sea válida
func ValidateMatrix(matrix [][]float64, logger *slog.Logger) error {
	if len(matrix) == 0 {
		return fmt.Errorf("matrix cannot be empty")
	}

	expectedCols := len(matrix[0])
	if expectedCols == 0 {
		return fmt.Errorf("matrix rows cannot be empty")
	}

	// Validar que todas las filas tengan el mismo número de columnas
	for i, row := range matrix {
		if len(row) != expectedCols {
			return fmt.Errorf("inconsistent row length at row %d: expected %d, got %d",
				i, expectedCols, len(row))
		}

		// Validar que no contenga NaN o Inf
		for j, val := range row {
			if math.IsNaN(val) || math.IsInf(val, 0) {
				return fmt.Errorf("invalid value at [%d,%d]: NaN or Inf", i, j)
			}
		}
	}

	return nil
}

// calculateStatistics calcula estadísticas básicas de la matriz
func calculateStatistics(matrix [][]float64, logger *slog.Logger) models.StatsData {
	if len(matrix) == 0 {
		return models.StatsData{}
	}

	var max, min, sum float64
	count := 0
	firstValue := true

	for _, row := range matrix {
		for _, val := range row {
			if firstValue {
				max, min = val, val
				firstValue = false
			}
			if val > max {
				max = val
			}
			if val < min {
				min = val
			}
			sum += val
			count++
		}
	}

	mean := 0.0
	if count > 0 {
		mean = sum / float64(count)
	}

	// Verificar si la matriz es diagonal
	isDiagonal := checkIfDiagonal(matrix)

	return models.StatsData{
		Max:        max,
		Min:        min,
		Mean:       mean,
		Sum:        sum,
		IsDiagonal: isDiagonal,
	}
}

// checkIfDiagonal verifica si una matriz es diagonal
func checkIfDiagonal(matrix [][]float64) bool {
	rows := len(matrix)
	if rows == 0 {
		return false
	}

	cols := len(matrix[0])

	// Una matriz es diagonal si todos sus elementos no-diagonales son cero
	for i := 0; i < rows; i++ {
		for j := 0; j < cols; j++ {
			if i != j && matrix[i][j] != 0 {
				return false
			}
		}
	}

	return true
}

// SendToNodeAPI envía los datos a la API de Node.js
func SendToNodeAPI(qrData models.QRData, logger *slog.Logger) error {
	nodeURL := os.Getenv("NODE_API_URL")
	if nodeURL == "" {
		nodeURL = "http://localhost:3001"
	}

	endpoint := nodeURL + "/api/v1/matrices/statistics"

	payload := map[string]interface{}{
		"matrices": []interface{}{
			map[string]interface{}{
				"Q": qrData.Q,
				"R": qrData.R,
			},
		},
	}

	data, err := json.Marshal(payload)
	if err != nil {
		logger.Error("Failed to marshal request", slog.Any("error", err))
		return err
	}

	req, err := http.NewRequest("POST", endpoint, bytes.NewBuffer(data))
	if err != nil {
		logger.Error("Failed to create request", slog.Any("error", err))
		return err
	}

	req.Header.Set("Content-Type", "application/json")

	client := &http.Client{
		Timeout: 30 * time.Second,
	}

	resp, err := client.Do(req)
	if err != nil {
		logger.Error("Failed to send request to Node API", slog.Any("error", err))
		return err
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK && resp.StatusCode != http.StatusAccepted {
		logger.Warn("Node API returned non-success status",
			slog.Int("status", resp.StatusCode))
	}

	logger.Debug("Data sent to Node API successfully", slog.Int("status", resp.StatusCode))
	return nil
}
