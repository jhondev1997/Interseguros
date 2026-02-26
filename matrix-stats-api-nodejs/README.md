# API Node.js - Estadísticas de Matrices

## 📋 Descripción

API REST construida con **Express.js** que calcula estadísticas avanzadas sobre matrices procesadas. Recibe matrices Q y R de la API de Go y realiza análisis completo de datos.

### Características Principales

✅ **Estadísticas Completas**: Máximo, mínimo, promedio, suma, desviación estándar  
✅ **Análisis Diagonal**: Detección de matrices diagonales  
✅ **Validación Robusta**: Verificación exhaustiva de entrada  
✅ **Escalable**: Procesamiento eficiente de múltiples matrices  
✅ **Logging Estructurado**: Winston para logs profesionales  
✅ **Seguridad**: Rate limiting, CORS, helmet headers  
✅ **Testing Completo**: Jest + Supertest para pruebas  

## 🚀 Quick Start

### Requisitos Previos

- Node.js >= 18.0
- npm >= 8.0
- Docker (opcional)

### Instalación Local

```bash
# Clonar repositorio
cd matrix-stats-api-nodejs

# Instalar dependencias
npm install

# Ejecutar servidor (desarrollo)
npm run dev
```

El servidor iniciará en `http://localhost:3001`

### Ejecutar en Producción

```bash
npm start
```

### Ejecutar en Docker

```bash
# Build imagen
docker build -t interseguros/matrix-stats-api:1.0.0 .

# Ejecutar contenedor
docker run -p 3001:3001 \
  -e NODE_ENV=production \
  -e JWT_SECRET=your-secret \
  interseguros/matrix-stats-api:1.0.0
```

## 🔌 Endpoints

### Health Check
```bash
GET /health

Response (200):
{
  "status": "healthy",
  "timestamp": "2026-02-25T10:30:00.000Z",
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

### Calcular Estadísticas
```bash
POST /api/v1/matrices/statistics
Content-Type: application/json

Request Body:
{
  "matrices": [
    {
      "Q": [
        [-0.123, 0.904],
        [-0.492, 0.368]
      ],
      "R": [
        [8.124, 9.601],
        [0, 1.844]
      ]
    }
  ]
}

Response (200):
{
  "success": true,
  "data": {
    "global_statistics": {
      "max": 9.601,
      "min": -0.492,
      "mean": 3.548,
      "sum": 28.384,
      "std_dev": 5.321,
      "count": 8
    },
    "diagonal_analysis": {
      "total_matrices": 1,
      "diagonal_matrices": 0,
      "any_diagonal": false
    },
    "per_matrix_details": [
      {
        "Q_is_diagonal": false,
        "R_is_diagonal": false,
        "Q_dimensions": {
          "rows": 2,
          "cols": 2
        },
        "R_dimensions": {
          "rows": 2,
          "cols": 2
        }
      }
    ]
  },
  "processing_time_ms": 5,
  "message": "Statistics calculated successfully"
}
```

## 📊 Estructura del Código

```
matrix-stats-api-nodejs/
├── src/
│   ├── index.js              # Punto de entrada, configuración Express
│   │
│   ├── config/               # Configuración
│   │   ├── config.js         # Variables de entorno
│   │   └── logger.js         # Winston logger
│   │
│   ├── middleware/           # Middleware HTTP
│   │   ├── auth.js           # JWT validation
│   │   └── errorHandler.js   # Manejo de errores
│   │
│   ├── routes/               # Definición de rutas
│   │   └── matrix.js         # Rutas de matriz
│   │
│   ├── controllers/          # Controladores
│   │   └── matrixController.js
│   │
│   ├── services/             # Lógica de negocio
│   │   └── statisticsService.js
│   │
│   └── utils/                # Utilidades
│
├── tests/
│   ├── unit/                 # Pruebas unitarias
│   └── integration/          # Pruebas de integración
│
├── package.json
├── jest.config.js            # Configuración Jest
├── .eslintrc.json            # Configuración ESLint
├── .env.example              # Variables de entorno
├── Dockerfile                # Contenerización
└── README.md                # Este archivo
```

## 🧪 Testing

### Ejecutar Todas las Pruebas

```bash
npm test
```

### Pruebas con Watch Mode

```bash
npm run test:watch
```

### Pruebas de Integración

```bash
npm run test:integration
```

### Generar Reporte de Cobertura

```bash
npm test -- --coverage
```

## 📝 Documentación de Código

### Estándares JSDoc

El código utiliza JSDoc para documentación:

```javascript
/**
 * Calcula estadísticas para un conjunto de matrices
 * @param {Array<Object>} matrices - Array de matrices Q y R
 * @returns {Object} Objeto con todas las estadísticas
 * @throws {Error} Si las matrices son inválidas
 * 
 * @example
 * const stats = calculateStatistics(matrices);
 */
