import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { apiClient } from '@/lib/api-client';

interface AuthContextType {
  isAuthenticated: boolean;
  goApiReady: boolean;
  nodeApiReady: boolean;
  loading: boolean;
  error: string | null;
  checkApis: () => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [goApiReady, setGoApiReady] = useState(false);
  const [nodeApiReady, setNodeApiReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const checkApis = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const goHealth = await apiClient.checkGoHealth();
      const nodeHealth = await apiClient.checkNodeHealth();
      
      setGoApiReady(goHealth);
      setNodeApiReady(nodeHealth);
      setIsAuthenticated(goHealth && nodeHealth);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to check APIs');
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    apiClient.resetTokens();
    setIsAuthenticated(false);
  }, []);

  useEffect(() => {
    checkApis();
    // Verificar APIs cada 30 segundos
    const interval = setInterval(checkApis, 30000);
    return () => clearInterval(interval);
  }, [checkApis]);

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        goApiReady,
        nodeApiReady,
        loading,
        error,
        checkApis,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
