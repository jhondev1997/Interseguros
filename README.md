# Sistema de Procesamiento de Matrices - Solución coding challenge Fullstack

**Desarrollado por: Jhon Larry Cruz Porras**

## 🎯 Descripción del Proyecto

Desarrollo del coding challenge fullstack, con solución integral de alto rendimiento para procesamiento y análisis de matrices mediante una arquitectura moderna de tres capas: frontend interactivo, dos APIs independientes que colaboran y orquestación mediante Docker. Implementa la descomposición QR (factorización QR) en una API construida con Go/Fiber y análisis estadístico avanzado en una API con Node.js/Express, con una interfaz web profesional en Next.js 14.

### Características Principales

✅ **Arquitectura Triple Capa**: Frontend Next.js, APIs en Go y Node.js, Docker Compose  
✅ **Interfaz Web Moderna**: Dashboard interactivo con Next.js 14 y TypeScript  
✅ **Factorización QR**: Descomposición eficiente de matrices  
✅ **Estadísticas Avanzadas**: Análisis completo de datos matriciales  
✅ **Autenticación JWT**: Seguridad de nivel empresarial  
✅ **Containerización Docker**: Fácil despliegue en cualquier entorno  
✅ **Pruebas Completas**: Unitarias e integración (37 tests)  
✅ **Documentación Senior**: Arquitectura, código y despliegue  

## 📋 Requisitos Previos

- **Docker** >= 20.10
- **Docker Compose** >= 2.0
- **Go** >= 1.21 (para desarrollo local)
- **Node.js** >= 18.0 (para desarrollo local)
- **npm** >= 9.0 (para instalar dependencias)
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

### 3. Levantar Servicios Backend con Docker Compose

```bash
cd shared-infrastructure
docker-compose up --build
```

**APIs iniciadas:**
- Go API: `http://localhost:8080`
- Node.js API: `http://localhost:3001`

### 4. Ejecutar Frontend (En otra terminal)

```bash
cd matrix-frontend
npm install
npm run dev
```

**Frontend disponible:**
- Web: `http://localhost:3000`

### 5. Verificar Health Check

```bash
# API Go
curl http://localhost:8080/health

# API Node.js
curl http://localhost:3001/health

# Frontend
curl http://localhost:3000
```

## 📁 Estructura del Proyecto

```
Interseguros/
├── matrix-frontend/                 # Frontend en Next.js 14
│   ├── app/                         # App Router de Next.js
│   │   ├── layout.tsx              # Layout raíz
│   │   ├── page.tsx                # Página principal
│   │   └── api/                    # API Routes (proxies)
│   │       ├── matrices/           # Proxy a API Go
│   │       └── statistics/         # Proxy a API Node.js
│   ├── components/                  # Componentes React reutilizables
│   │   ├── MatrixInput.tsx         # Entrada de matriz
│   │   ├── QRResult.tsx            # Resultados QR
│   │   └── StatisticsDisplay.tsx   # Visualización de estadísticas
│   ├── context/                     # Context API para estado global
│   ├── hooks/                       # Custom hooks de React
│   ├── lib/                         # Funciones utilitarias
│   ├── types/                       # Definiciones TypeScript
│   ├── Dockerfile
│   ├── package.json
│   ├── tsconfig.json
│   ├── tailwind.config.ts          # Estilos Tailwind CSS
│   └── README.md
│
├── matrix-rotation-api-go/          # API en Go con Fiber
│   ├── cmd/                         # Punto de entrada
│   ├── internal/                    # Código privado
│   │   ├── handlers/               # Controladores HTTP
│   │   ├── services/               # Lógica de negocio
│   │   ├── models/                 # Estructuras de datos
│   │   ├── middleware/             # Middleware (JWT, logging)
│   │   └── utils/                  # Funciones utilitarias
│   ├── tests/                       # Pruebas (8 integration tests)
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
│   ├── tests/                       # Pruebas (37 tests)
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

## 🎨 Frontend (Next.js 14)

### Descripción

Aplicación web moderna construida con Next.js 14, React 18 y TypeScript que proporciona una interfaz intuitiva para interactuar con las APIs de procesamiento de matrices.

### Stack Tecnológico

- **Next.js 14**: Framework React con App Router
- **React 18**: Librería UI componentes
- **TypeScript 5.3**: Tipado estático
- **Tailwind CSS 3**: Estilos utilitarios
- **Zustand**: Gestión de estado
- **Axios**: Cliente HTTP
- **Lucide React**: Iconografía

### Estructura de Carpetas

```
matrix-frontend/
├── app/                    # Next.js App Router
│   ├── layout.tsx         # Layout compartido
│   ├── page.tsx           # Página de inicio
│   └── api/              # API Routes (proxies)
├── components/            # Componentes reutilizables
├── context/              # Context API
├── hooks/                # Custom hooks
├── lib/                  # Utilidades y helpers
└── types/                # Tipos TypeScript
```

### Características

✅ **Interfaz Responsiva**: Diseño adaptable a móvil, tablet y desktop  
✅ **Entrada Flexible**: Múltiples formas de ingresar matrices  
✅ **Visualización de Resultados**: Presentación clara de QR y estadísticas  
✅ **Auth Integration**: Gestión de tokens JWT  
✅ **Error Handling**: Manejo robusto de errores  
✅ **Loading States**: Indicadores visuales de carga  
✅ **TypeScript**: Tipado completo de componentes  

### Desarrollo Local

```bash
cd matrix-frontend

