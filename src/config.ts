import Constants from 'expo-constants';

/**
 * Uygulama Yapılandırması
 *
 * API_BASE_URL artık app.json'daki `expo.extra.apiBaseUrl` alanından
 * okunur. Bu sayede:
 *  - Backend adresi tek bir yerde (app.json) yönetilir
 *  - Kaynak kodda gömülü URL kalmaz
 *  - Farklı ortamlar (dev/prod) için app.json varyantı kullanılabilir
 *
 * ÖNEMLI — Backend adresini app.json > expo.extra.apiBaseUrl içinde ayarla:
 *  - Android emülatör:  http://10.0.2.2:3000
 *  - iOS simülatör:     http://localhost:3000
 *  - Fiziksel cihaz:    http://<bilgisayar-yerel-IP>:3000
 *    (telefon ve bilgisayar aynı Wi-Fi ağında olmalı)
 */

interface ExtraConfig {
  apiBaseUrl?: string;
}

/** app.json > expo.extra alanını güvenli şekilde oku. */
function readExtra(): ExtraConfig {
  const extra = Constants.expoConfig?.extra ?? {};
  return extra as ExtraConfig;
}

const extra = readExtra();

/** app.json'da apiBaseUrl tanımlı değilse kullanılacak güvenli varsayılan. */
const FALLBACK_API_URL = 'http://192.168.1.100:3000';

export const config = {
  /** Backend sunucu adresi — app.json > expo.extra.apiBaseUrl. */
  API_BASE_URL: extra.apiBaseUrl ?? FALLBACK_API_URL,

  /** Genel sensör okuma sıklığı (ms) — jiroskop, GPS için. */
  SENSOR_INTERVAL_MS: 1000,

  /**
   * İvmeölçer okuma sıklığı (ms) — düşme tespiti için DAHA YÜKSEK.
   *
   * GEREKÇE: Gerçek düşme ~0.4-0.8 sn sürer ve "serbest düşüş" fazı
   * çok kısadır. 1Hz (1000ms) örneklemede bu faz tamamen kaçırılır;
   * backend'in serbest-düşüş + darbe imzası çalışamaz. 100ms (10Hz)
   * örnekleme serbest düşüş fazını güvenilir şekilde yakalar.
   *
   * Bu yalnızca ivmeölçere uygulanır — jiroskop/GPS düşük hızda kalır,
   * böylece veri hacmi ve pil etkisi sınırlı tutulur.
   */
  ACCEL_INTERVAL_MS: 100,

  /** Buffer flush sıklığı (ms) — kaç ms'de bir backend'e gönderilir. */
  FLUSH_INTERVAL_MS: 5000,

  /** Buffer maksimum boyutu (okuma sayısı) — backend batch limitiyle uyumlu. */
  MAX_BUFFER_SIZE: 500,
};
