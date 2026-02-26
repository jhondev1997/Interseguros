# Especificación Completa de APIs

## 📋 Tabla de Contenidos

- [API Go - Rotación de Matrices](#api-go)
- [API Node.js - Estadísticas](#api-nodejs)
- [Formatos de Respuesta](#formatos)
- [Manejo de Errores](#manejo-de-errores)
- [Ejemplos Completos](#ejemplos)

---

## API Go 

### Base URL
```
http://localhost:8080
```

### Autenticación
Todos los endpoints (excepto `/health` y `/api/v1/auth/token`) requieren JWT:
```
Authorization: Bearer {token}
```

---

### 1. Health Check

**Endpoint:**
```
GET /health
```

**Descripción:** Verifica que el servidor está operativo

**Respuesta Exitosa (200):**
```json
{
  "status": "healthy",
  "timestamp": "2026-02-25T10:30:00Z",
  "version": "1.0.0"
}
```

---

### 2. Obtener Token JWT

**Endpoint:**
```
GET /api/v1/auth/token
```

**Descripción:** Genera un JWT para autenticación (solo desarrollo)

**Respuesta Exitosa (200):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expires_in": 86400,
  "type": "Bearer"
}
```

**Nota:** Token válido por 24 horas

---

### 3. Procesar Matriz - Factorización QR

**Endpoint:**
```
POST /api/v1/matrices/qr
```

**Autenticación:** Requerida

**Headers:**
```
Content-Type: application/json
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "matrix": [
    [1, 2, 3],
    [4, 5, 6],
    [7, 8, 9]
  ]
}
```

**Validaciones:**
- Matriz no vacía
- Todas las filas con igual número de columnas
- Solo valores numéricos
- Sin NaN o Infinity

**Respuesta Exitosa (200):**
```json
{
  "success": true,
  "qr_decomposition": {
    "Q": [
      [-0.123, 0.904, -0.408],
      [-0.493, 0.368, 0.816],
      [-0.862, -0.205, -0.408]
    ],
    "R": [
      [8.124, 9.601, 11.079],
      [0, 1.844, 3.688],
      [0, 0, 1.633]
    ]
  },
  "statistics": {
    "max": 11.079,
    "min": -0.862,
    "mean": 3.142,
    "sum": 84.828,
    "is_diagonal": false
  },
  "processing_time_ms": 125,
  "message": "QR decomposition calculated successfully"
}
```

**Error - Sin Autenticación (401):**
```json
{
  "success": false,
  "error": "Missing authorization header",
  "code": 401
}
```

**Error - Matriz Inválida (400):**
```json
{
  "success": false,
  "error": "inconsistent row length at row 1: expected 3, got 2",
  "code": 400
}
```

---

## API Node.js

### Base URL
```
http://localhost:3001
```

---

### 1. Health Check

**Endpoint:**
```
GET /health
```

**Descripción:** Verifica que el servidor está operativo

**Respuesta Exitosa (200):**
```json
{
  "status": "healthy",
  "timestamp": "2026-02-25T10:30:00.000Z",
  "version": "1.0.0"
}
```

---

### 2. Obtener Token JWT

**Endpoint:**
```
GET /api/v1/auth/token
```

**Descripción:** Genera un JWT para autenticación

**Respuesta Exitosa (200):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expires_in": 86400,
  "type": "Bearer"
}
```

---

### 3. Calcular Estadísticas de Matrices

**Endpoint:**
```
POST /api/v1/matrices/statistics
```

**Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "matrices": [
    {
      "Q": [
        [-0.123, 0.904, -0.408],
        [-0.493, 0.368, 0.816],
        [-0.862, -0.205, -0.408]
      ],
      "R": [
        [8.124, 9.601, 11.079],
        [0, 1.844, 3.688],
        [0, 0, 1.633]
      ]
    }
  ]
}
```

**Validaciones:**
- Array `matrices` requerido y no vacío
- Cada matriz debe tener propiedades Q y R
- Q y R deben ser arrays 2D
- Todos los valores numéricos

**Respuesta Exitosa (200):**
```json
{
  "success": true,
  "data": {
    "global_statistics": {
      "max": 11.079,
      "min": -0.862,
      "mean": 2.847,
      "sum": 91.904,
      "std_dev": 5.235,
      "count": 32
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
          "rows": 3,
          "cols": 3
        },
        "R_dimensions": {
          "rows": 3,
          "cols": 3
        }
      }
    ]
  },
  "processing_time_ms": 8,
  "message": "Statistics calculated successfully"
}
```

**Error - Entrada Inválida (400):**
```json
{
  "success": false,
  "error": "Matrix 0 must have both Q and R properties",
  "code": 400
}
```

**Error - Matrices Vacías (400):**
```json
{
  "success": false,
  "error": "Matrices array cannot be empty",
  "code": 400
}
```

---

## Formatos de Respuesta

### Respuesta Exitosa General
```json
{
  "success": true,
  "data": { ... },
  "processing_time_ms": 125,
  "message": "Descripción del éxito"
}
```

### Respuesta de Error General
```json
{
  "success": false,
  "error": "Descripción del error",
  "code": 400
}
```

### Códigos HTTP

| Código | Significado | Caso de Uso |
|--------|------------|-----------|
| 200 | OK | Solicitud exitosa |
| 400 | Bad Request | Entrada inválida, formato incorrecto |
| 401 | Unauthorized | Token faltante o inválido |
| 404 | Not Found | Ruta no existe |
| 500 | Internal Server Error | Error en el servidor |

---

## Manejo de Errores

### Errores Comunes

#### 1. Token Expirado o Inválido
```bash
curl -H "Authorization: Bearer invalid-token" \
  http://localhost:8080/api/v1/matrices/qr \
  -d '{"matrix": [[1,2],[3,4]]}'