# Instalar dependencias
npm install

# Ejecutar en desarrollo
npm run dev

# Build para producción
npm run build
npm start

# Verificar tipos TypeScript
npm run type-check

# Lint de código
npm run lint
```

### Variables de Entorno

```env
# .env.local
NEXT_PUBLIC_API_GO_URL=http://localhost:8080
NEXT_PUBLIC_API_NODE_URL=http://localhost:3001
```

### Rutas Principales

- `/`: Dashboard principal
- `/api/matrices`: Proxy a API Go
- `/api/statistics`: Proxy a API Node.js

### Componentes Principales

- **MatrixInput**: Formulario para ingresar matrices
- **QRResult**: Visualización de descomposición QR
- **StatisticsDisplay**: Tabla y gráficos de estadísticas
- **Layout**: Estructura principal con navegación


## 🧪 Pruebas

### Estado de Tests

- **API Go**: 10 tests (2 unit + 8 integration) ✅
- **API Node.js**: 37 tests (13 unit + 24 integration) ✅
- **Total**: 47 tests pasados

### Coverage Report

**Node.js API**:
```
Controllers: 100% ✅
Services:   86.84% ✅
Routes:     100% ✅
Coverage:   70.49% (meets 70% threshold)
```

### API Go

```bash
cd matrix-rotation-api-go

# Pruebas unitarias
go test ./tests/unit/... -v

# Pruebas de integración
go test ./tests/integration/... -v

# Todas las pruebas
go test ./... -v

# Pruebas con cobertura
go test ./... -cover
```

### API Node.js

```bash
cd matrix-stats-api-nodejs

# Instalar dependencias
npm install

# Todas las pruebas
npm test

# Pruebas con cobertura
npm run test:coverage

# Solo pruebas unitarias
npm test -- tests/unit/

# Solo pruebas de integración
npm test -- tests/integration/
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

### Diagrama de Flujo

```
┌──────────────────┐
│   Navegador Web  │
│  (http://3000)   │
└────────┬─────────┘
         │
    HTTP/HTTPS
         │
┌────────▼─────────────────────────────┐
│   Next.js Frontend (Port 3000)        │
│  - App Router                        │
│  - API Routes (Proxies)              │
│  - React Components + TypeScript     │
└────────┬──────────────────┬──────────┘
         │                  │
    HTTP │                  │ HTTP
         │                  │
    ┌────▼────┐        ┌────▼─────────┐
    │ API Go  │        │ API Node.js   │
    │ (8080)  │        │ (3001)        │
    │ Fiber   │        │ Express       │
    │ QR      │        │ Statistics    │
    └────┬────┘        └───────────────┘
         │
    Database
    (Optional)
```

### Flujo de Datos Detallado

1. **Cliente Accede a Frontend**
   - Usuario navega a `http://localhost:3000`
   - Next.js sirve la aplicación

2. **Solicitud de Procesamiento**
   - Frontend envía matriz via `/api/matrices` (Proxy Next.js)
   - O solicita estadísticas via `/api/statistics` (Proxy Next.js)

3. **APIs Procesan**
   - Go API realiza descomposición QR (cuando aplica)
   - Node.js API calcula estadísticas
   - Ambas retornan JSON

4. **Response al Frontend**
   - Frontend recibe datos procesados
   - Renderiza resultados en componentes React
   - Muestra al usuario

**Protocolo**: HTTP/1.1  
**Timeout**: 30 segundos  
**Reintentos**: 3 con backoff exponencial  
**CORS**: Configurado para permitir localhost:3000

## 📖 Documentación Adicional

- [ARCHITECTURE.md](./ARCHITECTURE.md) - Arquitectura detallada
- [API.md](./shared-infrastructure/API.md) - Especificación API completa
- [matrix-rotation-api-go/README.md](./matrix-rotation-api-go/README.md) - Documentación API Go
- [matrix-stats-api-nodejs/README.md](./matrix-stats-api-nodejs/README.md) - Documentación API Node.js
- [matrix-frontend/README.md](./matrix-frontend/README.md) - Documentación Frontend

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
npm install
npm run dev
```

**Terminal 3 - Frontend Next.js**:
```bash
cd matrix-frontend
npm install
npm run dev
```

Todas las aplicaciones estarán disponibles:
- Frontend: `http://localhost:3000`
- Go API: `http://localhost:8080`
- Node.js API: `http://localhost:3001`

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

### v1.0.0 (2026-02-26)
- 🎉 Release inicial completo
- ✅ Frontend Next.js 14 con TypeScript
  - Dashboard interactivo
  - Entrada flexible de matrices
  - Visualización de resultados QR y estadísticas
  - API Routes (proxies) a Go y Node.js
- ✅ API Go con factorización QR
  - Unit tests (2 tests)
  - Integration tests (8 tests)
- ✅ API Node.js con estadísticas
  - Unit tests (13 tests)
  - Integration tests (24 tests)
  - Coverage: 70.49%
- ✅ Autenticación JWT
- ✅ Docker Compose setup (APIs en containers)
- ✅ Testing completo (47 tests)
- ✅ Documentación Senior-level
- ✅ Docker Compose setup
- ✅ Testing completo

## 📄 Licencia

Propietario - Interseguros 2026

---

**Última actualización**: 26 de febrero de 2026  
**Versión**: 1.0.0  
**Estado**: ✅ Production Ready
