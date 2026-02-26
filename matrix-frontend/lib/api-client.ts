import axios from 'axios';
import { TokenResponse, ApiResponse, StatisticsResult, QRResult } from '@/types/api';

class ApiClient {
  private goToken: string | null = null;
  private nodeToken: string | null = null;

  /**
   * Obtener token JWT del API de Go (via proxy)
   */
  async getGoToken(): Promise<string> {
    if (this.goToken) return this.goToken;

    try {
      const response = await axios.get<any>('/api/auth/go');
      
      const token = response.data.token || response.data.data?.token;
      if (token) {
        this.goToken = token;
        return this.goToken;
      }
      throw new Error('No token received from Go API');
    } catch (error) {
      throw new Error(`Failed to get Go API token: ${error}`);
    }
  }

  /**
   * Obtener token JWT del API de Node.js (via proxy)
   */
  async getNodeToken(): Promise<string | null> {
    if (this.nodeToken) return this.nodeToken;

    try {
      const response = await axios.get<any>('/api/auth/node');
      
      const token = response.data.token || response.data.data?.token;
      if (token) {
        this.nodeToken = token;
        return this.nodeToken;
      }
      throw new Error('No token received from Node API');
    } catch (error) {
      throw new Error(`Failed to get Node API token: ${error}`);
    }
  }

  /**
   * Calcular descomposición QR (via proxy)
   */
  async calculateQR(matrix: number[][]): Promise<QRResult> {
    try {
      const response = await axios.post<any>(
        '/api/qr',
        { matrix },
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.data.data || response.data.qr_decomposition) {
        return response.data.data || response.data;
      }
      throw new Error(response.data.error || 'QR calculation failed');
    } catch (error) {
      throw new Error(`QR calculation error: ${error}`);
    }
  }

  /**
   * Calcular estadísticas de matrices
   */
  async calculateStatistics(matrices: Array<{ Q: number[][]; R: number[][] }>): Promise<StatisticsResult> {
    try {
      const response = await axios.post<any>(
        '/api/stats',
        { matrices },
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.data.data || response.data.global_statistics) {
        return response.data.data || response.data;
      }
      throw new Error(response.data.error || 'Statistics calculation failed');
    } catch (error) {
      throw new Error(`Statistics calculation error: ${error}`);
    }
  }

  /**
   * Health check para Go API
   */
  async checkGoHealth(): Promise<boolean> {
    try {
      const response = await axios.get('/api/auth/go');
      return response.status === 200;
    } catch {
      return false;
    }
  }

  /**
   * Health check para Node API
   */
  async checkNodeHealth(): Promise<boolean> {
    try {
      const response = await axios.get('/api/auth/node');
      return response.status === 200;
    } catch {
      return false;
    }
  }

  /**
   * Reset tokens
   */
  resetTokens(): void {
    this.goToken = null;
    this.nodeToken = null;
  }
}

export const apiClient = new ApiClient();
