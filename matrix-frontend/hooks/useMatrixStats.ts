'use client';

import { useState, useCallback } from 'react';
import { apiClient } from '@/lib/api-client';
import { StatisticsResult } from '@/types/api';

interface UseMatrixStatsState {
  result: StatisticsResult | null;
  loading: boolean;
  error: string | null;
}

export const useMatrixStats = () => {
  const [state, setState] = useState<UseMatrixStatsState>({
    result: null,
    loading: false,
    error: null,
  });

  const calculate = useCallback(async (matrices: Array<{ Q: number[][]; R: number[][] }>) => {
    setState({ result: null, loading: true, error: null });
    
    try {
      const result = await apiClient.calculateStatistics(matrices);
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
