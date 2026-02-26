interface MatrixPair {
  Q: number[][];
  R: number[][];
}

interface MatrixDimensions {
  rows: number;
  cols: number;
}

interface PerMatrixDetails {
  Q_is_diagonal: boolean;
  R_is_diagonal: boolean;
  Q_dimensions: MatrixDimensions;
  R_dimensions: MatrixDimensions;
}

interface GlobalStatistics {
  max: number;
  min: number;
  mean: number;
  sum: number;
  std_dev: number;
  count: number;
}

interface DiagonalAnalysis {
  total_matrices: number;
  diagonal_matrices: number;
  any_diagonal: boolean;
}

interface StatisticsResult {
  global_statistics: GlobalStatistics;
  diagonal_analysis: DiagonalAnalysis;
  per_matrix_details: PerMatrixDetails[];
}

interface MatricesInput {
  matrices: MatrixPair[];
}

/**
 * Calcula estadísticas para un conjunto de matrices
 * @param matrices - Array de matrices Q y R
 * @returns Objeto con todas las estadísticas
 */
function calculateStatistics(matrices: MatrixPair[]): StatisticsResult {
  if (!matrices || !Array.isArray(matrices) || matrices.length === 0) {
    throw new Error('Invalid or empty matrices array');
  }

  // Recolectar todos los valores
  const allValues: number[] = [];
  const matricesStats: PerMatrixDetails[] = [];

  for (const matrixPair of matrices) {
    const { Q, R } = matrixPair;

    if (!Q || !R || !Array.isArray(Q) || !Array.isArray(R)) {
      throw new Error('Invalid matrix structure. Expected Q and R matrices');
    }

    // Procesar matriz Q
    for (const row of Q) {
      for (const val of row) {
        if (typeof val !== 'number') {
          throw new Error('Matrix contains non-numeric values');
        }
        allValues.push(val);
      }
    }

    // Procesar matriz R
    for (const row of R) {
      for (const val of row) {
        if (typeof val !== 'number') {
          throw new Error('Matrix contains non-numeric values');
        }
        allValues.push(val);
      }
    }

    // Calcular si Q y R son diagonales
    const qIsDiagonal = checkIfDiagonal(Q);
    const rIsDiagonal = checkIfDiagonal(R);

    matricesStats.push({
      Q_is_diagonal: qIsDiagonal,
      R_is_diagonal: rIsDiagonal,
      Q_dimensions: { rows: Q.length, cols: Q[0]?.length || 0 },
      R_dimensions: { rows: R.length, cols: R[0]?.length || 0 },
    });
  }

  // Calcular estadísticas globales
  if (allValues.length === 0) {
    throw new Error('No values found in matrices');
  }

  const max = Math.max(...allValues);
  const min = Math.min(...allValues);
  const sum = allValues.reduce((a, b) => a + b, 0);
  const mean = sum / allValues.length;

  // Calcular desviación estándar
  const variance =
    allValues.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / allValues.length;
  const stdDev = Math.sqrt(variance);

  // Contar matrices diagonales totales
  const totalDiagonalMatrices = matricesStats.filter(
    (m) => m.Q_is_diagonal || m.R_is_diagonal,
  ).length;

  return {
    global_statistics: {
      max,
      min,
      mean: roundToDecimals(mean, 6),
      sum: roundToDecimals(sum, 6),
      std_dev: roundToDecimals(stdDev, 6),
      count: allValues.length,
    },
    diagonal_analysis: {
      total_matrices: matrices.length,
      diagonal_matrices: totalDiagonalMatrices,
      any_diagonal: totalDiagonalMatrices > 0,
    },
    per_matrix_details: matricesStats,
  };
}

/**
 * Verifica si una matriz es diagonal
 * Una matriz es diagonal si todos sus elementos no-diagonales son cero
 * @param matrix - Matriz a verificar
 * @returns True si es diagonal
 */
function checkIfDiagonal(matrix: number[][]): boolean {
  if (!matrix || matrix.length === 0) {
    return false;
  }

  for (let i = 0; i < matrix.length; i++) {
    for (let j = 0; j < matrix[i].length; j++) {
      if (i !== j && matrix[i][j] !== 0) {
        return false;
      }
    }
  }

  return true;
}

/**
 * Redondea un número a una cantidad específica de decimales
 * @param num - Número a redondear
 * @param decimals - Número de decimales
 * @returns Número redondeado
 */
function roundToDecimals(num: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(num * factor) / factor;
}

/**
 * Valida que el objeto de entrada tenga la estructura esperada
 * @param data - Objeto a validar
 * @throws Error si la estructura no es válida
 */
function validateMatricesInput(data: unknown): asserts data is MatricesInput {
  if (!data || typeof data !== 'object') {
    throw new Error('Input must be an object');
  }

  const input = data as Record<string, unknown>;

  if (!input.matrices || !Array.isArray(input.matrices)) {
    throw new Error('Input must contain a "matrices" array');
  }

  if (input.matrices.length === 0) {
    throw new Error('Matrices array cannot be empty');
  }

  // Validar cada matriz
  for (let i = 0; i < input.matrices.length; i++) {
    const matrix = input.matrices[i];

    if (!matrix || typeof matrix !== 'object') {
      throw new Error(`Matrix ${i} is not an object`);
    }

    const m = matrix as Record<string, unknown>;

    if (!m.Q || !m.R) {
      throw new Error(`Matrix ${i} must have both Q and R properties`);
    }

    if (!Array.isArray(m.Q) || !Array.isArray(m.R)) {
      throw new Error(`Matrix ${i}: Q and R must be arrays`);
    }

    if (m.Q.length === 0 || m.R.length === 0) {
      throw new Error(`Matrix ${i}: Q and R cannot be empty`);
    }

    // Validar filas de Q
    for (let j = 0; j < (m.Q as unknown[]).length; j++) {
      if (!Array.isArray((m.Q as unknown[])[j])) {
        throw new Error(`Matrix ${i}, Q row ${j} is not an array`);
      }
    }

    // Validar filas de R
    for (let j = 0; j < (m.R as unknown[]).length; j++) {
      if (!Array.isArray((m.R as unknown[])[j])) {
        throw new Error(`Matrix ${i}, R row ${j} is not an array`);
      }
    }
  }
}

export {
  calculateStatistics,
  checkIfDiagonal,
  roundToDecimals,
  validateMatricesInput,
  StatisticsResult,
  MatricesInput,
};
