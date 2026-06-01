import { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { useSensor } from '../context/SensorContext';
import { useTheme } from '../theme/ThemeContext';
import type { ThemeColors } from '../theme';
import { spacing, radius, typography } from '../theme';
import { motionLabel, type MotionLevel } from '../utils/sensorMath';
import { Card, Button, Badge } from '../ui';
import type { Device } from '../types';

interface Props {
  device: Device;
  onBack: () => void;
}

/**
 * İzleme ekranı — modern, tema-aware.
 * Sensör toplamayı başlatır/durdurur ve canlı istatistik gösterir.
 */
export function MonitoringScreen({ device, onBack }: Props) {
  const { colors } = useTheme();
  const { stats, startMonitoring, stopMonitoring } = useSensor();
  const [busy, setBusy] = useState(false);

  const handleToggle = async () => {
    setBusy(true);
    try {
      if (stats.running) {
        await stopMonitoring();
      } else {
        await startMonitoring(device.id);
      }
    } finally {
      setBusy(false);
    }
  };

  const connectionLabel =
    stats.lastFlushOk === null
      ? 'Henüz veri gönderilmedi'
      : stats.lastFlushOk
        ? 'Sunucu bağlantısı aktif'
        : 'Çevrimdışı — veri tamponlanıyor';

  const connectionColor =
    stats.lastFlushOk === null
      ? colors.textTertiary
      : stats.lastFlushOk
        ? colors.success
        : colors.warning;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bgCanvas }}
      contentContainerStyle={styles.content}
    >
      {/* Geri */}
      <TouchableOpacity
        onPress={onBack}
        disabled={stats.running}
        accessibilityRole="button"
        accessibilityLabel="Cihazlara dön"
      >
        <Text
          style={[
            styles.back,
            { color: colors.textSecondary },
            stats.running && { opacity: 0.3 },
          ]}
        >
          ‹ Cihazlar
        </Text>
      </TouchableOpacity>

      <Text style={[styles.deviceName, { color: colors.textPrimary }]}>
        {device.name}
      </Text>

      {/* Ana durum göstergesi */}
      <Card
        padded
        style={StyleSheet.flatten([
          styles.statusCard,
          {
            borderColor: stats.running ? colors.accent : colors.borderSubtle,
          },
        ])}
      >
        <View
          style={[
            styles.statusRing,
            { borderColor: stats.running ? colors.accent : colors.textDisabled },
          ]}
        >
          <View
            style={[
              styles.statusCore,
              {
                backgroundColor: stats.running
                  ? colors.accent
                  : colors.textDisabled,
              },
            ]}
          />
        </View>
        <Text style={[styles.statusText, { color: colors.textPrimary }]}>
          {stats.running ? 'Toplanıyor' : 'Durduruldu'}
        </Text>
        <Text style={[styles.statusSub, { color: colors.textSecondary }]}>
          {stats.running
            ? 'Sensör verileri toplanıyor ve gönderiliyor'
            : 'İzlemeyi başlatmak için butona dokunun'}
        </Text>

        {/* Canlı hareket geri bildirimi */}
        {stats.running && stats.lastMotion && (
          <View
            style={[
              styles.motionRow,
              { borderTopColor: colors.borderSubtle },
            ]}
          >
            <View
              style={[
                styles.motionDot,
                { backgroundColor: motionColor(stats.lastMotion, colors) },
              ]}
            />
            <Text
              style={[
                styles.motionText,
                { color: motionColor(stats.lastMotion, colors) },
              ]}
            >
              {motionLabel(stats.lastMotion)}
              {stats.lastMagnitude !== null &&
                ` · ${stats.lastMagnitude.toFixed(1)} m/s²`}
            </Text>
          </View>
        )}
      </Card>

      {/* İstatistikler */}
      <View style={styles.statGrid}>
        <StatBox
          label="Tampondaki Veri"
          value={String(stats.bufferSize)}
          color={stats.bufferSize > 100 ? colors.warning : colors.accent}
          colors={colors}
        />
        <StatBox
          label="Toplam Toplanan"
          value={String(stats.totalCollected)}
          color={colors.info}
          colors={colors}
        />
        <StatBox
          label="Gönderilen"
          value={String(stats.totalSent)}
          color={colors.success}
          colors={colors}
        />
      </View>

      {/* Bağlantı durumu */}
      <Card style={styles.connBox}>
        <View style={[styles.connDot, { backgroundColor: connectionColor }]} />
        <Text style={[styles.connText, { color: connectionColor }]}>
          {connectionLabel}
        </Text>
      </Card>

      {stats.lastError && !stats.lastFlushOk && (
        <View
          style={[
            styles.noticeBox,
            {
              backgroundColor: colors.warningSubtle,
              borderLeftColor: colors.warning,
            },
          ]}
        >
          <Text style={[styles.noticeText, { color: colors.warning }]}>
            Son hata: {stats.lastError}
          </Text>
          <Text style={[styles.noticeHint, { color: colors.textSecondary }]}>
            Veriler tamponda saklanıyor; bağlantı gelince gönderilecek.
          </Text>
        </View>
      )}

      {/* GPS izin reddi uyarısı */}
      {stats.running && stats.locationDenied && (
        <View
          style={[
            styles.noticeBox,
            {
              backgroundColor: colors.warningSubtle,
              borderLeftColor: colors.warning,
            },
          ]}
        >
          <Text style={[styles.noticeText, { color: colors.warning }]}>
            Konum izni verilmedi
          </Text>
          <Text style={[styles.noticeHint, { color: colors.textSecondary }]}>
            GPS verisi toplanmıyor. İvmeölçer ve jiroskop ile izleme devam
            ediyor. Konum takibi için cihaz ayarlarından izin verin.
          </Text>
        </View>
      )}

      {/* Sensör durumu */}
      <Card padded style={styles.sensorList}>
        <Text style={[styles.sensorListTitle, { color: colors.textSecondary }]}>
          Sensör Durumu
        </Text>
        <SensorRow
          name="İvmeölçer"
          desc="Düşme tespiti"
          active={stats.running ? stats.sensors.accelerometer : null}
          colors={colors}
        />
        <SensorRow
          name="Jiroskop"
          desc="Yön değişimi"
          active={stats.running ? stats.sensors.gyroscope : null}
          colors={colors}
        />
        <SensorRow
          name="GPS"
          desc="Konum takibi"
          active={stats.running ? stats.sensors.gps : null}
          colors={colors}
        />
      </Card>

      {/* Başlat/Durdur */}
      <Button
        label={stats.running ? 'İzlemeyi Durdur' : 'İzlemeyi Başlat'}
        onPress={handleToggle}
        variant={stats.running ? 'danger' : 'primary'}
        size="lg"
        fullWidth
        loading={busy}
      />
    </ScrollView>
  );
}

