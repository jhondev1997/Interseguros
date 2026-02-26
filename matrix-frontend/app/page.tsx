'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, BarChart3, Zap } from 'lucide-react';

export default function Home() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      {/* Hero Section */}
      <div className="text-center mb-16">
        <h2 className="text-4xl font-bold text-gray-900 mb-4">
          Herramientas de Análisis Matricial
        </h2>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Realiza descomposición QR y análisis estadístico de matrices de forma rápida y precisa
        </p>
      </div>

      {/* Features Grid */}
      <div className="grid md:grid-cols-2 gap-8 mb-12">
        {/* QR Decomposition */}
        <Link href="/qr" className="group">
          <div className="p-8 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition cursor-pointer h-full">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Zap className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900">Descomposición QR</h3>
            </div>
            
            <p className="text-gray-600 mb-6">
              Factorización QR de matrices rectangulares usando el algoritmo de Gram-Schmidt. 
              Obtén las matrices ortogonal (Q) y triangular superior (R).
            </p>

            <ul className="space-y-2 text-sm text-gray-700 mb-6">
              <li className="flex items-center gap-2">
                <span className="text-blue-600">✓</span>
                Cálculo en tiempo real
              </li>
              <li className="flex items-center gap-2">
                <span className="text-blue-600">✓</span>
                Estadísticas automáticas
              </li>
              <li className="flex items-center gap-2">
                <span className="text-blue-600">✓</span>
                Visualización de resultados
              </li>
            </ul>

            <div className="flex items-center gap-2 text-blue-600 font-semibold group-hover:gap-3 transition">
              Comenzar <ArrowRight className="w-4 h-4" />
            </div>
          </div>
        </Link>

        {/* Statistics */}
        <Link href="/stats" className="group">
          <div className="p-8 border-2 border-gray-200 rounded-lg hover:border-green-500 hover:bg-green-50 transition cursor-pointer h-full">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <BarChart3 className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900">Estadísticas</h3>
            </div>
            
            <p className="text-gray-600 mb-6">
              Análisis estadístico avanzado de matrices. Calcula medias, desviaciones estándar, 
              detecta matrices diagonales y más.
            </p>

            <ul className="space-y-2 text-sm text-gray-700 mb-6">
              <li className="flex items-center gap-2">
                <span className="text-green-600">✓</span>
                Análisis global y por matriz
              </li>
              <li className="flex items-center gap-2">
                <span className="text-green-600">✓</span>
                Detección de matrices diagonales
              </li>
              <li className="flex items-center gap-2">
                <span className="text-green-600">✓</span>
                Exportable a JSON
              </li>
            </ul>

            <div className="flex items-center gap-2 text-green-600 font-semibold group-hover:gap-3 transition">
              Comenzar <ArrowRight className="w-4 h-4" />
            </div>
          </div>
        </Link>
      </div>

      {/* Info Section */}
      <div className="bg-gray-100 rounded-lg p-8">
        <h3 className="text-xl font-bold text-gray-900 mb-4">¿Cómo usar?</h3>
        <ol className="space-y-3 text-gray-700">
          <li className="flex gap-4">
            <span className="inline-flex items-center justify-center w-6 h-6 bg-blue-600 text-white rounded-full flex-shrink-0">1</span>
            <span>Ingresa una matriz en formato JSON, por ejemplo: <code className="bg-white px-2 py-1 rounded font-mono text-sm">[[1, 2], [3, 4]]</code></span>
          </li>
          <li className="flex gap-4">
            <span className="inline-flex items-center justify-center w-6 h-6 bg-blue-600 text-white rounded-full flex-shrink-0">2</span>
            <span>Haz clic en &quot;Calcular&quot; para procesar la matriz</span>
          </li>
          <li className="flex gap-4">
            <span className="inline-flex items-center justify-center w-6 h-6 bg-blue-600 text-white rounded-full flex-shrink-0">3</span>
            <span>Visualiza los resultados y estadísticas en tiempo real</span>
          </li>
        </ol>
      </div>
    </div>
  );
}
