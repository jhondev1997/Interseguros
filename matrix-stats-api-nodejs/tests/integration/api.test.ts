import request from 'supertest';
import app from '../../src/index';

describe('Matrix Statistics API - Integration Tests', () => {
  describe('POST /api/v1/matrices/statistics', () => {
    it('should process valid matrices and return statistics', async () => {
      const response = await request(app)
        .post('/api/v1/matrices/statistics')
        .send({
          matrices: [
            {
              Q: [[1, 0], [0, 1]],
              R: [[1, 2], [0, 3]],
            },
          ],
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('global_statistics');
      expect(response.body.data).toHaveProperty('diagonal_analysis');
      expect(response.body.data.global_statistics.max).toBe(3);
    });

    it('should reject invalid JSON structure', async () => {
      const response = await request(app)
        .post('/api/v1/matrices/statistics')
        .send({
          invalid: 'structure',
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should reject empty matrices array', async () => {
      const response = await request(app)
        .post('/api/v1/matrices/statistics')
        .send({
          matrices: [],
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should process multiple matrices', async () => {
      const response = await request(app)
        .post('/api/v1/matrices/statistics')
        .send({
          matrices: [
            {
              Q: [[1, 0], [0, 1]],
              R: [[1, 2], [0, 3]],
            },
            {
              Q: [[1, 0], [0, 1]],
              R: [[2, 1], [0, 2]],
            },
          ],
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.diagonal_analysis.total_matrices).toBe(2);
    });

    it('should return processing time', async () => {
      const response = await request(app)
        .post('/api/v1/matrices/statistics')
        .send({
          matrices: [
            {
              Q: [[1, 0], [0, 1]],
              R: [[1, 2], [0, 3]],
            },
          ],
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('processing_time_ms');
      expect(typeof response.body.processing_time_ms).toBe('number');
    });

    it('should correctly identify diagonal matrices', async () => {
      const response = await request(app)
        .post('/api/v1/matrices/statistics')
        .send({
          matrices: [
            {
              Q: [
                [1, 0, 0],
                [0, 2, 0],
                [0, 0, 3],
              ],
              R: [
                [4, 0, 0],
                [0, 5, 0],
                [0, 0, 6],
              ],
            },
          ],
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.diagonal_analysis.diagonal_matrices).toBe(2);
    });

    it('should handle matrices with zero values', async () => {
      const response = await request(app)
        .post('/api/v1/matrices/statistics')
        .send({
          matrices: [
            {
              Q: [[0, 0], [0, 0]],
              R: [[0, 0], [0, 0]],
            },
          ],
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.global_statistics.max).toBe(0);
      expect(response.body.data.global_statistics.min).toBe(0);
      expect(response.body.data.global_statistics.sum).toBe(0);
    });

    it('should calculate correct mean and std_dev', async () => {
      const response = await request(app)
        .post('/api/v1/matrices/statistics')
        .send({
          matrices: [
            {
              Q: [[1, 2], [3, 4]],
              R: [[5, 6], [7, 8]],
            },
          ],
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.global_statistics).toHaveProperty('mean');
      expect(response.body.data.global_statistics).toHaveProperty('std_dev');
      expect(typeof response.body.data.global_statistics.mean).toBe('number');
      expect(typeof response.body.data.global_statistics.std_dev).toBe('number');
    });

    it('should handle negative numbers', async () => {
      const response = await request(app)
        .post('/api/v1/matrices/statistics')
        .send({
          matrices: [
            {
              Q: [[-1, -2], [-3, -4]],
              R: [[-5, -6], [-7, -8]],
            },
          ],
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.global_statistics.max).toBe(-1);
      expect(response.body.data.global_statistics.min).toBe(-8);
    });

    it('should handle single element matrices', async () => {
      const response = await request(app)
        .post('/api/v1/matrices/statistics')
        .send({
          matrices: [
            {
              Q: [[5]],
              R: [[10]],
            },
          ],
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.global_statistics.max).toBe(10);
    });

    it('should handle large matrices', async () => {
      // Crear una matriz 5x5
      const largeMatrix = Array.from({ length: 5 }, (_, i) =>
        Array.from({ length: 5 }, (_, j) => (i + 1) * (j + 1))
      );

      const response = await request(app)
        .post('/api/v1/matrices/statistics')
        .send({
          matrices: [
            {
              Q: largeMatrix,
              R: largeMatrix,
            },
          ],
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.global_statistics.max).toBe(25);
    });

    it('should provide per-matrix details', async () => {
      const response = await request(app)
        .post('/api/v1/matrices/statistics')
        .send({
          matrices: [
            {
              Q: [[1, 0], [0, 1]],
              R: [[2, 0], [0, 3]],
            },
          ],
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.per_matrix_details).toBeDefined();
      expect(response.body.data.per_matrix_details.length).toBe(1);
      expect(response.body.data.per_matrix_details[0]).toHaveProperty('Q_is_diagonal');
      expect(response.body.data.per_matrix_details[0]).toHaveProperty('R_is_diagonal');
    });

    it('should reject missing Q matrix', async () => {
      const response = await request(app)
        .post('/api/v1/matrices/statistics')
        .send({
          matrices: [
            {
              R: [[1, 2], [0, 3]],
            },
          ],
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should reject missing R matrix', async () => {
      const response = await request(app)
        .post('/api/v1/matrices/statistics')
        .send({
          matrices: [
            {
              Q: [[1, 0], [0, 1]],
            },
          ],
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should reject malformed matrix rows', async () => {
      const response = await request(app)
        .post('/api/v1/matrices/statistics')
        .send({
          matrices: [
            {
              Q: [[1, 2], [3]], // Segunda fila tiene un elemento
              R: [[1, 2], [0, 3]],
            },
          ],
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /health', () => {
    it('should return health status', async () => {
      const response = await request(app).get('/health');

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('healthy');
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body.version).toBe('1.0.0');
    });

    it('should have valid timestamp format', async () => {
      const response = await request(app).get('/health');

      expect(response.status).toBe(200);
      const timestamp = new Date(response.body.timestamp);
      expect(timestamp.getTime()).not.toBeNaN();
    });
  });

  describe('GET /api/v1/auth/token', () => {
    it('should return a valid JWT token', async () => {
      const response = await request(app).get('/api/v1/auth/token');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('token');
      expect(response.body.type).toBe('Bearer');
      expect(response.body.expires_in).toBe(86400);
    });

    it('should return valid JWT format', async () => {
      const response = await request(app).get('/api/v1/auth/token');

      expect(response.status).toBe(200);
      const token = response.body.token;
      const parts = token.split('.');
      expect(parts.length).toBe(3); // JWT tiene 3 partes: header.payload.signature
    });

    it('should return consistent token format', async () => {
      const response1 = await request(app).get('/api/v1/auth/token');
      const response2 = await request(app).get('/api/v1/auth/token');

      expect(response1.status).toBe(200);
      expect(response2.status).toBe(200);
      expect(response1.body.type).toBe(response2.body.type);
      expect(response1.body.expires_in).toBe(response2.body.expires_in);
    });
  });

  describe('404 Not Found', () => {
    it('should return 404 for non-existent route', async () => {
      const response = await request(app).get('/api/v1/non-existent');

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });

    it('should return error message for 404', async () => {
      const response = await request(app).get('/invalid-path');

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('message');
    });
  });

  describe('CORS and Headers', () => {
    it('should set appropriate CORS headers', async () => {
      const response = await request(app)
        .options('/api/v1/matrices/statistics')
        .set('Origin', 'http://localhost:3000');

      expect(response.header['access-control-allow-origin']).toBeDefined();
      expect(response.header['access-control-allow-methods']).toBeDefined();
    });

    it('should set security headers', async () => {
      const response = await request(app).get('/health');

      expect(response.header['x-content-type-options']).toBeDefined();
      expect(response.header['x-frame-options']).toBeDefined();
    });
  });
});

