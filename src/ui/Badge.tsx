import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { radius, spacing, typography } from '../theme';

/**
 * Badge Primitive (web <Badge> karşılığı)
 *
 * Status/severity göstergeleri. Subtle arka plan + doygun metin.
 */

type Variant =
  | 'neutral'
  | 'info'
  | 'success'
  | 'warning'
  | 'danger'
  | 'accent';

interface BadgeProps {
  label: string;
  variant?: Variant;
}

export function Badge({ label, variant = 'neutral' }: BadgeProps) {
  const { colors } = useTheme();

  const { bg, fg } = (() => {
    switch (variant) {
      case 'info':
        return { bg: colors.infoSubtle, fg: colors.info };
      case 'success':
        return { bg: colors.successSubtle, fg: colors.success };
      case 'warning':
        return { bg: colors.warningSubtle, fg: colors.warning };
      case 'danger':
        return { bg: colors.dangerSubtle, fg: colors.danger };
      case 'accent':
        return { bg: colors.accentSubtle, fg: colors.accent };
      default:
        return { bg: colors.bgSubtle, fg: colors.textSecondary };
    }
  })();

  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.label, { color: fg }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  label: {
    fontSize: 11,
    fontWeight: typography.semibold,
  },
});
