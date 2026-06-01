import { View, StyleSheet, type ViewStyle } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { radius, spacing } from '../theme';
import type { ReactNode } from 'react';

/**
 * Card Primitive (web <Card> karşılığı)
 *
 * Yüzey kartı — surface arka plan + ince kenarlık + gölge.
 * Light temada beyaz kart off-white zemin üzerinde "yükselir".
 */

interface CardProps {
  children: ReactNode;
  variant?: 'default' | 'subtle' | 'outlined';
  padded?: boolean;
  style?: ViewStyle;
}

export function Card({
  children,
  variant = 'default',
  padded = false,
  style,
}: CardProps) {
  const { colors } = useTheme();

  const variantStyle: ViewStyle = (() => {
    switch (variant) {
      case 'subtle':
        return {
          backgroundColor: colors.bgSubtle,
          borderColor: 'transparent',
        };
      case 'outlined':
        return {
          backgroundColor: 'transparent',
          borderColor: colors.borderDefault,
        };
      default:
        return {
          backgroundColor: colors.bgSurface,
          borderColor: colors.borderSubtle,
        };
    }
  })();

  return (
    <View
      style={[
        styles.card,
        variantStyle,
        variant === 'default' && styles.shadow,
        padded && styles.padded,
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  padded: {
    padding: spacing.lg,
  },
  shadow: {
    // iOS gölge
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    // Android gölge
    elevation: 2,
  },
});
