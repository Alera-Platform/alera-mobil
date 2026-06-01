/**
 * Backend API ile uyumlu tip tanımları.
 */

export type Role = 'admin' | 'user';

export interface User {
  id: string;
  username: string;
  email: string;
  role: Role;
}

export interface AuthResult {
  user: User;
  token: string;
}

export type DevicePlatform = 'android' | 'ios' | 'other';

export interface Device {
  id: string;
  ownerId: string;
  name: string;
  platform: DevicePlatform;
  model?: string;
  lastSeenAt?: string;
  active: boolean;
  createdAt: string;
}

export type SensorType = 'accelerometer' | 'gyroscope' | 'gps';

/**
 * Buffer'da tutulan, gönderilmeyi bekleyen tek bir sensör okuması.
 *
 * NOT: Bu tip BACKEND'E GÖNDERİLEN payload'ı temsil eder — fazladan
 * alan içermez. Buffer'ın iç takip ID'si ayrı bir wrapper'da tutulur
 * (SensorCollector → BufferedItem), API'ye sızmaz.
 */
export interface BufferedReading {
  sensorType: SensorType;
  timestamp: string; // ISO 8601
  data: Record<string, number>;
}

/** API standart yanıt zarfı — backend apiResponse.ts ile uyumlu. */
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  meta?: {
    total?: number;
    count?: number;
    limit?: number;
    skip?: number;
    hasMore?: boolean;
  };
}

/**
 * Sensör verisi gönderim sonucu — backend ingestReadings yanıtı.
 *
 * insertedCount: backend'in GERÇEKTEN kaydettiği okuma sayısı.
 * Kısmi başarıda gönderilen sayıdan az olabilir (backend B1 düzeltmesi).
 */
export interface IngestResult {
  insertedCount: number;
  latestTimestamp?: string;
}
