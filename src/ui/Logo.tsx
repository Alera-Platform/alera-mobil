import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { typography } from '../theme';

/**
 * Alera Logo — Mobil (tema-duyarlı).
 *
 * Web logosuyla görsel tutarlılık için aynı tasarım dilini kullanır:
 * yuvarlak çerçeve içinde "+" sembolü (sağlık/güvenlik işareti) + "Alera"
 * wordmark. react-native-svg bağımlılığı gerektirmez — saf View/Text ile
 * çizilir, böylece yeni native modül / prebuild ihtiyacı doğmaz.
 *
 * variant="mark" yalnızca sembolü gösterir (wordmark'sız).
 */
interface LogoProps {
  size?: number;
  variant?: 'full' | 'mark';
}

export function Logo({ size = 40, variant = 'full' }: LogoProps) {
  const { colors } = useTheme();

  const mark = (
    <View
      style={[
        styles.markRing,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderColor: colors.accent,
        },
      ]}
    >
      {/* Yatay çubuk */}
      <View
        style={[
          styles.barH,
          {
            width: size * 0.5,
            height: size * 0.16,
            borderRadius: size * 0.08,
            backgroundColor: colors.accent,
          },
        ]}
      />
      {/* Dikey çubuk */}
      <View
        style={[
          styles.barV,
          {
            width: size * 0.16,
            height: size * 0.5,
            borderRadius: size * 0.08,
            backgroundColor: colors.accent,
          },
        ]}
      />
    </View>
  );

  if (variant === 'mark') return mark;

  return (
    <View style={styles.row}>
      {mark}
      <Text
        style={[
          styles.wordmark,
          { color: colors.textPrimary, fontSize: size * 0.6 },
        ]}
      >
        Alera
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  markRing: {
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  barH: {
    position: 'absolute',
  },
  barV: {
    position: 'absolute',
  },
  wordmark: {
    fontWeight: typography.bold,
    letterSpacing: -0.5,
  },
});
