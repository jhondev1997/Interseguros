# DEVELOPMENT.md - Guía de Desarrollo Local

## 🛠️ Setup de Entorno de Desarrollo

### 1. Requisitos Previos

```bash
# Go >= 1.21
go version

# Node.js >= 18.0  
node --version
npm --version

# Docker (opcional pero recomendado)
docker --version
docker-compose --version

# Git
git --version
```

### 2. Clonar Proyecto

```bash
git clone <repo-url> Interseguros
cd Interseguros
```

### 3. Estructura de Desarrollo

```
Interseguros/
├── matrix-rotation-api-go/        # Desarrollo API Go
├── matrix-stats-api-nodejs/       # Desarrollo API Node.js
├── shared-infrastructure/         # Configuración compartida
├── ARCHITECTURE.md                # Documentación
├── DEPLOYMENT.md                  # Guía despliegue
├── DEVELOPMENT.md                 # Este archivo
└── README.md                       # Introducción
```

---

## 🚀 Desarrollo Local - Opción 1: Ejecutar Directamente

### API Go

```bash
# Terminal 1
cd matrix-rotation-api-go

# Descargar dependencias
go mod download

# Ejecutar servidor
go run cmd/main.go

# Servidor en: http://localhost:8080
```

### API Node.js

```bash
# Terminal 2
cd matrix-stats-api-nodejs

# Instalar dependencias
npm install

# Ejecutar en desarrollo
npm run dev

# Servidor en: http://localhost:3001
```

---

## 🐳 Desarrollo Local - Opción 2: Docker Compose

### Entorno Completo

```bash
# Terminal única
cd shared-infrastructure

# Copiar variables
cp .env.example .env

# Levantar servicios
docker-compose up

# Ver en tiempo real
docker-compose logs -f
```

**Servicios Available:**
- API Go: http://localhost:8080
- API Node.js: http://localhost:3001

---

## 📝 Estructura de Código

### API Go - Estructura de Directorios

```
matrix-rotation-api-go/
├── cmd/
│   └── main.go                    # Entry point
├── internal/
│   ├── handlers/
│   │   ├── matrix.go              # ProcessMatrixQR, HealthCheck
│   │   └── health.go              # Health endpoint
│   │
│   ├── services/
│   │   ├── qr_service.go          # CalculateQR, ValidateMatrix
│   │   └── token_service.go       # GenerateToken
│   │
│   ├── models/
│   │   └── matrix.go              # Data structures
│   │
│   ├── middleware/
│   │   └── jwt.go                 # JWT auth middleware
│   │
│   └── utils/
│       └── logger.go              # Logging setup
│
├── tests/
│   ├── unit/
│   │   └── qr_service_test.go
│   └── integration/
│
├── go.mod
├── go.sum
├── Dockerfile
└── README.md
```

### API Node.js - Estructura de Directorios

```
matrix-stats-api-nodejs/
├── src/
│   ├── index.js                   # Entry point
│   │
│   ├── config/
│   │   ├── config.js              # Variables de entorno
│   │   └── logger.js              # Winston logger
│   │
│   ├── middleware/
│   │   ├── auth.js                # JWT validation
│   │   └── errorHandler.js        # Error handling
│   │
│   ├── routes/
│   │   └── matrix.js              # Route definitions
│   │
│   ├── controllers/
│   │   └── matrixController.js    # Request handlers
│   │
│   ├── services/
│   │   └── statisticsService.js   # Business logic
│   │
│   └── utils/
│
├── tests/
│   ├── unit/
│   │   └── statisticsService.test.js
│   └── integration/
│       └── api.test.js
│
├── package.json
├── jest.config.js
├── .eslintrc.json
├── Dockerfile
└── README.md
```

---

## 🧪 Testing

### Tests Locales - Go

```bash
cd matrix-rotation-api-go

# Todos los tests
go test ./... -v

# Con cobertura
go test ./... -cover

# Cobertura detallada
go test ./... -coverprofile=coverage.out
go tool cover -html=coverage.out  # Abre en navegador

# Tests específicos
go test ./internal/services -run TestCalculateQR -v

# Linter
go vet ./...
```

### Tests Locales - Node.js

