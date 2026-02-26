#!/bin/bash

# Script para setup rápido del Frontend - Matrix Analysis

echo "🚀 Iniciando setup del Frontend..."

# Crear .env.local si no existe
if [ ! -f .env.local ]; then
    echo "📝 Creando archivo .env.local..."
    cp .env.example .env.local
    echo "✓ Archivo .env.local creado. Actualiza las URLs si es necesario."
fi

# Instalar dependencias si no existe node_modules
if [ ! -d node_modules ]; then
    echo "📦 Instalando dependencias..."
    npm install
else
    echo "✓ Dependencias ya instaladas"
fi

# Verificar tipos
echo "🔍 Verificando tipos TypeScript..."
npm run type-check

echo ""
echo "✅ Setup completado!"
echo ""
echo "Para iniciar el servidor de desarrollo:"
echo "  npm run dev"
echo ""
echo "El frontend estará disponible en:"
echo "  http://localhost:3000"
echo ""
echo "Asegúrate de que las APIs están corriendo:"
echo "  - Go API: http://localhost:8080"
echo "  - Node.js API: http://localhost:3001"
