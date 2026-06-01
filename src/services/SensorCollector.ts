import { Accelerometer, Gyroscope } from 'expo-sensors';
import * as Location from 'expo-location';
import type { EventSubscription } from 'expo-modules-core';
import { config } from '../config';
import { sensorApi } from '../api/endpoints';
import { magnitude3D, classifyMotion, type MotionLevel } from '../utils/sensorMath';
import type { BufferedReading } from '../types';

/**
 * SensorCollector
 *
 * Telefonun sensörlerini dinler, okumaları bir buffer'da biriktirir ve
 * periyodik olarak backend'e batch gönderir.
 *
 * GÜVENİLİRLİK GARANTİLERİ:
 *
 *  1. CONCURRENCY: Aynı anda yalnızca bir flush çalışır (isFlushing kilidi).
 *     Periyodik timer ve stop() çakışsa bile veri kaybı olmaz.
 *
 *  2. ID-BAZLI SİLME: Her okumanın benzersiz bir client-side ID'si vardır.
 *     Flush başarılı olunca okumalar İNDEKSE göre değil ID'ye göre silinir.
 *     Bu, flush sırasında buffer'a yeni veri eklenmesinden (veya FIFO
 *     taşmasından) etkilenmez — indeks kayması sorunu kökünden çözülür.
 *
 *  3. KISMİ BAŞARI: Backend kısmi başarıda gerçek insertedCount döner.
 *     Yalnızca KAYDEDİLEN okumalar buffer'dan silinir; kaydedilemeyenler
 *     buffer'da kalıp sonraki flush'ta tekrar denenir. Veri kaybı sıfır.
 *
 *  4. OFFLINE: Gönderim tümüyle başarısızsa buffer korunur, bağlantı
 *     gelince gönderilir. FIFO sınırı bellek taşmasını önler.
 *
 * Bu sınıf React'tan bağımsızdır; SensorContext onu sarmalar.
 */

/** Buffer'da tutulan, benzersiz ID'li okuma (iç tip — API'ye sızmaz). */
interface BufferedItem {
  id: number;
  reading: BufferedReading;
}

export interface CollectorStats {
  running: boolean;
  bufferSize: number;
  totalCollected: number;
  totalSent: number;
  lastFlushOk: boolean | null;
  lastError: string | null;
  /** Aktif sensörler — varlık kontrolü sonucu. */
  sensors: {
    accelerometer: boolean;
    gyroscope: boolean;
    gps: boolean;
  };
  /** GPS izni reddedildiyse true (kullanıcıya bildirim için). */
  locationDenied: boolean;
  /** Son ivme okumasının hareket seviyesi — canlı geri bildirim. */
  lastMotion: MotionLevel | null;
  /** Son ivme büyüklüğü (m/s²). */
  lastMagnitude: number | null;
}

type StatsListener = (stats: CollectorStats) => void;

export class SensorCollector {
  private deviceId: string | null = null;
  private buffer: BufferedItem[] = [];
  private nextId = 1;

  private accelSub: EventSubscription | null = null;
  private gyroSub: EventSubscription | null = null;
  private locationSub: Location.LocationSubscription | null = null;
  private flushTimer: ReturnType<typeof setInterval> | null = null;

  private running = false;
  private isFlushing = false; // M1: concurrency kilidi
  private totalCollected = 0;
  private totalSent = 0;
  private lastFlushOk: boolean | null = null;
  private lastError: string | null = null;

  private sensors = { accelerometer: false, gyroscope: false, gps: false };
  private locationDenied = false;
  private lastMotion: MotionLevel | null = null;
  private lastMagnitude: number | null = null;

  private statsListeners: StatsListener[] = [];

  onStats(listener: StatsListener): () => void {
    this.statsListeners.push(listener);
    return () => {
      this.statsListeners = this.statsListeners.filter((l) => l !== listener);
    };
  }

  private emitStats(): void {
    const stats = this.getStats();
    for (const l of this.statsListeners) l(stats);
  }

