# Stage 1: Build TypeScript
FROM node:18-alpine AS builder

WORKDIR /app

# Copiar archivos de configuración
COPY package*.json ./
COPY tsconfig.json ./

# Instalar dependencias (incluyendo dev)
RUN npm ci

# Copiar código fuente
COPY src ./src

# Build TypeScript
RUN npm run build

# Stage 2: Runtime
FROM node:18-alpine

WORKDIR /app

# Instalar curl para healthcheck
RUN apk add --no-cache curl

# Copiar package.json
COPY package*.json ./

# Instalar solo dependencias de producción
RUN npm ci --only=production

# Copiar build desde builder
COPY --from=builder /app/dist ./dist

# Crear directorio de logs
RUN mkdir -p /app/logs

# Variables de entorno por defecto
ENV NODE_ENV=production \
    PORT=3001 \
    LOG_LEVEL=info \
    CORS_ORIGIN="*"

# Healthcheck
HEALTHCHECK --interval=30s --timeout=10s --start-period=10s --retries=3 \
    CMD curl -f http://localhost:3001/health || exit 1

# Exponer puerto
EXPOSE 3001

# Ejecutar aplicación
CMD ["node", "dist/index.js"]
