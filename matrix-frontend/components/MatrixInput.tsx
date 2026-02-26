'use client';

import React, { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { parseMatrixFromString } from '@/lib/formatters';

interface MatrixInputProps {
  onSubmit: (matrix: number[][]) => void;
  loading?: boolean;
  placeholder?: string;
}

export const MatrixInput: React.FC<MatrixInputProps> = ({ 
  onSubmit, 
  loading = false,
  placeholder = '[[1, 2], [3, 4]]'
}) => {
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const matrix = parseMatrixFromString(input);

    if (!matrix) {
      setError('Formato de matriz inválido. Use formato JSON: [[1, 2], [3, 4]]');
      return;
    }

    if (matrix.length === 0 || matrix[0].length === 0) {
      setError('La matriz debe tener al menos 1×1');
      return;
    }

    onSubmit(matrix);
    setInput('');
  };

  const handleExample = () => {
    const example = [[1, 2, 3], [4, 5, 6], [7, 8, 9], [10, 11, 12]];
    setInput(JSON.stringify(example));
    setError(null);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <label htmlFor="matrix-input" className="block text-sm font-medium text-gray-700">
          Ingrese una matriz en formato JSON
        </label>
        
        <textarea
          id="matrix-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={placeholder}
          className="w-full h-32 p-3 border border-gray-300 rounded-lg font-mono text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          disabled={loading}
        />

        {error && (
          <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
            <AlertCircle className="w-4 h-4 text-red-600" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}
      </div>

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-2 px-4 rounded-lg transition"
        >
          {loading ? 'Procesando...' : 'Calcular'}
        </button>

        <button
          type="button"
          onClick={handleExample}
          disabled={loading}
          className="bg-gray-200 hover:bg-gray-300 disabled:bg-gray-400 text-gray-800 font-semibold py-2 px-4 rounded-lg transition"
        >
          Ejemplo
        </button>
      </div>

      <div className="text-xs text-gray-600 p-3 bg-gray-50 rounded-lg">
        <p className="font-semibold mb-2">Formato esperado:</p>
        <p className="font-mono">[[1, 2, 3], [4, 5, 6]]</p>
      </div>
    </form>
  );
};
