# Arquitectura de Solución - Sistema de Procesamiento de Matrices

## 📋 Descripción General

Esta solución implementa un sistema distribuido de procesamiento de matrices utilizando dos APIs independientes que se comunican mediante HTTP. La arquitectura está diseñada siguiendo principios SOLID, patrones de diseño robustos y mejores prácticas de desarrollo de nivel senior.

### Componentes Principales

```
┌─────────────────────────────────────────────────────────────┐
│                      Cliente (Frontend)                     │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│          API Go (Fiber) - Port 8080                         │
│          ├─ Recibe matriz original                          │
│          ├─ Calcula Factorización QR                        │
│          ├─ Envía resultados a API Node.js                 │
│          └─ Autenticación JWT                               │
└────────────────┬────────────────────────────────────────────┘
                 │ HTTP/REST
                 ▼
┌─────────────────────────────────────────────────────────────┐
│        API Node.js (Express) - Port 3001                    │
│        ├─ Recibe matrices procesadas                        │
│        ├─ Calcula Estadísticas                              │
│        ├─ Verifica matriz diagonal                          │
│        └─ Retorna resultados                                │
└─────────────────────────────────────────────────────────────┘
```

## 🏗️ Arquitectura Detallada

### 1. API Go (matrix-rotation-api-go)

#### Responsabilidades
- Recibir matriz rectangular de entrada
- Calcular factorización QR (descomposición QR)
- Enviar matrices Q y R a la API de Node.js
- Validar entrada de usuario
- Gestionar autenticación JWT

#### Estructura de Directorios
```
matrix-rotation-api-go/
├── cmd/
│   └── main.go              # Punto de entrada de la aplicación
├── internal/
│   ├── handlers/            # Controladores HTTP
│   │   ├── matrix.go        # Endpoints de matriz
│   │   └── health.go        # Health check
│   ├── services/            # Lógica de negocio
│   │   ├── qr_service.go    # Servicio QR
│   │   └── http_client.go   # Cliente HTTP para Node.js
│   ├── models/              # Estructuras de datos
│   │   └── matrix.go        # Modelos de matriz
│   ├── middleware/          # Middleware
│   │   ├── jwt.go           # Validación JWT
│   │   ├── logging.go       # Logging
│   │   └── error.go         # Manejo de errores
│   └── utils/               # Funciones utilitarias
│       ├── validation.go    # Validación
│       └── logger.go        # Logger configurado
├── tests/
│   ├── unit/                # Pruebas unitarias
│   └── integration/         # Pruebas integración
├── go.mod                   # Módulo Go
├── go.sum                   # Dependencias
├── Dockerfile               # Contenerización
└── README.md               # Documentación
```

#### Stack Tecnológico
- **Framework**: Fiber (web framework minimalista)
- **QR Decomposition**: gonum/matrix
- **Validación**: validator/v10
- **JWT**: golang-jwt/jwt
- **Logging**: slog (standard library Go 1.21+)
- **Testing**: testing (standard library) + testify

### 2. API Node.js (matrix-stats-api-nodejs)

#### Responsabilidades
- Recibir matrices Q y R de la API Go
- Calcular estadísticas (máximo, mínimo, promedio, suma)
- Verificar si las matrices son diagonales
- Retornar resultados con metadatos
- Gestionar autenticación JWT

#### Estructura de Directorios
```
matrix-stats-api-nodejs/
├── src/
│   ├── routes/              # Definición de rutas
│   │   └── matrix.js        # Rutas de matriz
│   ├── controllers/         # Controladores
│   │   └── matrixController.js
│   ├── services/            # Servicios de lógica
│   │   ├── statisticsService.js
│   │   └── matrixService.js
│   ├── middleware/          # Middleware
│   │   ├── auth.js          # JWT middleware
│   │   ├── errorHandler.js  # Manejo de errores
│   │   └── logger.js        # Logging
│   ├── utils/               # Funciones utilitarias
│   │   ├── validators.js
│   │   └── helpers.js
│   ├── config/              # Configuración
│   │   ├── config.js
│   │   └── logger.js
│   └── index.js             # Punto de entrada
├── tests/
│   ├── unit/                # Pruebas unitarias
│   └── integration/         # Pruebas integración
├── package.json             # Dependencias NPM
├── .env.example             # Variables de entorno
├── Dockerfile               # Contenerización
└── README.md               # Documentación
```

#### Stack Tecnológico
- **Framework**: Express.js
- **Validación**: joi
- **JWT**: jsonwebtoken
- **Logging**: winston
- **Testing**: jest + supertest
- **Linter**: ESLint
- **Formatter**: Prettier

