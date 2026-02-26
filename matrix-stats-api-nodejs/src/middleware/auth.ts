import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import config from '../config/config';
import logger from '../config/logger';

interface CustomRequest extends Request {
  user?: jwt.JwtPayload;
}

/**
 * Middleware para validar JWT
 * @param req - Express request
 * @param res - Express response
 * @param next - Express next middleware
 */
const authMiddleware = (
  req: CustomRequest,
  res: Response,
  next: NextFunction,
): void => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    logger.warn('Missing authorization header');
    res.status(401).json({
      success: false,
      error: 'Missing authorization header',
      code: 401,
    });
    return;
  }

  const [scheme, token] = authHeader.split(' ');

  if (scheme !== 'Bearer' || !token) {
    logger.warn('Invalid authorization format');
    res.status(401).json({
      success: false,
      error: 'Invalid authorization format',
      code: 401,
    });
    return;
  }

  try {
    const decoded = jwt.verify(token, config.jwtSecret);
    (req as CustomRequest).user = decoded as jwt.JwtPayload;
    logger.debug('JWT validated successfully');
    next();
  } catch (error) {
    logger.warn(`JWT validation failed: ${(error as Error).message}`);
    res.status(401).json({
      success: false,
      error: 'Invalid or expired token',
      code: 401,
    });
  }
};

export default authMiddleware;