function StatBox({
  label,
  value,
  color,
  colors,
}: {
  label: string;
  value: string;
  color: string;
  colors: ThemeColors;
}) {
  return (
    <Card padded style={styles.statBox}>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.textTertiary }]}>
        {label}
      </Text>
    </Card>
  );
}

/**
 * Sensör satırı.
 * active: true = aktif, false = yok/izin yok, null = izleme kapalı
 */
function SensorRow({
  name,
  desc,
  active,
  colors,
}: {
  name: string;
  desc: string;
  active: boolean | null;
  colors: ThemeColors;
}) {
  const statusVariant =
    active === null ? 'neutral' : active ? 'success' : 'danger';
  const statusText =
    active === null ? 'Kapalı' : active ? 'Aktif' : 'Yok';

  return (
    <View style={styles.sensorRow}>
      <View style={styles.sensorInfo}>
        <Text style={[styles.sensorName, { color: colors.textPrimary }]}>
          {name}
        </Text>
        <Text style={[styles.sensorDesc, { color: colors.textTertiary }]}>
          {desc}
        </Text>
      </View>
      <Badge label={statusText} variant={statusVariant} />
    </View>
  );
}

/** Hareket seviyesinin tema rengi. */
function motionColor(level: MotionLevel, colors: ThemeColors): string {
  switch (level) {
    case 'impact':
      return colors.danger;
    case 'intense':
      return colors.warning;
    case 'normal':
      return colors.accent;
    case 'still':
      return colors.textTertiary;
  }
}

const styles = StyleSheet.create({
  content: { padding: spacing.xl },
  back: { fontSize: typography.md, marginBottom: spacing.md },
  deviceName: {
    fontSize: typography.xxl,
    fontWeight: typography.bold,
    marginBottom: spacing.xl,
    letterSpacing: -0.5,
  },
  statusCard: {
    alignItems: 'center',
    marginBottom: spacing.lg,
    borderWidth: 1,
  },
  statusRing: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  statusCore: { width: 28, height: 28, borderRadius: 14 },
  statusText: {
    fontSize: typography.lg,
    fontWeight: typography.bold,
  },
  statusSub: {
    fontSize: typography.sm,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  motionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    alignSelf: 'stretch',
    justifyContent: 'center',
  },
  motionDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: spacing.sm,
  },
  motionText: { fontSize: typography.base, fontWeight: typography.semibold },
  statGrid: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg },
  statBox: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: typography.xxl, fontWeight: typography.bold },
  statLabel: {
    fontSize: 10,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  connBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  connDot: { width: 8, height: 8, borderRadius: 4, marginRight: spacing.sm },
  connText: { fontSize: typography.sm, fontWeight: typography.semibold },
  noticeBox: {
    padding: spacing.md,
    borderRadius: radius.md,
    borderLeftWidth: 3,
    marginBottom: spacing.lg,
  },
  noticeText: { fontSize: typography.sm, fontWeight: typography.semibold },
  noticeHint: { fontSize: typography.xs, marginTop: spacing.xs, lineHeight: 17 },
  sensorList: { marginBottom: spacing.xl },
  sensorListTitle: {
    fontSize: typography.sm,
    fontWeight: typography.semibold,
    marginBottom: spacing.md,
  },
  sensorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
  },
  sensorInfo: { flex: 1 },
  sensorName: { fontSize: typography.base, fontWeight: typography.medium },
  sensorDesc: { fontSize: typography.xs, marginTop: 1 },
});
