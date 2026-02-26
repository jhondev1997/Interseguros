# API Go - Matrix Rotation con Factorización QR

## 📋 Descripción

API REST construida con **Fiber** (framework web minimalista para Go) que implementa la descomposición QR (factorización QR) de matrices rectangulares. 

### Características Principales

✅ **Descomposición QR**: Calcula matrices Q (ortogonal) y R (triangular superior)  
✅ **Estadísticas**: Calcula máximo, mínimo, promedio, suma e identifica matrices diagonales  
✅ **Factorización Gram-Schmidt**: Algoritmo numérico estable  
✅ **Autenticación JWT**: Protección de endpoints  
✅ **Comunicación HTTP**: Integración con API Node.js  
✅ **Logging Estructurado**: JSON logs para parsing automático  
✅ **Error Handling Robusto**: Manejo completo de excepciones  

## 🚀 Quick Start

### Requisitos Previos

- Go >= 1.21
- Docker (opcional)

### Instalación Local

```bash
# Clonar repositorio
cd matrix-rotation-api-go

# Descargar dependencias
go mod download

# Ejecutar servidor
go run cmd/main.go
```

El servidor iniciará en `http://localhost:8080`

### Ejecutar en Docker

```bash
# Build imagen
docker build -t interseguros/matrix-rotation-api:1.0.0 .

# Ejecutar contenedor
docker run -p 8080:8080 \
  -e environment=production \
  -e JWT_SECRET=your-secret \
  interseguros/matrix-rotation-api:1.0.0
```

## 🔌 Endpoints

### Health Check
```bash
GET /health

Response (200):
{
  "status": "healthy",
  "timestamp": "2026-02-25T10:30:00Z",
  "version": "1.0.0"
}
```

### Obtener Token JWT
```bash
GET /api/v1/auth/token

Response (200):
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "expires_in": 86400,
  "type": "Bearer"
}
```

### Procesar Matriz - Factorización QR
```bash
POST /api/v1/matrices/qr
Content-Type: application/json
Authorization: Bearer {token}

Request Body:
{
  "matrix": [
    [1, 2, 3],
    [4, 5, 6],
    [7, 8, 9]
  ]
}

Response (200):
{
  "success": true,
  "qr_decomposition": {
    "Q": [
      [-0.123, 0.904, ...],
      [-0.492, 0.368, ...],
      ...
    ],
    "R": [
      [8.124, 9.601, 10.080],
      [0, 1.844, 3.688],
      ...
    ]
  },
  "statistics": {
    "max": 9,
    "min": 1,
    "mean": 5.0,
    "sum": 45,
    "is_diagonal": false
  },
  "processing_time_ms": 125,
  "message": "QR decomposition calculated successfully"
}
```

## 📊 Estructura del Código

```
matrix-rotation-api-go/
├── cmd/
│   └── main.go              # Punto de entrada, configuración Fiber
│
├── internal/
│   ├── handlers/            # Controladores HTTP
│   │   ├── matrix.go        # ProcessMatrixQR, HealthCheck
│   │   └── ...
│   │
│   ├── services/            # Lógica de negocio
│   │   ├── qr_service.go    # CalculateQR, ValidateMatrix
│   │   ├── token_service.go # GenerateToken
│   │   └── ...
│   │
│   ├── models/              # Estructuras de datos
│   │   └── matrix.go        # MatrixRequest, MatrixResponse, etc.
│   │
│   ├── middleware/          # Middleware HTTP
│   │   └── jwt.go           # JWTMiddleware, LoggingMiddleware
│   │
│   └── utils/               # Utilidades
│       └── logger.go        # InitLogger
│
├── tests/
│   ├── unit/                # Pruebas unitarias
│   └── integration/         # Pruebas de integración
│
├── go.mod / go.sum          # Gestión de dependencias
├── Dockerfile               # Contenerización
├── .dockerignore            # Archivos ignorados en build
└── README.md               # Este archivo
```

## 🧪 Testing

### Ejecutar Todas las Pruebas

```bash
go test ./... -v
```

### Pruebas con Cobertura

```bash
go test ./... -cover

# Generar reporte HTML
go test ./... -coverprofile=coverage.out
go tool cover -html=coverage.out
```

### Pruebas Específicas

```bash
# Pruebas unitarias del servicio QR
go test ./internal/services -run TestCalculateQR -v

# Pruebas de integración
go test ./tests/integration -v
```

## 📝 Documentación de Código

### Estándares

- **Comentarios**: GoDoc format para funciones públicas
- **Nombres**: CamelCase para variables/funciones, PascalCase para tipos
- **Paquetes**: Sin archivo `internal.go`, usar comentarios en archivos
- **Errores**: Retornar error como último parámetro

### Ejemplo de Función Documentada