  getStats(): CollectorStats {
    return {
      running: this.running,
      bufferSize: this.buffer.length,
      totalCollected: this.totalCollected,
      totalSent: this.totalSent,
      lastFlushOk: this.lastFlushOk,
      lastError: this.lastError,
      sensors: { ...this.sensors },
      locationDenied: this.locationDenied,
      lastMotion: this.lastMotion,
      lastMagnitude: this.lastMagnitude,
    };
  }

  /**
   * Buffer'a okuma ekle. Benzersiz ID atar, FIFO sınırı uygular.
   */
  private push(reading: BufferedReading): void {
    this.buffer.push({ id: this.nextId++, reading });
    this.totalCollected++;

    // FIFO sınırı — en eski okumaları at (bellek koruması)
    if (this.buffer.length > config.MAX_BUFFER_SIZE) {
      this.buffer.splice(0, this.buffer.length - config.MAX_BUFFER_SIZE);
    }
    this.emitStats();
  }

  /**
   * Toplamayı başlat.
   *
   * Sensör varlığı kontrol edilir (M5): cihazda olmayan sensör için
   * dinleyici kurulmaz ve stats.sensors'ta false olarak işaretlenir.
   */
  async start(deviceId: string): Promise<void> {
    if (this.running) return;
    this.deviceId = deviceId;
    this.running = true;
    this.lastError = null;
    this.locationDenied = false;

    // --- Accelerometer (varlık kontrolü ile) ---
    if (await Accelerometer.isAvailableAsync()) {
      this.sensors.accelerometer = true;
      // Düşme tespiti için yüksek hız (serbest düşüş fazını yakalamak için).
      Accelerometer.setUpdateInterval(config.ACCEL_INTERVAL_MS);
      this.accelSub = Accelerometer.addListener((data) => {
        // expo-sensors ivmeyi g cinsinden verir; m/s²'ye çevir (×9.81)
        const ms2 = {
          x: data.x * 9.81,
          y: data.y * 9.81,
          z: data.z * 9.81,
        };
        // Canlı hareket geri bildirimi (M7)
        this.lastMagnitude = magnitude3D(ms2);
        this.lastMotion = classifyMotion(this.lastMagnitude);
        this.push({
          sensorType: 'accelerometer',
          timestamp: new Date().toISOString(),
          data: ms2,
        });
      });
    }

    // --- Gyroscope (varlık kontrolü ile) ---
    if (await Gyroscope.isAvailableAsync()) {
      this.sensors.gyroscope = true;
      Gyroscope.setUpdateInterval(config.SENSOR_INTERVAL_MS);
      this.gyroSub = Gyroscope.addListener((data) => {
        this.push({
          sensorType: 'gyroscope',
          timestamp: new Date().toISOString(),
          data: { x: data.x, y: data.y, z: data.z },
        });
      });
    }

    // --- GPS (izin kontrolü ile) ---
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        this.sensors.gps = true;

        // SORUN 2: Başlangıçta HEMEN bir konum al. watchPositionAsync ilk
        // fix'i üretene kadar (özellikle kapalı mekanda saniyeler sürebilir)
        // konum boş görünmesin. Hata olursa sessizce geç — watch devralır.
        try {
          const initial = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          });
          this.push({
            sensorType: 'gps',
            timestamp: new Date().toISOString(),
            data: {
              lat: initial.coords.latitude,
              lng: initial.coords.longitude,
              alt: initial.coords.altitude ?? 0,
              accuracy: initial.coords.accuracy ?? 0,
            },
          });
        } catch {
          // İlk konum alınamadı — watch yine de deneyecek
        }

        this.locationSub = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.Balanced,
            // SORUN 2: distanceInterval=5 idi → sabit cihaz HİÇ konum
            // göndermiyordu (5 metre hareket yok). Bu, hareketsizlik
            // senaryosunda (asıl kullanım!) konumun "kaybolmasına" yol
            // açıyordu. distanceInterval=0 + zaman aralığı: cihaz sabit
            // olsa bile periyodik konum güncellemesi gelir.
            timeInterval: config.SENSOR_INTERVAL_MS * 5,
            distanceInterval: 0,
          },
          (loc) => {
            this.push({
              sensorType: 'gps',
              timestamp: new Date().toISOString(),
              data: {
                lat: loc.coords.latitude,
                lng: loc.coords.longitude,
                alt: loc.coords.altitude ?? 0,
                accuracy: loc.coords.accuracy ?? 0,
              },
            });
          },
        );
      } else {
        // M4: izin reddedildi — sessizce yutma, kullanıcıya bildir
        this.locationDenied = true;
      }
    } catch {
      this.locationDenied = true;
    }

    // Periyodik flush
    this.flushTimer = setInterval(() => {
      void this.flush();
    }, config.FLUSH_INTERVAL_MS);

    this.emitStats();
  }

  /**
   * Toplamayı durdur. Buffer'da kalan veriyi son kez göndermeyi dener.
   */
  async stop(): Promise<void> {
    if (!this.running) return;
    this.running = false;

    this.accelSub?.remove();
    this.gyroSub?.remove();
    this.locationSub?.remove();
    this.accelSub = null;
    this.gyroSub = null;
    this.locationSub = null;
    this.sensors = { accelerometer: false, gyroscope: false, gps: false };
    this.lastMotion = null;
    this.lastMagnitude = null;

    if (this.flushTimer) {
      clearInterval(this.flushTimer);
      this.flushTimer = null;
    }

    // Son flush denemesi — kalan veriyi göndermeye çalış
    await this.flush();
    this.emitStats();
  }

  /**
   * Buffer'daki okumaları backend'e gönder.
   *
   * GÜVENLİK MEKANİZMALARI:
   *  - isFlushing kilidi: aynı anda iki flush çalışmaz (M1)
   *  - ID-bazlı silme: yalnızca gönderilip onaylanan okumalar silinir (M2)
   *  - Kısmi başarı: backend'in insertedCount'u kadar silinir (M3)
   */
  async flush(): Promise<void> {
    // M1: concurrency kilidi — bir flush zaten çalışıyorsa atla
    if (this.isFlushing) return;
    if (!this.deviceId || this.buffer.length === 0) return;

    this.isFlushing = true;
    try {
      // Gönderilecek partinin ANLIK GÖRÜNTÜSÜNÜ al (id + reading)
      const batch = this.buffer.slice(0, config.MAX_BUFFER_SIZE);
      const payload = batch.map((item) => item.reading);

      const result = await sensorApi.sendBatch(this.deviceId, payload);

      // M3: backend'in GERÇEKTEN kaydettiği kadarını sil.
      // Kısmi başarıda insertedCount < batch.length olabilir.
      const confirmedCount = Math.min(result.insertedCount, batch.length);
      const confirmedIds = new Set(
        batch.slice(0, confirmedCount).map((item) => item.id),
      );

      // M2: İNDEKSE göre değil ID'ye göre sil — kayma sorunu yok.
      // Flush sırasında push() veya FIFO buffer'ı değiştirmiş olsa bile
      // doğru okumalar silinir.
      this.buffer = this.buffer.filter((item) => !confirmedIds.has(item.id));

      this.totalSent += confirmedCount;
      this.lastFlushOk = true;
      this.lastError =
        confirmedCount < batch.length
          ? `${batch.length - confirmedCount} okuma kaydedilemedi, tekrar denenecek`
          : null;
    } catch (err) {
      // Tümüyle başarısız — buffer'a dokunma (offline senaryo)
      this.lastFlushOk = false;
      this.lastError =
        err instanceof Error ? err.message : 'Gönderim başarısız';
    } finally {
      this.isFlushing = false;
      this.emitStats();
    }
  }
}

/** Uygulama genelinde tek collector instance. */
export const sensorCollector = new SensorCollector();
