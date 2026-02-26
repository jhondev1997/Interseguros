import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import jwt from 'jsonwebtoken';

import config from './config/config';
import logger from './config/logger';
import errorHandler from './middleware/errorHandler';
import matrixRoutes from './routes/matrix';

const app: Express = express();

// Seguridad - Headers
app.use(helmet());

// CORS
app.use(
  cors({
    origin: config.corsOrigin,
    credentials: true,
    optionsSuccessStatus: 200,
  }),
);

// Body Parser
app.use(express.json({ limit: config.maxBodySize }));
app.use(express.urlencoded({ limit: config.maxBodySize, extended: true }));

// Rate Limiting
const limiter = rateLimit({
  windowMs: config.rateLimitWindow,
  max: config.rateLimitMaxRequests,
  message: 'Too many requests from this IP, please try again later.',
});
app.use('/api/', limiter);

// Logging
app.use((req: Request, _res: Response, next: NextFunction) => {
  logger.info(`${req.method} ${req.path} - IP: ${req.ip}`);
  next();
});

// Health Check
app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
  });
});

// Rutas públicas (sin autenticación)
app.get('/api/v1/auth/token', (_req: Request, res: Response) => {
  const token = jwt.sign({ sub: 'user-123' }, config.jwtSecret, {
    expiresIn: config.jwtExpiration,
  } as jwt.SignOptions);

  res.json({
    token,
    expires_in: 86400,
    type: 'Bearer',
  });
});

// Rutas de matriz - sin autenticación requerida para este caso
app.use('/api/v1/matrices', matrixRoutes);

// 404 Handler
app.use((_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: 'Route not found',
    code: 404,
  });
});

// Error Handler
app.use(errorHandler);

// Iniciar servidor solo si se ejecuta directamente (no en tests)
if (require.main === module) {
  const PORT = config.port;

  const server = app.listen(PORT, () => {
    logger.info(`Matrix Statistics API started on port ${PORT}`);
    logger.info(`Environment: ${config.environment}`);
  });

  // Graceful shutdown
  process.on('SIGINT', () => {
    logger.info('SIGINT signal received: closing HTTP server');
    server.close(() => {
      logger.info('HTTP server closed');
      process.exit(0);
    });
  });

  process.on('SIGTERM', () => {
    logger.info('SIGTERM signal received: closing HTTP server');
    server.close(() => {
      logger.info('HTTP server closed');
      process.exit(0);
    });
  });
}

export default app;
