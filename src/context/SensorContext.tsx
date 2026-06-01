import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react';
import {
  sensorCollector,
  type CollectorStats,
} from '../services/SensorCollector';

interface SensorContextValue {
  stats: CollectorStats;
  startMonitoring: (deviceId: string) => Promise<void>;
  stopMonitoring: () => Promise<void>;
}

const SensorContext = createContext<SensorContextValue | null>(null);

/**
 * SensorProvider — SensorCollector'ın React köprüsü.
 *
 * Collector singleton'ının istatistiklerini React state'ine yansıtır.
 */
export function SensorProvider({ children }: { children: React.ReactNode }) {
  const [stats, setStats] = useState<CollectorStats>(
    sensorCollector.getStats(),
  );

  useEffect(() => {
    // Collector istatistik güncellemelerini dinle
    const unsubscribe = sensorCollector.onStats(setStats);
    return unsubscribe;
  }, []);

  const startMonitoring = useCallback(async (deviceId: string) => {
    await sensorCollector.start(deviceId);
  }, []);

  const stopMonitoring = useCallback(async () => {
    await sensorCollector.stop();
  }, []);

  return (
    <SensorContext.Provider
      value={{ stats, startMonitoring, stopMonitoring }}
    >
      {children}
    </SensorContext.Provider>
  );
}

export function useSensor(): SensorContextValue {
  const ctx = useContext(SensorContext);
  if (!ctx) {
    throw new Error('useSensor must be used within SensorProvider');
  }
  return ctx;
}
