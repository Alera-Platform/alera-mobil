import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { radius, spacing, typography } from '../theme';
import type { ReactNode } from 'react';

/**
 * Button Primitive (web <Button> karşılığı)
 *
 * Varyantlar: primary | secondary | ghost | danger
 * Boyutlar:   sm | md | lg
 * Tema-aware — renkleri useTheme()'den runtime'da alır.
 */

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  iconLeft?: ReactNode;
  style?: ViewStyle;
}

const heights: Record<Size, number> = { sm: 36, md: 44, lg: 52 };
const fontSizes: Record<Size, number> = {
  sm: typography.sm,
  md: typography.base,
  lg: typography.md,
};

export function Button({
  label,
  onPress,
  variant = 'secondary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  iconLeft,
  style,
}: ButtonProps) {
  const { colors } = useTheme();
  const isDisabled = disabled || loading;

  const variantStyle: ViewStyle = (() => {
    switch (variant) {
      case 'primary':
        return { backgroundColor: colors.accent, borderColor: colors.accent };
      case 'danger':
        return { backgroundColor: colors.danger, borderColor: colors.danger };
      case 'ghost':
        return { backgroundColor: 'transparent', borderColor: 'transparent' };
      default:
        return {
          backgroundColor: colors.bgSurface,
          borderColor: colors.borderDefault,
        };
    }
  })();

  const textColor =
    variant === 'primary' || variant === 'danger'
      ? colors.accentFg
      : variant === 'ghost'
        ? colors.textSecondary
        : colors.textPrimary;

  const spinnerColor =
    variant === 'primary' || variant === 'danger'
      ? colors.accentFg
      : colors.accent;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      accessibilityLabel={label}
      style={[
        styles.btn,
        variantStyle,
        { height: heights[size] },
        fullWidth && styles.fullWidth,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={spinnerColor} size="small" />
      ) : (
        <View style={styles.content}>
          {iconLeft}
          <Text
            style={[
              styles.label,
              { color: textColor, fontSize: fontSizes[size] },
            ]}
          >
            {label}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  fullWidth: { width: '100%' },
  disabled: { opacity: 0.5 },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  label: {
    fontWeight: typography.semibold,
  },
});
