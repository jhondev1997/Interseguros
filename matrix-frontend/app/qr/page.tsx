'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { MatrixInput } from '@/components/MatrixInput';
import { MatrixViewer } from '@/components/MatrixViewer';
import { ResultCard } from '@/components/ResultCard';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { useQRDecomposition } from '@/hooks/useQRDecomposition';
import { formatNumber } from '@/lib/formatters';

export default function QRPage() {
  const { result, loading, error, calculate, reset } = useQRDecomposition();

  const handleMatrixSubmit = async (matrix: number[][]) => {
    try {
      await calculate(matrix);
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
          <h1 className="text-3xl font-bold text-gray-900">Descomposición QR</h1>
          <p className="text-gray-600">Factorización QR usando el método de Gram-Schmidt</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Input Section */}
        <div>
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold mb-4">Ingrese una Matriz</h2>
            <MatrixInput 
              onSubmit={handleMatrixSubmit}
              loading={loading}
              placeholder='[[1, 2, 3], [4, 5, 6], [7, 8, 9], [10, 11, 12]]'
            />
          </div>

          {/* Info Section */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mt-6">
            <h3 className="font-semibold text-blue-900 mb-3">Nota Técnica</h3>
            <ul className="space-y-2 text-sm text-blue-800">
              <li>• La matriz puede ser rectangular (m × n)</li>
              <li>• Q será una matriz ortogonal (m × n)</li>
              <li>• R será una matriz triangular superior (n × n)</li>
              <li>• Se utiliza el algoritmo de Gram-Schmidt</li>
              <li>• El tiempo de procesamiento se muestra en ms</li>
            </ul>
          </div>
        </div>

        {/* Results Section */}
        <div>
          {loading && <LoadingSpinner message="Calculando descomposición QR..." />}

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
              title="Descomposición QR Exitosa" 
              success={true}
              processingTime={result.processing_time_ms}
            >
              {/* Q Matrix */}
              <MatrixViewer 
                matrix={result.qr_decomposition.Q}
                title="Matriz Q (Ortogonal)"
                decimals={4}
              />

              {/* R Matrix */}
              <MatrixViewer 
                matrix={result.qr_decomposition.R}
                title="Matriz R (Triangular Superior)"
                decimals={4}
              />

              {/* Statistics */}
              <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                <h4 className="font-semibold text-gray-900">Estadísticas</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Máximo</p>
                    <p className="font-semibold">{formatNumber(result.statistics.max, 4)}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Mínimo</p>
                    <p className="font-semibold">{formatNumber(result.statistics.min, 4)}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Media</p>
                    <p className="font-semibold">{formatNumber(result.statistics.mean, 4)}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Suma</p>
                    <p className="font-semibold">{formatNumber(result.statistics.sum, 2)}</p>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t">
                  <p className="text-gray-600">¿Es diagonal?</p>
                  <p className="font-semibold">
                    {result.statistics.is_diagonal ? '✓ Sí' : '✗ No'}
                  </p>
                </div>
              </div>

              <button
                onClick={reset}
                className="w-full mt-4 px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition"
              >
                Calcular otra matriz
              </button>
            </ResultCard>
          )}
        </div>
      </div>
    </div>
  );
}
