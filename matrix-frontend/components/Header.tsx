'use client';

import React from 'react';
import { Activity, CheckCircle, AlertCircle, Loader } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export const Header: React.FC = () => {
  const { goApiReady, nodeApiReady, loading, error } = useAuth();

  return (
    <header className="bg-gradient-to-r from-blue-600 to-blue-800 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Activity className="w-8 h-8" />
            <h1 className="text-3xl font-bold">Análisis de Matrices</h1>
          </div>
        </div>

        <p className="text-blue-100 text-sm mb-4">
          Descomposición QR y Análisis Estadístico de Matrices
        </p>

        <div className="flex gap-6 text-sm">
          {loading ? (
            <div className="flex items-center gap-2">
              <Loader className="w-4 h-4 animate-spin" />
              <span>Verificando conexión...</span>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2">
                {goApiReady ? (
                  <>
                    <CheckCircle className="w-4 h-4 text-green-300" />
                    <span>Go API: Conectado</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-4 h-4 text-red-300" />
                    <span>Go API: Desconectado</span>
                  </>
                )}
              </div>
              <div className="flex items-center gap-2">
                {nodeApiReady ? (
                  <>
                    <CheckCircle className="w-4 h-4 text-green-300" />
                    <span>Node API: Conectado</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-4 h-4 text-red-300" />
                    <span>Node API: Desconectado</span>
                  </>
                )}
              </div>
            </>
          )}
        </div>

        {error && (
          <div className="mt-3 text-sm text-red-200 bg-red-900 bg-opacity-30 p-2 rounded">
            Error: {error}
          </div>
        )}
      </div>
    </header>
  );
};
