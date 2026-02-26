'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, X } from 'lucide-react';
import { MatrixInput } from '@/components/MatrixInput';
import { ResultCard } from '@/components/ResultCard';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { useMatrixStats } from '@/hooks/useMatrixStats';
import { formatNumber } from '@/lib/formatters';

export default function StatsPage() {
  const [matrices, setMatrices] = useState<Array<{ Q: number[][]; R: number[][] }>>([]);
  const { result, loading, error, calculate, reset } = useMatrixStats();

  const handleAddMatrix = (matrix: number[][]) => {
    // Simulamos crear Q como identidad y R como la matriz
    const Q = Array.from({ length: matrix.length }, (_, i) =>
      Array.from({ length: matrix[0]?.length || 0 }, (_, j) => (i === j ? 1 : 0))
    );
    
    setMatrices([...matrices, { Q, R: matrix }]);
  };

  const handleRemoveMatrix = (index: number) => {
    setMatrices(matrices.filter((_, i) => i !== index));
  };

  const handleCalculate = async () => {
    if (matrices.length === 0) {
      alert('Por favor, añade al menos una matriz');
      return;
    }
    try {
      await calculate(matrices);
    } catch (err) {
      console.error('Error:', err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Link 
          href="/" 
          className="p-2 hover:bg-gray-200 rounded-lg transition"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Estadísticas de Matrices</h1>
          <p className="text-gray-600">Análisis estadístico avanzado de múltiples matrices</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Input Section */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow p-6 space-y-4">
            <h2 className="text-lg font-semibold">Agregue Matrices</h2>
            <MatrixInput 
              onSubmit={handleAddMatrix}
              loading={loading}
              placeholder='[[1, 2], [3, 4]]'
            />

            {/* Matrices List */}
            {matrices.length > 0 && (
              <div className="space-y-2 border-t pt-4">
                <h3 className="font-semibold text-sm text-gray-700">Matrices añadidas: {matrices.length}</h3>
                {matrices.map((_, index) => (
                  <div key={index} className="flex items-center justify-between bg-gray-100 p-3 rounded">
                    <span className="text-sm font-mono">Matriz {index + 1}</span>
                    <button
                      onClick={() => handleRemoveMatrix(index)}
                      className="p-1 hover:bg-red-100 rounded transition"
                    >
                      <X className="w-4 h-4 text-red-600" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {matrices.length > 0 && (
              <button
                onClick={handleCalculate}
                disabled={loading}
                className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-semibold py-2 px-4 rounded-lg transition"
              >
                {loading ? 'Procesando...' : 'Calcular Estadísticas'}
              </button>
            )}
          </div>

          {/* Info Section */}
          <div className="bg-green-50 border border-green-200 rounded-lg p-6 mt-6">
            <h3 className="font-semibold text-green-900 mb-3">Sobre este análisis</h3>
            <ul className="space-y-2 text-sm text-green-800">
              <li>• Puede procesar múltiples matrices</li>
              <li>• Estadísticas globales y por matriz</li>
              <li>• Detecta automáticamente matrices diagonales</li>
              <li>• Calcula desviación estándar</li>
              <li>• Tiempo de procesamiento optimizado</li>
            </ul>
          </div>
        </div>

        {/* Results Section */}
        <div className="lg:col-span-2">
          {loading && <LoadingSpinner message="Calculando estadísticas..." />}

          {error && (
            <ResultCard title="Error" success={false}>
              <p className="text-red-700">{error}</p>
              <button
                onClick={reset}
                className="mt-4 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition"
              >
                Intentar nuevamente
              </button>
            </ResultCard>
          )}

          {result && !loading && (
            <ResultCard 
              title="Análisis Estadístico Completo" 
              success={true}
            >
              {/* Global Statistics */}
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-gray-900 mb-3">Estadísticas Globales</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-blue-50 p-3 rounded">
                      <p className="text-xs text-gray-600">Máximo</p>
                      <p className="font-bold text-lg text-blue-600">
                        {formatNumber(result.global_statistics.max)}
                      </p>
                    </div>
                    <div className="bg-blue-50 p-3 rounded">
                      <p className="text-xs text-gray-600">Mínimo</p>
                      <p className="font-bold text-lg text-blue-600">
                        {formatNumber(result.global_statistics.min)}
                      </p>
                    </div>
                    <div className="bg-green-50 p-3 rounded">
                      <p className="text-xs text-gray-600">Media</p>
                      <p className="font-bold text-lg text-green-600">
                        {formatNumber(result.global_statistics.mean)}
                      </p>
                    </div>
                    <div className="bg-green-50 p-3 rounded">
                      <p className="text-xs text-gray-600">Desv. Estándar</p>
                      <p className="font-bold text-lg text-green-600">
                        {formatNumber(result.global_statistics.std_dev)}
                      </p>
                    </div>
                    <div className="bg-purple-50 p-3 rounded col-span-2">
                      <p className="text-xs text-gray-600">Suma Total</p>
                      <p className="font-bold text-lg text-purple-600">
                        {formatNumber(result.global_statistics.sum)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Diagonal Analysis */}
                <div className="border-t pt-4">
                  <h4 className="font-semibold text-gray-900 mb-3">Análisis de Matrices Diagonales</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-50 p-3 rounded">
                      <p className="text-xs text-gray-600">Total de matrices</p>
                      <p className="font-bold text-lg">{result.diagonal_analysis.total_matrices}</p>
                    </div>
                    <div className="bg-gray-50 p-3 rounded">
                      <p className="text-xs text-gray-600">Matrices diagonales</p>
                      <p className="font-bold text-lg text-orange-600">
                        {result.diagonal_analysis.diagonal_matrices}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 p-3 bg-orange-50 rounded">
                    <p className="text-xs text-gray-600">¿Alguna diagonal?</p>
                    <p className="font-bold text-lg">
                      {result.diagonal_analysis.any_diagonal ? '✓ Sí' : '✗ No'}
                    </p>
                  </div>
                </div>

                {/* Per Matrix Details */}
                {result.per_matrix_details.length > 0 && (
                  <div className="border-t pt-4">
                    <h4 className="font-semibold text-gray-900 mb-3">Detalles por Matriz</h4>
                    <div className="space-y-3">
                      {result.per_matrix_details.map((detail, idx) => (
                        <div key={idx} className="bg-gray-50 p-3 rounded text-sm">
                          <p className="font-semibold mb-2">Matriz {idx + 1}</p>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <p className="text-gray-600">Q diagonal: {detail.Q_is_diagonal ? '✓' : '✗'}</p>
                              <p className="text-gray-600">Q: {detail.Q_dimensions.rows}×{detail.Q_dimensions.cols}</p>
                            </div>
                            <div>
                              <p className="text-gray-600">R diagonal: {detail.R_is_diagonal ? '✓' : '✗'}</p>
                              <p className="text-gray-600">R: {detail.R_dimensions.rows}×{detail.R_dimensions.cols}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <button
                onClick={() => {
                  reset();
                  setMatrices([]);
                }}
                className="w-full mt-4 px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition"
              >
                Comenzar nuevo análisis
              </button>
            </ResultCard>
          )}
        </div>
      </div>
    </div>
  );
}