```bash
cd matrix-stats-api-nodejs

# Instalar dependencias (primera vez)
npm install

# Todos los tests
npm test

# Watch mode
npm run test:watch

# Cobertura
npm test -- --coverage

# Tests de integración
npm run test:integration

# ESLint
npm run lint
npm run lint:fix
```

---

## 🔌 Testing Manual de Endpoints

### Obtener Token

```bash
# Go API
TOKEN=$(curl -s http://localhost:8080/api/v1/auth/token | jq -r '.token')
echo $TOKEN

# Verificar token
echo $TOKEN | jq -R 'split(".") | .[1] | @base64d | fromjson'
```

### Procesar Matriz (QR)

```bash
# Con el token obtenido
curl -X POST http://localhost:8080/api/v1/matrices/qr \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "matrix": [
      [1, 2, 3],
      [4, 5, 6],
      [7, 8, 9]
    ]
  }' | jq
```

### Calcular Estadísticas

```bash
# Node.js API (sin autenticación por ahora)
curl -X POST http://localhost:3001/api/v1/matrices/statistics \
  -H "Content-Type: application/json" \
  -d '{
    "matrices": [
      {
        "Q": [
          [0.1, 0.2],
          [0.3, 0.4]
        ],
        "R": [
          [2, 3],
          [0, 1]
        ]
      }
    ]
  }' | jq
```

### Health Checks

```bash
# Ambas APIs
curl http://localhost:8080/health | jq
curl http://localhost:3001/health | jq

# Con watch
watch -n 2 'curl -s http://localhost:8080/health | jq'
```

---

## 🔧 Desarrollo - Buenas Prácticas

### Control de Versiones

```bash
# Crear rama para nueva feature
git checkout -b feature/nueva-funcionalidad

# Commits descriptivos
git commit -m "Add: nueva funcionalidad en QR service"
git commit -m "Fix: validación de matriz vacía"
git commit -m "Docs: actualizar README"

# Tipos de commits:
# - Add: Nueva funcionalidad
# - Fix: Corrección de bug
# - Docs: Cambios en documentación
# - Refactor: Cambios sin alterar funcionalidad
# - Test: Tests nuevos o modificados
# - Perf: Mejoras de performance
# - CI: Cambios en configuración CI/CD
```

### Código Go

```go
// Estructura básica de función
// CalculateQR calcula la descomposición QR
// Usa método Gram-Schmidt modificado
func CalculateQR(matrix [][]float64, logger *slog.Logger) (QRData, StatsData, error) {
    // Lograr con niveles apropiados
    logger.Info("Starting QR calculation", slog.Int("rows", len(matrix)))
    
    // Manejo de errores explícito
    if len(matrix) == 0 {
        logger.Error("Empty matrix received")
        return QRData{}, StatsData{}, fmt.Errorf("matrix cannot be empty")
    }
    
    // ... lógica ...
    
    logger.Debug("QR calculated successfully", slog.Int("time_ms", duration))
    return qrData, stats, nil
}
```

### Código JavaScript

```javascript
/**
 * Calcula estadísticas para matrices
 * @param {Array<Object>} matrices - Matrices Q y R
 * @returns {Object} Estadísticas calculadas
 * @throws {Error} Si matrices no válidas
 */
function calculateStatistics(matrices) {
  logger.info('Calculating statistics', { matricesCount: matrices.length });
  
  // Validar
  if (!matrices || matrices.length === 0) {
    logger.error('Empty matrices array');
    throw new Error('Matrices array cannot be empty');
  }
  
  // Procesar
  const stats = { /* ... */ };
  
  logger.debug('Statistics calculated', { mean: stats.mean });
  return stats;
}
```

---

## 🔍 Debugging

### Debug Go

```bash
# Ejecutar con logs de debug
LOG_LEVEL=debug go run cmd/main.go

# Breakpoints (delve)
go install github.com/go-delve/delve/cmd/dlv@latest

# Iniciar debugger
dlv debug ./cmd/main.go

# Comandos en dlv:
# (dlv) continue        # Continuar ejecución
# (dlv) break main.main # Breakpoint
# (dlv) next            # Siguiente línea
# (dlv) step            # Step into
# (dlv) print var       # Imprimir variable
```

### Debug Node.js

```bash
# Con inspector
node --inspect src/index.js

# Abrir: chrome://inspect en Chrome

# Con nodemon
nodemon --exec "node --inspect" src/index.js

# Línea de comandos
node --inspect-brk src/index.js
# Luego: node inspect localhost:9229
```