## 📡 Flujo de Datos

### Caso de Uso: Procesamiento de Matriz

```
1. Cliente envía matriz al endpoint:
   POST /api/v1/matrices/qr
   Body: {
     "matrix": [[1,2,3], [4,5,6], [7,8,9]],
     "jwt_token": "..."
   }

2. API Go (Fiber):
   - Valida JWT
   - Valida estructura de matriz
   - Calcula factorización QR
   - Llama a API Node.js

3. API Node.js (Express):
   - Recibe matrices Q y R
   - Calcula estadísticas
   - Verifica matriz diagonal
   - Retorna resultados

4. Respuesta final:
   {
     "qr_decomposition": {
       "Q": [[...]],
       "R": [[...]]
     },
     "statistics": {
       "max": 9,
       "min": 1,
       "mean": 5,
       "sum": 45,
       "is_diagonal": false
     },
     "processing_time_ms": 125
   }
```

## 🔐 Seguridad

### Autenticación JWT
- **Implementación**: Bilateralmente en ambas APIs
- **Secret**: Variables de entorno (nunca en código)
- **Expiración**: 24 horas configurables
- **Validación**: En middleware de cada API

### Validaciones de Entrada
- Esquema de matriz validado
- Tipos de datos verificados
- Límites de tamaño establecidos
- Caracteres especiales sanitizados

### CORS
- Configurado per-origin
- Métodos permitidos especificados
- Headers de seguridad incluidos

## 🐳 Deployment con Docker

### Configuración Multi-contenedor
```yaml
- matrix-rotation-api: Puerto 8080 (Go/Fiber)
- matrix-stats-api: Puerto 3001 (Node.js/Express)
- Red compartida para comunicación
- Health checks configurados
- Restart policy: unless-stopped
```

### Volúmenes
- Logs persistentes
- Datos de sesión (si aplica)

## 📊 Pruebas

### Estrategia de Testing
1. **Unitarias**: Funciones individuales sin dependencias
2. **Integración**: Flujo completo entre componentes
3. **Setup**: Fixtures y mocks previos

### Cobertura Esperada
- Lógica de negocio: 85%+
- Handlers: 75%+
- Utilities: 90%+

## 📝 Documentación de Código

### Estándares
- **Comentarios**: Explicar el "por qué", no el "qué"
- **Nombres**: Descriptivos y en inglés
- **Funciones**: Documentadas en formato estándar
- **Ejemplos**: Incluidos para funciones complejas

### Formatos por Lenguaje
- **Go**: Comentarios estándar (GoDoc)
- **Node.js**: JSDoc comments

## 🚀 Despliegue a Producción

### Checklist Pre-Producción
- [ ] Variables de entorno configuradas
- [ ] JWT_SECRET actualizado
- [ ] Logs centralizados
- [ ] Backups configurados
- [ ] Monitoring activo
- [ ] Rate limiting activado
- [ ] HTTPS habilitado
- [ ] Pruebas pasadas

### Estrategia de Escalado
- **Horizontal**: Múltiples instancias con load balancer
- **Vertical**: Optimización de recursos
- **Caché**: Implementar para respuestas frecuentes

## 📈 Monitoreo y Observabilidad

### Logs
- Formato JSON para parsing
- Niveles: DEBUG, INFO, WARN, ERROR
- Timestamps en UTC

### Métricas
- Tiempo de respuesta
- Tasa de error
- Uso de recursos
- Requests por segundo

### Health Checks
- Endpoint: `/health`
- Verificación cada 30s
- Respuesta: 200 OK

## 🔄 Comunicación entre APIs

### Protocolo HTTP REST
- **Método**: POST
- **Headers**: Content-Type: application/json, Authorization: Bearer {jwt}
- **Timeout**: 30s (configurable)
- **Reintentos**: 3 intentos con backoff exponencial

### Consideraciones de Resiliencia
- Circuit breaker (implementar si es necesario)
- Retry logic con backoff
- Timeout configurado
- Error handling robusto

## 📦 Versionado de API

### Esquema
- Versión en la URL: `/api/v1/...`
- Backwards compatibility mantenida
- Breaking changes requieren versión mayor

## 🔗 Referencias Externas

- [Fiber Framework](https://gofiber.io/)
- [Express.js](https://expressjs.com/)
- [QR Decomposition](https://en.wikipedia.org/wiki/QR_decomposition)
- [JWT Best Practices](https://tools.ietf.org/html/rfc8725)
- [Docker Best Practices](https://docs.docker.com/config/containers/multi-container/)

---

**Última actualización**: 25 de febrero de 2026  
**Versión**: 1.0.0
