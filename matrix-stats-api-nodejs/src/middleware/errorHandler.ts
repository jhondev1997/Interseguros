import { Request, Response, NextFunction } from 'express';
import logger from '../config/logger';

interface CustomError extends Error {
  status?: number;
  statusCode?: number;
}

/**
 * Middleware para manejo centralizado de errores
 * @param err - Error object
 * @param req - Express request
 * @param res - Express response
 * @param next - Express next middleware
 */
const errorHandler = (
  err: CustomError,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  const status = err.status || err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  logger.error(`Error: ${message}`, { status, error: err });

  res.status(status).json({
    success: false,
    error: message,
    code: status,
    ...(process.env.NODE_ENV === 'development' && { details: err.stack }),
  });
};

export default errorHandler;
