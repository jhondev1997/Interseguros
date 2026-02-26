import 'dotenv/config';

interface Config {
  port: number;
  nodeEnv: string;
  environment: string;
  logLevel: string;
  corsOrigin: string;
  maxBodySize: string;
  requestTimeout: number;
  rateLimitWindow: number;
  rateLimitMaxRequests: number;
  jwtSecret: string;
  jwtExpiration: string;
  goApiUrl: string;
}

const config: Config = {
  port: parseInt(process.env.PORT || '3001', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  environment: process.env.ENVIRONMENT || 'production',
  logLevel: process.env.LOG_LEVEL || 'info',
  corsOrigin: process.env.CORS_ORIGIN || '*',
  maxBodySize: process.env.MAX_BODY_SIZE || '10mb',
  requestTimeout: parseInt(process.env.REQUEST_TIMEOUT || '30000', 10),
  rateLimitWindow: parseInt(process.env.RATE_LIMIT_WINDOW || '900000', 10), // 15 minutos
  rateLimitMaxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
  jwtSecret: process.env.JWT_SECRET || 'your-super-secret-key-change-this-in-production',
  jwtExpiration: process.env.JWT_EXPIRATION || '24h',
  goApiUrl: process.env.GO_API_URL || 'http://localhost:8080',
};

export default config;
