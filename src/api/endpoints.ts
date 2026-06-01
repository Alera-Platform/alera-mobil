import { apiClient } from './client';
import type {
  AuthResult,
  User,
  Device,
  BufferedReading,
  ApiResponse,
  IngestResult,
} from '../types';

/**
 * Backend endpoint wrapper'ları.
 */

export const authApi = {
  async login(email: string, password: string): Promise<AuthResult> {
    const { data } = await apiClient.post<ApiResponse<AuthResult>>(
      '/auth/login',
      { email, password },
    );
    return data.data;
  },

  async register(
    username: string,
    email: string,
    password: string,
  ): Promise<AuthResult> {
    const { data } = await apiClient.post<ApiResponse<AuthResult>>(
      '/auth/register',
      { username, email, password },
    );
    return data.data;
  },

  async me(): Promise<User> {
    const { data } = await apiClient.get<ApiResponse<User>>('/auth/me');
    return data.data;
  },
};

export const deviceApi = {
  async list(): Promise<Device[]> {
    const { data } = await apiClient.get<ApiResponse<Device[]>>('/devices');
    return data.data;
  },

  async create(input: {
    name: string;
    platform: string;
    model?: string;
  }): Promise<Device> {
    const { data } = await apiClient.post<ApiResponse<Device>>(
      '/devices',
      input,
    );
    return data.data;
  },
};

export const sensorApi = {
  /**
   * Sensör okumalarını batch olarak gönder.
   *
   * Dönüş: backend'in GERÇEKTEN kaydettiği okuma sayısı (insertedCount).
   * Kısmi başarıda bu, gönderilen sayıdan az olabilir — çağıran taraf
   * (SensorCollector) yalnızca kaydedilen kadarını buffer'dan silmeli.
   */
  async sendBatch(
    deviceId: string,
    readings: BufferedReading[],
  ): Promise<IngestResult> {
    const { data } = await apiClient.post<ApiResponse<IngestResult>>(
      '/sensor-readings',
      { deviceId, readings },
    );
    return data.data;
  },
};
