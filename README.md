# Sistema de Procesamiento de Matrices - Solución Empresarial

## 🎯 Descripción del Proyecto

Sistema distribuido de alto rendimiento para procesamiento de matrices mediante dos APIs independientes que colaboran para realizar cálculos complejos. La solución implementa la descomposición QR (factorización QR) en una API construida con Go/Fiber y análisis estadístico avanzado en una API con Node.js/Express.

### Características Principales

✅ **Arquitectura Microservicios**: Dos APIs independientes y escalables  
✅ **Factorización QR**: Descomposición eficiente de matrices  
✅ **Estadísticas Avanzadas**: Análisis completo de datos matriciales  
✅ **Autenticación JWT**: Seguridad de nivel empresarial  
✅ **Containerización Docker**: Fácil despliegue en cualquier entorno  
✅ **Pruebas Completas**: Unitarias e integración  
✅ **Documentación Senior**: Arquitectura, código y despliegue  

## 📋 Requisitos Previos

- **Docker** >= 20.10
- **Docker Compose** >= 2.0
- **Go** >= 1.21 (para desarrollo local)
- **Node.js** >= 18.0 (para desarrollo local)
- **Git** para control de versiones

## 🚀 Quick Start

### 1. Clonar y Preparar el Proyecto

```bash
cd 'la ruta del proyecto donde esté alojado'
```

### 2. Configurar Variables de Entorno

```bash
cp shared-infrastructure/.env.example shared-infrastructure/.env
# Editar .env con valores de producción
```

### 3. Levantar Servicios con Docker Compose

```bash
cd shared-infrastructure
docker-compose up --build
```

### 4. Verificar Health Check

```bash
# API Go
curl http://localhost:8080/health

# API Node.js
curl http://localhost:3001/health
```

## 📁 Estructura del Proyecto

```
Interseguros/
├── matrix-rotation-api-go/          # API en Go con Fiber
│   ├── cmd/                         # Punto de entrada
│   ├── internal/                    # Código privado
│   │   ├── handlers/               # Controladores HTTP
│   │   ├── services/               # Lógica de negocio
│   │   ├── models/                 # Estructuras de datos
│   │   ├── middleware/             # Middleware (JWT, logging)
│   │   └── utils/                  # Funciones utilitarias
│   ├── tests/                       # Pruebas
│   ├── Dockerfile
│   ├── go.mod / go.sum
│   └── README.md
│
├── matrix-stats-api-nodejs/         # API en Node.js con Express
│   ├── src/                         # Código fuente
│   │   ├── routes/                 # Definición de rutas
│   │   ├── controllers/            # Controladores
│   │   ├── services/               # Servicios de lógica
│   │   ├── middleware/             # Middleware
│   │   ├── utils/                  # Utilidades
│   │   └── config/                 # Configuración
│   ├── tests/                       # Pruebas
│   ├── Dockerfile
│   ├── package.json
│   └── README.md
│
├── shared-infrastructure/           # Infraestructura compartida
│   ├── docker-compose.yml          # Orquestación de servicios
│   └── .env.example                # Variables de entorno
│
├── ARCHITECTURE.md                  # Documentación de arquitectura
└── README.md                        # Este archivo
```

## 🔌 Endpoints API

### API Go (Port 8080)

#### Health Check
```bash
GET /health
```

#### Procesar Matriz (Factorización QR)
```bash
POST /api/v1/matrices/qr
Content-Type: application/json
Authorization: Bearer {token}

Body:
{
  "matrix": [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
}

Response:
{
  "success": true,
  "data": {
    "qr_decomposition": {
      "Q": [...],
      "R": [...]
    },
    "statistics": {
      "max": 9,
      "min": 1,
      "mean": 5.0,
      "sum": 45,
      "is_diagonal": false
    }
  },
  "processing_time_ms": 125
}
```

#### Obtener Token (Dummy - Desarrollo)
```bash
GET /api/v1/auth/token
Response:
{
  "token": "eyJhbGc...",
  "expires_in": 86400
}
```

### API Node.js (Port 3001)

#### Health Check
```bash
GET /health
```

#### Procesar Estadísticas
```bash
POST /api/v1/matrices/statistics
Content-Type: application/json

Body:
{
  "matrices": [
    {"Q": [...], "R": [...]}
  ]
}

Response:
{
  "success": true,
  "data": {
    "statistics": {
      "max": 9,
      "min": 1,
      "mean": 5.0,
      "sum": 45,
      "is_diagonal": false
    }
  }
}
```

## 🧪 Pruebas

### API Go

```bash
cd matrix-rotation-api-go

# Pruebas unitarias
go test ./... -v

# Pruebas con cobertura
go test ./... -cover

# Pruebas de integración
go test ./tests/integration -v
```

### API Node.js

```bash
cd matrix-stats-api-nodejs

# Instalar dependencias
npm install

# Pruebas unitarias
npm test

# Pruebas con cobertura
npm run test:coverage

# Pruebas de integración
npm run test:integration
```

## 🔐 Autenticación JWT

### Generar Token

**Desarrollo**:
```bash
curl http://localhost:8080/api/v1/auth/token
```

**Producción**: Implementar endpoint de login seguro

### Usar Token

```bash
curl -H "Authorization: Bearer {token}" \
  http://localhost:8080/api/v1/matrices/qr \
  -d '{"matrix": [[1,2],[3,4]]}'
```

### Configuración

- **Secret**: Variable de entorno `JWT_SECRET` (mínimo 32 caracteres)
- **Expiración**: 24 horas (configurable)
- **Algoritmo**: HS256

## 🐳 Docker & Deployment

### Build Local

