package models

// MatrixRequest representa la solicitud de entrada para QR
type MatrixRequest struct {
	Matrix [][]float64 `json:"matrix" validate:"required,dive,dive,required"`
}

// MatrixResponse representa la respuesta QR
type MatrixResponse struct {
	Success             bool        `json:"success"`
	QRDecomposition     QRData      `json:"qr_decomposition"`
	Statistics          StatsData   `json:"statistics"`
	ProcessingTimeMs    int64       `json:"processing_time_ms"`
	Message             string      `json:"message,omitempty"`
}

// QRData contiene las matrices Q y R resultantes
type QRData struct {
	Q [][]float64 `json:"Q"`
	R [][]float64 `json:"R"`
}

// StatsData contiene las estadísticas de la matriz
type StatsData struct {
	Max       float64 `json:"max"`
	Min       float64 `json:"min"`
	Mean      float64 `json:"mean"`
	Sum       float64 `json:"sum"`
	IsDiagonal bool  `json:"is_diagonal"`
}

// ErrorResponse representa una respuesta de error
type ErrorResponse struct {
	Success bool   `json:"success"`
	Error   string `json:"error"`
	Code    int    `json:"code"`
}

// TokenResponse representa la respuesta de token
type TokenResponse struct {
	Token     string `json:"token"`
	ExpiresIn int    `json:"expires_in"`
	Type      string `json:"type"`
}

// HealthResponse representa el estado de salud de la aplicación
type HealthResponse struct {
	Status    string `json:"status"`
	Timestamp string `json:"timestamp"`
	Version   string `json:"version"`
}
