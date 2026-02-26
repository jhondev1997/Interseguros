package integration_test

import (
	"log/slog"
	"testing"

	"matrix-rotation-api/internal/services"
)

// TestCalculateQR verifica que QR se calcula correctamente para una matriz simple
func TestCalculateQR(t *testing.T) {
	logger := slog.Default()

	// Test case 1: Matriz cuadrada simple
	matrix := [][]float64{
		{1, 2},
		{3, 4},
	}

	qr, stats, err := services.CalculateQR(matrix, logger)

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
				err := services.ValidateMatrix(tt.matrix, logger)
			if (err != nil) != tt.wantErr {
				t.Errorf("ValidateMatrix error = %v, wantErr %v", err, tt.wantErr)
			}
		})
	}
}


