// Tipos para matrices
export interface Matrix {
  Q: number[][];
  R: number[][];
}

export interface MatrixInput {
  matrices: Matrix[];
}

export interface MatrixDimensions {
  rows: number;
  cols: number;
}

export interface PerMatrixDetails {
  Q_is_diagonal: boolean;
  R_is_diagonal: boolean;
  Q_dimensions: MatrixDimensions;
  R_dimensions: MatrixDimensions;
}

// Tipos para estadísticas
export interface GlobalStatistics {
  max: number;
  min: number;
  mean: number;
  sum: number;
  std_dev: number;
  count: number;
}

export interface DiagonalAnalysis {
  total_matrices: number;
  diagonal_matrices: number;
  any_diagonal: boolean;
}

export interface StatisticsResult {
  global_statistics: GlobalStatistics;
  diagonal_analysis: DiagonalAnalysis;
  per_matrix_details: PerMatrixDetails[];
}

// Tipos para QR
export interface QRData {
  Q: number[][];
  R: number[][];
}

export interface QRStatistics {
  max: number;
  min: number;
  mean: number;
  sum: number;
  is_diagonal: boolean;
}

export interface QRResult {
  qr_decomposition: QRData;
  statistics: QRStatistics;
  processing_time_ms: number;
  message: string;
}

// Tipos para respuestas API
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  processing_time_ms?: number;
  code?: number;
}

export interface TokenResponse {
  token: string;
  type: string;
  expires_in: number;
}