function calculateStatistics(matrices) {
  // ...
}
```

### Convenciones de Código

- **Nombres Variables**: camelCase
- **Nombres Constantes**: CONSTANT_CASE
- **Nombres Funciones**: camelCase (verbo + sustantivo)
- **Archivo por módulo**: Evitar archivos muy grandes
- **Errores**: Usar clases de error personalizadas cuando aplique

## 🔐 Seguridad

### Middleware de Seguridad

- **Helmet**: Headers de seguridad HTTP
- **CORS**: Control de origen configurable
- **Rate Limiting**: 100 requests / 15 minutos (configurable)
- **Body Parser**: Límite de tamaño configurado

### JWT Configuration

```env
JWT_SECRET=your-256-bit-secret-key-here
JWT_EXPIRATION=24h
```

### Variables de Entorno Críticas

```env
NODE_ENV=production
JWT_SECRET=your-secret-key-min-32-chars
CORS_ORIGIN=https://yourdomain.com
```

## 📈 Logging

### Niveles de Log

- **error**: Errores críticos
- **warn**: Advertencias
- **info**: Información general (recomendado en producción)
- **debug**: Información detallada para diagnóstico

### Configuración

```env
LOG_LEVEL=info
```

### Ejemplo de Salida

```
2026-02-25 10:30:00:123 [info]: POST /api/v1/matrices/statistics - IP: 192.168.1.1
2026-02-25 10:30:00:125 [info]: Matrices processed successfully {
  "matricesCount": 1,
  "processingTime": 5
}
```

## 📊 Estadísticas Calculadas

### Global Statistics

- **max**: Valor máximo en todas las matrices
- **min**: Valor mínimo
- **mean**: Promedio aritmético
- **sum**: Suma total
- **std_dev**: Desviación estándar
- **count**: Total de elementos

### Diagonal Analysis

- **total_matrices**: Número de matrices procesadas
- **diagonal_matrices**: Cantidad que son diagonales
- **any_diagonal**: Boolean si hay alguna diagonal

### Per Matrix Details

Para cada matriz se reporta:
- Si Q es diagonal
- Si R es diagonal
- Dimensiones de Q y R

## 🔄 Integración con API Go

### Flujo de datos

```
[Cliente] 
    ↓
[API Go: Calcula QR]
    ↓ (HTTP POST)
[API Node.js: Calcula Estadísticas]
    ↓
[Respuesta al Cliente]
```

### Consumo de API Go

Si necesitas consultar la API de Go:

```javascript
const goResponse = await fetch('http://matrix-rotation-api:8080/api/v1/matrices/qr', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({ matrix: yourMatrix })
});
```

## ⚙️ Configuración

### Variables Clave

| Variable | Descripción | Default |
|----------|-------------|---------|
| PORT | Puerto del servidor | 3001 |
| NODE_ENV | Ambiente | development |
| LOG_LEVEL | Nivel de logging | info |
| JWT_SECRET | Clave JWT (IMPORTANTE) | - |
| CORS_ORIGIN | Origen CORS permitido | * |
| RATE_LIMIT_WINDOW | Ventana rate limit (ms) | 900000 |
| RATE_LIMIT_MAX_REQUESTS | Max requests por ventana | 100 |

Ver [.env.example](../.env.example) para lista completa.

## 🚀 Optimización

### Performance Considerations

1. **Matrices Grandes**: Validar tamaño máximo en middleware
2. **Caching**: Implementar para estadísticas recurrentes
3. **Async Processing**: Para matrices muy grandes, considerar procesamiento en background

### Mejoras Futuras

- [ ] WebSocket para updates en tiempo real
- [ ] Base de datos para histórico
- [ ] Caching con Redis
- [ ] GraphQL API
- [ ] Documentación Swagger/OpenAPI

## 🛠️ Desarrollo

### Setup Inicial

```bash
# Instalar con producción como fallback
npm ci

# Ejecutar en modo desarrollo
npm run dev

# Ver logs en tiempo real
tail -f logs/all.log
```

### Debug

```bash
# Ejecutar con debugging
NODE_DEBUG_MODULES=* npm start

# Ver logs de debug
LOG_LEVEL=debug npm start
```

### Lint y Format

```bash
# Verificar código
npm run lint

# Arreglar automáticamente
npm run lint:fix
```

## 🤝 Estructura de Error

Todas las respuestas de error siguen este formato:

```json
{
  "success": false,
  "error": "Descripción del error",
  "code": 400
}
```

Códigos HTTP comunes:
- **400**: Bad Request (entrada inválida)
- **401**: Unauthorized (falta token)
- **404**: Not Found (ruta no existe)
- **500**: Internal Server Error

## 📝 Changelog

### v1.0.0 (2026-02-25)
- 🎉 Release inicial
- ✅ Cálculo de estadísticas
- ✅ Detección de matrices diagonales
- ✅ Autenticación JWT
- ✅ Rate limiting
- ✅ Testing completo

## 📞 Soporte

Para problemas:

1. Ver logs: `LOG_LEVEL=debug npm run dev`
2. Validar entrada JSON
3. Verificar JWT token válido
4. Consultar documentación de API Go

---

**Última actualización**: 25 de febrero de 2026  
**Versión**: 1.0.0  
**Estado**: ✅ Production Ready
