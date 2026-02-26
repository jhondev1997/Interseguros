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
  });

  describe('GET /health', () => {
    it('should return health status', async () => {
      const response = await request(app).get('/health');

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('healthy');
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body.version).toBe('1.0.0');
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
  });

  describe('404 Not Found', () => {
    it('should return 404 for non-existent route', async () => {
      const response = await request(app).get('/api/v1/non-existent');

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });
});