### Logs en Desarrollo

```bash
# Go - Ver logs de debug
LOG_LEVEL=debug docker-compose up matrix-rotation-api

# Node.js - Ver logs de debug
LOG_LEVEL=debug docker-compose up matrix-stats-api

# Seguir logs en tiempo real
docker-compose logs -f matrix-rotation-api
docker-compose logs -f matrix-stats-api
```

---

## 📚 Documentación Interna

### Comentar Código

```go
// Comentario de función (una línea = visible en doc)
// CalculateQR calcula la matriz Q y R

// Comentario multi-línea para documentar parámetros
// Parameters:
//   - matrix: Matriz de entrada
//   - logger: Logger para mensajes
//
// Returns:
//   - QRData: Matrices Q y R
//   - StatsData: Estadísticas
//   - error: Error si falla

// Comentario de implementación (interno)
// Usar Gram-Schmidt porque es numéricamente estable
for j := 0; j < cols; j++ {
    // Proyectar columna j
    // ...
}
```

### Documentación con JSDoc

```javascript
/**
 * Calcula estadísticas de matriz
 * @async
 * @param {Array<number>} values - Valores de matriz
 * @param {Logger} logger - Logger instance
 * @returns {Promise<Stats>} Estadísticas calculadas
 * @throws {ValidationError} Si valores no válidos
 * 
 * @example
 * const stats = await calculateStats([1,2,3]);
 */
async function calculateStats(values, logger) {
  // ...
}
```

---

## 🚀 Workflow de Desarrollo Recomendado

### 1. Crear Feature

```bash
# Crear rama
git checkout -b feature/nueva-feature

# Editar código
nano src/...

# Probar localmente
npm test
go test ./...

# Commit
git add .
git commit -m "Add: nueva feature"
```

### 2. Testing Completo

```bash
# Tests unitarios
npm test
go test ./...

# Manual testing
TOKEN=...
curl ...

# Check de código
npm run lint
go vet ./...
```

### 3. Build Local

```bash
# Build Docker local
docker-compose build --no-cache

# Test en contenedor
docker-compose up

# Validar
curl http://localhost:8080/health
```

### 4. Push y PR

```bash
# Push a rama
git push origin feature/nueva-feature

# Crear Pull Request en GitHub/GitLab
# - Descripción clara
# - Link a issues
# - Screenshots si UI
```

---

## 🆘 Troubleshooting Desarrollo

### Problema: Puerto ya en uso

```bash
# Go (8080)
lsof -i :8080
kill -9 <PID>

# Node.js (3001)
lsof -i :3001
kill -9 <PID>

# O cambiar puerto
GO_API_PORT=8081 go run cmd/main.go
PORT=3002 npm start
```

### Problema: Módulos Go faltando

```bash
go mod download
go mod verify
go tidy
```

### Problema: Dependencias Node.js

```bash
# Limpiar cache
npm cache clean --force
rm -rf node_modules package-lock.json

# Reinstalar
npm install

# Verificar
npm list
```

### Problema: Docker no funciona

```bash
# Verificar Docker
docker ps
docker logs <container-id>

# Rebuild sin cache
docker-compose build --no-cache

# Eliminar volúmenes viejos
docker volume prune

# Ver logs detallados
docker-compose logs -f
```

---

## 📖 Referencias y Recursos

### Go
- [Fiber Docs](https://docs.gofiber.io/)
- [Go Standard Library](https://pkg.go.dev/std)
- [JWT in Go](https://github.com/golang-jwt/jwt)

### Node.js
- [Express.js](https://expressjs.com/)
- [Jest Testing](https://jestjs.io/)
- [Node.js Best Practices](https://github.com/goldbergyoni/nodebestpractices)

### DevOps
- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose](https://docs.docker.com/compose/)

---

## 📝 Checklist de Development

- [ ] Feature branch creado
- [ ] Código escrito y formateado
- [ ] Tests unitarios pasando
- [ ] Tests de integración pasando
- [ ] Linter pasando sin warnings
- [ ] Documentación actualizada
- [ ] Cambios testeados manualmente
- [ ] Commits descriptivos
- [ ] Ready para PR

---

**Última actualización**: 25 de febrero de 2026  
**Versión**: 1.0.0
