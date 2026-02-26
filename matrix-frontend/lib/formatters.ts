/**
 * Formateo de números
 */
export const formatNumber = (value: number, decimals = 2): string => {
  return value.toFixed(decimals);
};

/**
 * Formateo de notación científica
 */
export const formatScientific = (value: number): string => {
  return value.toExponential(4);
};

/**
 * Formateo de matriz
 */
export const formatMatrix = (matrix: number[][], decimals = 3): string => {
  return matrix
    .map((row) => '[' + row.map((val) => formatNumber(val, decimals)).join(', ') + ']')
    .join('\n');
};

/**
 * Validar que sea una matriz válida
 */
export const isValidMatrix = (matrix: unknown): matrix is number[][] => {
  if (!Array.isArray(matrix)) return false;
  if (matrix.length === 0) return false;
  
  const firstRowLength = Array.isArray(matrix[0]) ? matrix[0].length : 0;
  
  return matrix.every(
    (row) =>
      Array.isArray(row) &&
      row.length === firstRowLength &&
      row.every((val) => typeof val === 'number' && !isNaN(val))
  );
};

/**
 * Convertir string a matriz
 */
export const parseMatrixFromString = (input: string): number[][] | null => {
  try {
    const parsed = JSON.parse(input);
    if (isValidMatrix(parsed)) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
};

/**
 * Formatear tiempo de procesamiento
 */
export const formatProcessingTime = (ms: number): string => {
  if (ms < 1000) {
    return `${ms}ms`;
  }
  return `${(ms / 1000).toFixed(2)}s`;
};

/**
 * Generar matriz aleatoria para testing
 */
export const generateRandomMatrix = (rows: number, cols: number, maxValue = 10): number[][] => {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => Math.floor(Math.random() * maxValue))
  );
};

/**
 * Obtener dimensiones de matriz
 */
export const getMatrixDimensions = (matrix: number[][]): { rows: number; cols: number } => {
  return {
    rows: matrix.length,
    cols: matrix[0]?.length || 0,
  };
};
