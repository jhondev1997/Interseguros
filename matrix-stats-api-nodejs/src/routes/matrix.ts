import { Router } from 'express';
import { processMatricesStatistics } from '../controllers/matrixController';

const router = Router();

/**
 * POST /api/v1/matrices/statistics
 * Calcula estadísticas para matrices procesadas
 *
 * Body:
 * {
 *   "matrices": [
 *     {
 *       "Q": [ [...], [...] ],
 *       "R": [ [...], [...] ]
 *     }
 *   ]
 * }
 *
 * Response:
 * {
 *   "success": true,
 *   "data": {
 *     "global_statistics": {...},
 *     "diagonal_analysis": {...},
 *     "per_matrix_details": [...]
 *   },
 *   "processing_time_ms": 125
 * }
 */
router.post('/statistics', processMatricesStatistics);

export default router;
