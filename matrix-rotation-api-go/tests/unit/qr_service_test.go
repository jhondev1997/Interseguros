package services

import (
	"log/slog"
	"testing"

	"matrix-rotation-api/internal/models"
)

// TestCalculateQR verifica que QR se calcula correctamente para una matriz simple
func TestCalculateQR(t *testing.T) {
	logger := slog.Default()

	// Test case 1: Matriz cuadrada simple
	matrix := [][]float64{
		{1, 2},
		{3, 4},
	}

	qr, stats, err := CalculateQR(matrix, logger)

	if err != nil {
		t.Fatalf("CalculateQR failed: %v", err)
	}

	if len(qr.Q) != 2 || len(qr.Q[0]) != 2 {
		t.Errorf("Expected Q dimensions 2x2, got %dx%d", len(qr.Q), len(qr.Q[0]))
	}

	if len(qr.R) != 2 || len(qr.R[0]) != 2 {
		t.Errorf("Expected R dimensions 2x2, got %dx%d", len(qr.R), len(qr.R[0]))
	}

	// Verificar estadísticas
	if stats.Max != 4 {
		t.Errorf("Expected max=4, got %v", stats.Max)
	}

	if stats.Min != 1 {
		t.Errorf("Expected min=1, got %v", stats.Min)
	}

	if stats.Sum != 10 {
		t.Errorf("Expected sum=10, got %v", stats.Sum)
	}
}

// TestValidateMatrix verifica la validación de matrices
func TestValidateMatrix(t *testing.T) {
	logger := slog.Default()

	tests := []struct {
		name    string
		matrix  [][]float64
		wantErr bool
	}{
		{
			name: "Valid matrix",
			matrix: [][]float64{
				{1, 2, 3},
				{4, 5, 6},
			},
			wantErr: false,
		},
		{
			name:    "Empty matrix",
			matrix:  [][]float64{},
			wantErr: true,
		},
		{
			name: "Inconsistent row length",
			matrix: [][]float64{
				{1, 2},
				{3, 4, 5},
			},
			wantErr: true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			err := ValidateMatrix(tt.matrix, logger)
			if (err != nil) != tt.wantErr {
				t.Errorf("ValidateMatrix error = %v, wantErr %v", err, tt.wantErr)
			}
		})
	}
}

// TestStatisticsCalculation verifica que las estadísticas se calculan correctamente
func TestStatisticsCalculation(t *testing.T) {
	logger := slog.Default()

	matrix := [][]float64{
		{1, 2, 3},
		{4, 5, 6},
	}

	stats := calculateStatistics(matrix, logger)

	if stats.Max != 6 {
		t.Errorf("Expected max=6, got %v", stats.Max)
	}

	if stats.Min != 1 {
		t.Errorf("Expected min=1, got %v", stats.Min)
	}

	expectedSum := 21.0
	if stats.Sum != expectedSum {
		t.Errorf("Expected sum=%v, got %v", expectedSum, stats.Sum)
	}

	expectedMean := 3.5
	if stats.Mean != expectedMean {
		t.Errorf("Expected mean=%v, got %v", expectedMean, stats.Mean)
	}
}

// TestCheckIfDiagonal verifica la detección de matrices diagonales
func TestCheckIfDiagonal(t *testing.T) {
	tests := []struct {
		name    string
		matrix  [][]float64
		want    bool
	}{
		{
			name: "Diagonal matrix",
			matrix: [][]float64{
				{1, 0, 0},
				{0, 2, 0},
				{0, 0, 3},
			},
			want: true,
		},
		{
			name: "Non-diagonal matrix",
			matrix: [][]float64{
				{1, 2, 0},
				{0, 2, 0},
				{0, 0, 3},
			},
			want: false,
		},
		{
			name: "Diagonal matrix with zeros",
			matrix: [][]float64{
				{0, 0},
				{0, 0},
			},
			want: true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			if got := checkIfDiagonal(tt.matrix); got != tt.want {
				t.Errorf("checkIfDiagonal() = %v, want %v", got, tt.want)
			}
		})
	}
}
