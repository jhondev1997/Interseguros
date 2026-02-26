'use client';

import { useState, useCallback } from 'react';
import { apiClient } from '@/lib/api-client';
import { QRResult } from '@/types/api';

interface UseQRDecompositionState {
  result: QRResult | null;
  loading: boolean;
  error: string | null;
}

export const useQRDecomposition = () => {
  const [state, setState] = useState<UseQRDecompositionState>({
    result: null,
    loading: false,
    error: null,
  });

  const calculate = useCallback(async (matrix: number[][]) => {
    setState({ result: null, loading: true, error: null });
    
    try {
      const result = await apiClient.calculateQR(matrix);
      setState({ result, loading: false, error: null });
      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      setState({ result: null, loading: false, error: errorMessage });
      throw error;
    }
  }, []);

  const reset = useCallback(() => {
    setState({ result: null, loading: false, error: null });
  }, []);

  return { ...state, calculate, reset };
};