```bash
# API Go
cd matrix-rotation-api-go
docker build -t interseguros/matrix-rotation-api:1.0.0 .

# API Node.js
cd matrix-stats-api-nodejs
docker build -t interseguros/matrix-stats-api:1.0.0 .
```

### Ejecutar Servicios

```bash
cd shared-infrastructure
docker-compose up --build
```

### Logs

```bash
# Ver logs de servicio específico
docker-compose logs matrix-rotation-api -f
docker-compose logs matrix-stats-api -f

# Todos los logs
docker-compose logs -f
```

## 📊 Operaciones Soportadas

### Matriz de Entrada
Debe ser una matriz rectangular (m x n) con números reales

### Salida - Factorización QR
- **Matriz Q**: Matriz ortogonal
- **Matriz R**: Matriz triangular superior

### Estadísticas Calculadas
1. **Máximo**: Valor más grande en las matrices
2. **Mínimo**: Valor más pequeño
3. **Promedio**: Media aritmética de todos los valores
4. **Suma Total**: Suma de todos los elementos
5. **Es Diagonal**: Verificación si la matriz es diagonal

## 📈 Métricas y Monitoreo

### Endpoints de Salud
Todas las APIs exponen:
```bash
GET /health
```

Retorna:
```json
{
  "status": "healthy",
  "timestamp": "2026-02-25T10:30:00Z",
  "version": "1.0.0"
}
```

### Logs

**Formato**: JSON para fácil parsing  
**Niveles**: DEBUG, INFO, WARN, ERROR  
**Destino**: Console y archivo (configurable)

## 🔄 Arquitectura de Comunicación

```
Cliente HTTP
    ↓
[API Go/Fiber]
    ↓ (HTTP POST)
[API Node.js/Express]
    ↓
Cliente (Respuesta JSON)
```

**Protocolo**: HTTP/1.1  
**Timeout**: 30 segundos  
**Reintentos**: 3 con backoff exponencial

## 📖 Documentación Adicional

- [ARCHITECTURE.md](./ARCHITECTURE.md) - Arquitectura detallada
- [API.md](./shared-infrastructure/API.md) - Especificación API completa
- [matrix-rotation-api-go/README.md](./matrix-rotation-api-go/README.md) - Documentación API Go
- [matrix-stats-api-nodejs/README.md](./matrix-stats-api-nodejs/README.md) - Documentación API Node.js

## 🛠️ Desarrollo Local

### Setup Inicial

```bash
# Clone y configure
git clone <repo>
cd Interseguros

# Copie variables de entorno
cp shared-infrastructure/.env.example shared-infrastructure/.env

# Instale dependencias
# Go
cd matrix-rotation-api-go
go mod download

# Node.js
cd ../matrix-stats-api-nodejs
npm install
```

### Ejecutar Servicios Localmente

**Terminal 1 - API Go**:
```bash
cd matrix-rotation-api-go
go run cmd/main.go
```

**Terminal 2 - API Node.js**:
```bash
cd matrix-stats-api-nodejs
npm run dev
```

## ⚙️ Configuración

### Variables de Entorno Críticas

```env
JWT_SECRET=your-256-bit-secret-key-here
NODE_API_URL=http://matrix-stats-api:3001
ENVIRONMENT=production
LOG_LEVEL=info
```

Ver [.env.example](./shared-infrastructure/.env.example) para lista completa.

## 🚨 Consideraciones de Seguridad

- ✅ Validación de entrada robusta
- ✅ JWT para autenticación
- ✅ CORS configurado restrictivamente
- ✅ Rate limiting implementado
- ✅ Headers de seguridad configurados
- ⚠️ **IMPORTANTE**: Cambiar `JWT_SECRET` en producción
- ⚠️ **IMPORTANTE**: Usar HTTPS en producción

## 🤝 Contribución

### Estándares de Código

1. **Testing**: Toda funcionalidad debe tener tests
2. **Documentación**: Comentarios claros en código complejo
3. **Formatting**: Usar linters del proyecto
4. **Commits**: Mensajes descriptivos en presente

### Flujo de Cambios

1. Create branch: `git checkout -b feature/nueva-funcionalidad`
2. Commit: `git commit -m "Add: nueva funcionalidad"`
3. Push: `git push origin feature/nueva-funcionalidad`
4. Pull Request con descripción detallada

## 📞 Soporte

Para problemas o preguntas:
1. Revisar [Troubleshooting](#troubleshooting)
2. Consultar documentación específica del componente
3. Revisar logs con nivel DEBUG

## 🔧 Troubleshooting

### El contenedor no inicia
```bash
# Ver logs detallados
docker-compose logs matrix-rotation-api

# Verificar puerto disponible
lsof -i :8080

# Reconstruir imagen
docker-compose up --build
```

### Error de conexión entre APIs
```bash
# Verificar conectividad
docker exec matrix-rotation-api curl http://matrix-stats-api:3001/health

# Verificar red Docker
docker network inspect shared-infrastructure_matrix-network
```

### JWT Token inválido
```bash
# Solicitar nuevo token
curl http://localhost:8080/api/v1/auth/token

# Verificar expiración y secret configurado
```

## 📝 Changelog

### v1.0.0 (2026-02-25)
- 🎉 Release inicial
- ✅ API Go con factorización QR
- ✅ API Node.js con estadísticas
- ✅ Autenticación JWT
- ✅ Docker Compose setup
- ✅ Testing completo

## 📄 Licencia

Propietario - Interseguros 2026

---

**Última actualización**: 25 de febrero de 2026  
**Versión**: 1.0.0  
**Estado**: ✅ Production Ready
