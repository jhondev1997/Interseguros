# Stage 1: Build
FROM golang:1.21-alpine AS builder

WORKDIR /app

# Copiar solo go.mod
COPY go.mod ./

# Copiar código fuente primero
COPY cmd cmd
COPY internal internal

# Descargar y validar dependencias
RUN go mod download
RUN go mod tidy

# Build de la aplicación
RUN CGO_ENABLED=0 GOOS=linux go build -a -installsuffix cgo -o /bin/app ./cmd

# Stage 2: Runtime
FROM alpine:3.18

# Instalar ca-certificates para HTTPS
RUN apk --no-cache add ca-certificates curl

WORKDIR /app

# Copiar binario desde builder
COPY --from=builder /bin/app .

# Variables de entorno por defecto
ENV PORT=8080 \
    ENVIRONMENT=production \
    LOG_LEVEL=info \
    CORS_ORIGIN="*"

# Healthcheck
HEALTHCHECK --interval=30s --timeout=10s --start-period=10s --retries=3 \
    CMD curl -f http://localhost:${PORT}/health || exit 1

# Exponer puerto
EXPOSE ${PORT}

# Ejecutar aplicación
CMD ["./app"]
