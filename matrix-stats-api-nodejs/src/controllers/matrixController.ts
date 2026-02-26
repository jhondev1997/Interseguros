import { Request, Response, NextFunction } from 'express';
import logger from '../config/logger';
import {
  calculateStatistics,
  validateMatricesInput,
  StatisticsResult,
} from '../services/statisticsService';

/**
 * Procesa matrices y calcula estadísticas
 * POST /api/v1/matrices/statistics
 * @param req - Express request
 * @param res - Express response
 * @param next - Express next middleware
 */
async function processMatricesStatistics(
  req: Request,
  res: Response,
  _next: NextFunction,
): Promise<void> {
  try {
    const startTime = Date.now();

    // Validar entrada
    validateMatricesInput(req.body);

    // Calcular estadísticas
    const statistics: StatisticsResult = calculateStatistics(req.body.matrices);

    const processingTime = Date.now() - startTime;

    logger.info('Matrices processed successfully', {
      matricesCount: req.body.matrices.length,
      processingTime,
    });

    res.status(200).json({
      success: true,
      data: statistics,
      processing_time_ms: processingTime,
      message: 'Statistics calculated successfully',
    });
  } catch (error) {
    logger.error(`Error processing matrices: ${(error as Error).message}`);

    res.status(400).json({
      success: false,
      error: (error as Error).message,
      code: 400,
    });
  }
}

export { processMatricesStatistics };
