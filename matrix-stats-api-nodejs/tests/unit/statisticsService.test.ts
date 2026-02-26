import {
  calculateStatistics,
  checkIfDiagonal,
  roundToDecimals,
  validateMatricesInput,
  MatricesInput,
} from '../../../src/services/statisticsService';

describe('statisticsService', () => {
  describe('calculateStatistics', () => {
    it('should calculate statistics for a single matrix pair', () => {
      const matrices = [
        {
          Q: [[1, 0], [0, 1]],
          R: [[1, 2], [0, 3]],
        },
      ];

      const stats = calculateStatistics(matrices);

      expect(stats).toHaveProperty('global_statistics');
      expect(stats).toHaveProperty('diagonal_analysis');
      expect(stats).toHaveProperty('per_matrix_details');
      expect(stats.global_statistics.max).toBe(3);
      expect(stats.global_statistics.min).toBe(0);
      expect(stats.global_statistics.sum).toBe(7);
    });

    it('should identify diagonal matrices', () => {
      const matrices = [
        {
          Q: [
            [1, 0, 0],
            [0, 2, 0],
            [0, 0, 3],
          ],
          R: [
            [1, 0, 0],
            [0, 2, 0],
            [0, 0, 3],
          ],
        },
      ];

      const stats = calculateStatistics(matrices);

      expect(stats.per_matrix_details[0].Q_is_diagonal).toBe(true);
      expect(stats.per_matrix_details[0].R_is_diagonal).toBe(true);
    });

    it('should reject empty matrices array', () => {
      const matrices: typeof MatricesInput = { matrices: [] };

      expect(() => {
        calculateStatistics(matrices.matrices);
      }).toThrow('Invalid or empty matrices array');
    });

    it('should reject invalid matrix structure', () => {
      const matrices = [
        {
          Q: [[1, 2]],
          R: undefined,
        } as any,
      ];

      expect(() => {
        calculateStatistics(matrices);
      }).toThrow();
    });

    it('should calculate standard deviation', () => {
      const matrices = [
        {
          Q: [[1, 2], [3, 4]],
          R: [[5, 6], [7, 8]],
        },
      ];

      const stats = calculateStatistics(matrices);

      expect(stats.global_statistics).toHaveProperty('std_dev');
      expect(typeof stats.global_statistics.std_dev).toBe('number');
    });
  });

  describe('checkIfDiagonal', () => {
    it('should identify diagonal matrix', () => {
      const matrix = [
        [1, 0, 0],
        [0, 2, 0],
        [0, 0, 3],
      ];

      const result = checkIfDiagonal(matrix);
      expect(result).toBe(true);
    });

    it('should identify non-diagonal matrix', () => {
      const matrix = [
        [1, 2, 0],
        [0, 2, 0],
        [0, 0, 3],
      ];

      const result = checkIfDiagonal(matrix);
      expect(result).toBe(false);
    });

    it('should identify zero matrix as diagonal', () => {
      const matrix = [
        [0, 0],
        [0, 0],
      ];

      const result = checkIfDiagonal(matrix);
      expect(result).toBe(true);
    });
  });

  describe('validateMatricesInput', () => {
    it('should accept valid input', () => {
      const input = {
        matrices: [
          {
            Q: [[1, 0], [0, 1]],
            R: [[1, 2], [0, 3]],
          },
        ],
      };

      expect(() => {
        validateMatricesInput(input);
      }).not.toThrow();
    });

    it('should reject empty matrices array', () => {
      const input = {
        matrices: [],
      };

      expect(() => {
        validateMatricesInput(input);
      }).toThrow('Matrices array cannot be empty');
    });

    it('should reject missing Q or R', () => {
      const input = {
        matrices: [
          {
            Q: [[1, 0], [0, 1]],
          },
        ],
      } as any;

      expect(() => {
        validateMatricesInput(input);
      }).toThrow();
    });
  });

  describe('roundToDecimals', () => {
    it('should round to specified decimals', () => {
      const result = roundToDecimals(3.14159, 2);
      expect(result).toBe(3.14);
    });

    it('should handle zero decimals', () => {
      const result = roundToDecimals(3.7, 0);
      expect(result).toBe(4);
    });
  });
});
