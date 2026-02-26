'use client';

import React from 'react';
import { formatNumber } from '@/lib/formatters';

interface MatrixViewerProps {
  matrix: number[][];
  title?: string;
  decimals?: number;
}

export const MatrixViewer: React.FC<MatrixViewerProps> = ({ 
  matrix, 
  title, 
  decimals = 3 
}) => {
  if (!matrix || matrix.length === 0) {
    return null;
  }

  const maxRows = 5;
  const isLarge = matrix.length > maxRows;
  const displayMatrix = isLarge ? matrix.slice(0, maxRows) : matrix;

  return (
    <div className="space-y-2">
      {title && <p className="text-sm font-semibold text-gray-700">{title}</p>}
      
      <div className="overflow-x-auto bg-gray-50 rounded-lg p-4 border border-gray-200">
        <table className="text-sm font-mono text-gray-700">
          <tbody>
            {displayMatrix.map((row, i) => (
              <tr key={i}>
                {row.map((val, j) => (
                  <td key={j} className="px-3 py-2 text-right min-w-16">
                    {formatNumber(val, decimals)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        
        {isLarge && (
          <p className="text-xs text-gray-500 mt-2">
            ... ({matrix.length - maxRows} filas más)
          </p>
        )}
      </div>

      <div className="text-xs text-gray-600">
        Dimensiones: {matrix.length} × {matrix[0]?.length || 0}
      </div>
    </div>
  );
};
