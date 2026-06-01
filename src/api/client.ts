import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { config } from '../config';

/**
 * SecureStore tabanlı token yönetimi.
 * SecureStore, AsyncStorage'dan farklı olarak veriyi şifreli saklar
 * (iOS Keychain / Android Keystore).
 */
const TOKEN_KEY = 'alera_token';

export async function getStoredToken(): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(TOKEN_KEY);
  } catch {
    return null;
  }
}

export async function setStoredToken(token: string): Promise<void> {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function clearStoredToken(): Promise<void> {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}

/**
 * Merkezi Axios instance.
 */
export const apiClient = axios.create({
  baseURL: `${config.API_BASE_URL}/api`,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// Request interceptor: token ekle
apiClient.interceptors.request.use(async (cfg) => {
  const token = await getStoredToken();
  if (token) {
    cfg.headers.Authorization = `Bearer ${token}`;
  }
  return cfg;
});

/**
 * API hatasından okunabilir mesaj çıkar.
 */
export function extractErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (error.code === 'ECONNABORTED') {
      return 'Sunucuya ulaşılamadı (zaman aşımı)';
    }
    if (!error.response) {
      return 'Sunucuya bağlanılamadı — ağ bağlantısını kontrol edin';
    }
    const data = error.response.data as
      | { error?: { message?: string } }
      | undefined;
    return data?.error?.message ?? error.message;
  }
  if (error instanceof Error) return error.message;
  return 'Bilinmeyen hata';
}