```

Respuesta:
```json
{
  "success": false,
  "error": "Invalid or expired token",
  "code": 401
}
```

**Solución:** Solicitar nuevo token en `/api/v1/auth/token`

---

#### 2. Estructura de Matriz Incorrecta
```json
{
  "matrix": [
    [1, 2],
    [3, 4, 5]  // Fila con diferente número de columnas
  ]
}
```

Respuesta:
```json
{
  "success": false,
  "error": "inconsistent row length at row 1: expected 2, got 3",
  "code": 400
}
```

**Solución:** Verificar que todas las filas tengan el mismo número de columnas

---

#### 3. Valores No Numéricos
```json
{
  "matrix": [
    [1, "text"],
    [3, 4]
  ]
}
```

Respuesta: Error de parseo JSON o validación

**Solución:** Usar solo números en la matriz

---

### Retry Logic Recomendado

```bash
# Reintentar en caso de error 5xx
max_retries=3
for i in $(seq 1 $max_retries); do
  response=$(curl -X POST ...)
  if [ $? -eq 0 ]; then
    break
  fi
  sleep $((2 ** i))  # Exponential backoff
done
```

---

## Ejemplos Completos

### Flujo Completo

#### 1. Obtener Token
```bash
TOKEN=$(curl -s http://localhost:8080/api/v1/auth/token | jq -r '.token')
echo $TOKEN
```

#### 2. Procesar Matriz en Go
```bash
curl -X POST http://localhost:8080/api/v1/matrices/qr \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "matrix": [
      [1, 2, 3],
      [4, 5, 6],
      [7, 8, 9]
    ]
  }' | jq .
```

#### 3. Enviar a Node.js (automático desde Go)
La API Go envía automáticamente los datos a Node.js

#### 4. Verificar en Node.js (opcional)
```bash
curl -X POST http://localhost:3001/api/v1/matrices/statistics \
  -H "Content-Type: application/json" \
  -d '{
    "matrices": [
      {
        "Q": [[1, 0], [0, 1]],
        "R": [[2, 1], [0, 2]]
      }
    ]
  }' | jq .
```

---

### Ejemplo con Python

```python
import requests
import json

# 1. Obtener token
token_response = requests.get('http://localhost:8080/api/v1/auth/token')
token = token_response.json()['token']

# 2. Procesar matriz
headers = {
    'Authorization': f'Bearer {token}',
    'Content-Type': 'application/json'
}

matrix = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
payload = {'matrix': matrix}

response = requests.post(
    'http://localhost:8080/api/v1/matrices/qr',
    headers=headers,
    json=payload
)

print(json.dumps(response.json(), indent=2))
```

---

### Ejemplo con JavaScript/Fetch

```javascript
// 1. Obtener token
const tokenResponse = await fetch('http://localhost:8080/api/v1/auth/token');
const { token } = await tokenResponse.json();

// 2. Procesar matriz
const matrix = [[1, 2, 3], [4, 5, 6], [7, 8, 9]];

const response = await fetch('http://localhost:8080/api/v1/matrices/qr', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ matrix })
});

const result = await response.json();
console.log(result);
```

---

## Rate Limiting

**Límite:** 100 requests por 15 minutos

**Header de Respuesta:**
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1645533000
```

**Error (429):**
```
Status: 429 Too Many Requests
Body: Too many requests from this IP, please try again later.
```

---

## CORS

**Orígenes Permitidos:** Configurable via `CORS_ORIGIN`

**Métodos Permitidos:** GET, POST, PUT, DELETE, OPTIONS

**Headers Permitidos:** Origin, Content-Type, Accept, Authorization

---

**Última actualización:** 25 de febrero de 2026  
**Versión API:** 1.0.0
