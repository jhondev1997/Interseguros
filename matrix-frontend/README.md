# Matrix Frontend

Frontend profesional para análisis de matrices - Descomposición QR y Estadísticas.

## 🚀 Características

- **Descomposición QR**: Factorización QR de matrices usando algoritmo de Gram-Schmidt
- **Análisis Estadístico**: Estadísticas globales y por matriz
- **Detección de Matrices Diagonales**: Identifica automáticamente matrices diagonales
- **Interfaz Moderna**: Diseño responsive con Tailwind CSS
- **TypeScript**: Tipado completo para mayor seguridad
- **Real-time**: Resultados inmediatos

## 📋 Requisitos

- Node.js 18+
- npm o yarn
- APIs locales corriendo:
  - Go API: http://localhost:8080
  - Node.js API: http://localhost:3001

## 🛠️ Instalación

```bash
# Instalar dependencias
npm install

# Variables de entorno
cp .env.example .env.local
```

## 🏃 Ejecución

```bash
# Desarrollo
npm run dev

# Build para producción
npm build
npm run start

# Verificar tipos
npm run type-check
```

El frontend estará disponible en `http://localhost:3000`

## 📁 Estructura del Proyecto

```
matrix-frontend/
├── app/                    # Next.js App Router
│   ├── api/               # API Routes (proxying)
│   ├── qr/                # Página de descomposición QR
│   ├── stats/             # Página de estadísticas
│   ├── layout.tsx         # Layout principal
│   ├── page.tsx           # Home
│   └── globals.css        # Estilos globales
├── components/            # Componentes React
│   ├── Header.tsx         # Encabezado con health checks
│   ├── MatrixInput.tsx    # Entrada de matrices
│   ├── MatrixViewer.tsx   # Visualizador de matrices
│   ├── ResultCard.tsx     # Tarjeta de resultados
│   └── LoadingSpinner.tsx # Indicador de carga
├── hooks/                 # React Hooks personalizados
│   ├── useQRDecomposition.ts
│   └── useMatrixStats.ts
├── lib/                   # Utilidades
│   ├── api-client.ts      # Cliente HTTP
│   └── formatters.ts      # Funciones de formateo
├── types/                 # TypeScript interfaces
│   └── api.ts            # Tipos de API
├── public/               # Archivos estáticos
└── styles/              # Estilos Tailwind

```

## 🔧 Configuración

### Variables de Entorno

```env
NEXT_PUBLIC_GO_API_URL=http://localhost:8080
NEXT_PUBLIC_NODE_API_URL=http://localhost:3001
```

## 📝 Decisiones Técnicas

### Por qué Next.js 14

1. **Full-stack**: Ideal para proyectos complejos que requieren frontend + backend
2. **TypeScript nativo**: Mejor DX y seguridad de tipos
3. **App Router**: Estructura moderna y escalable
4. **API Routes**: Proxying seguro a backends
5. **Performance**: Optimizado para producción
6. **Comunidad**: Ecosistema maduro y bien documentado

### Por qué Tailwind CSS

1. **Utilidad-first**: Desarrollo más rápido
2. **Responsive**: Mobile-first design
3. **Customizable**: Fácil de adaptar a marca
4. **Bundle pequeño**: Solo incluye estilos usados

### Por qué Zustand (opcional)

- Manejo de estado simple y eficiente
- Alternativa ligera a Redux

## 🧪 Pruebas

```bash
# Prueba de health check
curl http://localhost:3000/api/health

# Prueba de QR Decomposition
curl -X POST http://localhost:3000/api/qr \
  -H "Content-Type: application/json" \
  -d '{"matrix": [[1, 2], [3, 4]]}'
```

## 📊 Endpoints Disponibles

### Home
- `GET /` - Página principal

### QR Decomposition
- `GET /qr` - Interfaz de descomposición QR
- `POST /api/qr` - Endpoint de cálculo (proxy)

### Statistics
- `GET /stats` - Interfaz de estadísticas
- `POST /api/stats` - Endpoint de cálculo (proxy)

## 🎨 Personalización

### Colores
Edita `tailwind.config.ts` para cambiar los colores principales.

### Fuentes
Las fuentes se pueden cambiar en `tailwind.config.ts` bajo `theme.extend.fontFamily`.

## 🚀 Despliegue

### Vercel (Recomendado)

```bash
npm install -g vercel
vercel
```

### Docker (Opcional)

```bash
docker build -t matrix-frontend .
docker run -p 3000:3000 matrix-frontend
```

### Plain Node.js

```bash
npm run build
npm run start
```

## 📚 Documentación de APIs

Ver documentación completa en:
- [Go API](../matrix-rotation-api-go/README.md)
- [Node.js API](../matrix-stats-api-nodejs/README.md)

## 🤝 Contribuir

Las decisiones técnicas fueron tomadas considerando:
- Escalabilidad
- Mantenibilidad
- Performance
- UX/DX

Al contribuir, mantén estos principios.

## 📄 Licencia

PROPRIETARY - Interseguros 2026

## 📧 Contacto

Para preguntas técnicas sobre la arquitectura del frontend, refer a este documento.