```go
// CalculateQR calcula la descomposición QR de una matriz rectangular
// utilizando el algoritmo modificado de Gram-Schmidt.
//
// Parameters:
//   - matrix: Matriz de entrada de dimensiones m x n
//   - logger: Logger para debug y errors
//
// Returns:
//   - QRData: Estructura con matrices Q y R
//   - StatsData: Estadísticas de la matriz
//   - error: Error si el cálculo falla
//
// Example:
//   qr, stats, err := CalculateQR(myMatrix, logger)
func CalculateQR(matrix [][]float64, logger *slog.Logger) (QRData, StatsData, error) {
    // ...
}
```

## 🔐 Autenticación JWT

### Generar Token

```bash
curl http://localhost:8080/api/v1/auth/token
```

Respuesta:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expires_in": 86400,
  "type": "Bearer"
}
```

### Usar Token en Solicitudes

```bash
curl -H "Authorization: Bearer {token}" \
  http://localhost:8080/api/v1/matrices/qr \
  -d '{"matrix": [[1,2],[3,4]]}'
```

### Configuración JWT

Las siguientes variables de entorno controlan JWT:

```env
JWT_SECRET=your-256-bit-secret-key-here
# Cambiar obligatoriamente en producción
```

## 📈 Logging

### Niveles de Log

- **DEBUG**: Información detallada para diagnóstico
- **INFO**: Eventos normales (recomendado para producción)
- **WARN**: Situaciones potencialmente problemáticas
- **ERROR**: Errores recuperables

### Configurar Nivel

```env
LOG_LEVEL=info  # debug, info, warn, error
```

### Ejemplo de Salida

```json
{
  "time": "2026-02-25T10:30:00.123456Z",
  "level": "INFO",
  "msg": "Matrix processed successfully",
  "processing_time_ms": 125,
  "matrix_rows": 3,
  "matrix_cols": 3
}
```

## 🔄 Integración con APIS

### Comunicación con API Node.js

Después de calcular QR, la API Go envía automáticamente los resultados a la API Node.js:

```
POST http://matrix-stats-api:3001/api/v1/matrices/statistics
Content-Type: application/json

{
  "matrices": [
    {
      "Q": [...],
      "R": [...]
    }
  ]
}
```

**Variables de entorno:**

```env
NODE_API_URL=http://matrix-stats-api:3001
REQUEST_TIMEOUT=30s
```

## 📐 Algoritmo de Descomposición QR

### Método: Gram-Schmidt Modificado

Para una matriz A de m x n:

1. Para cada columna j:
   - Ortonormalizar respecto a columnas anteriores
   - Calcular norma de proyección
   - Normalizar con Q (matriz ortogonal)

2. Resultado:
   - **Q**: Matriz m x min(m,n) con columnas ortonormales
   - **R**: Matriz min(m,n) x n triangular superior

### Complejidad Computacional

- **Tiempo**: O(m·n²)
- **Espacio**: O(m·n)

### Validaciones

- Matriz no vacía
- Todas las filas con mismo número de columnas
- Sin valores NaN o Inf
- Dimensiones razonables

## 🚀 Optimización y Rendimiento

### Consideraciones de Rendimiento

1. **Matrices Grandes**: Para matrices > 10000 x 10000, considerar:
   - Algoritmo HouseHolder
   - Paralelización con goroutines
   - gonum/matrix para operaciones optimizadas

2. **Caching**: Implementar caché en frontal para matrices idénticas

3. **Streaming**: Para datasets muy grandes, implementar procesamiento en chunks

## 🛠️ Desarrollo

### Setup Inicial

```bash
# Descargar dependencias
go mod download

# Verificar módulo
go mod tidy

# Ejecutar linter (opcional)
go vet ./...
```

### Estructura de Dependencias

```
fiber/v2              - Framework web
golang-jwt/jwt        - JWT tokens
slog (stdlib)         - Structured logging
```

## 📖 Referencias

- [Fiber Documentation](https://docs.gofiber.io/)
- [QR Decomposition](https://en.wikipedia.org/wiki/QR_decomposition)
- [Gram-Schmidt Process](https://en.wikipedia.org/wiki/Gram%E2%80%93Schmidt_process)
- [JWT Best Practices](https://tools.ietf.org/html/rfc8725)
- [Go Comments](https://go.dev/blog/comment)

## 🐛 Troubleshooting

### El servidor no inicia

```bash
# Verificar puerto disponible
lsof -i :8080

# Verificar dependencias
go mod verify

# Ejecutar con debug
LOG_LEVEL=debug go run cmd/main.go
```

### Error al procesar matriz

```bash
# Validar estructura JSON
echo '{"matrix": [[1,2],[3,4]]}' | jq

# Probar con matriz simple
curl -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{"matrix": [[1.0, 2.0], [3.0, 4.0]]}' \
  http://localhost:8080/api/v1/matrices/qr
```

### JWT inválido

```bash
# Solicitar nuevo token
curl http://localhost:8080/api/v1/auth/token | jq '.token'

# Usar token en requests
TOKEN=$(curl -s http://localhost:8080/api/v1/auth/token | jq -r '.token')
curl -H "Authorization: Bearer $TOKEN" http://localhost:8080/api/v1/matrices/qr
```

---

**Última actualización**: 25 de febrero de 2026  
**Versión**: 1.0.0  
**Estado**: ✅ Production Ready
