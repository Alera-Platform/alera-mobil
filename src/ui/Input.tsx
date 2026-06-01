import {
  View,
  Text,
  TextInput,
  StyleSheet,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { useState, type ReactNode } from 'react';
import { useTheme } from '../theme/ThemeContext';
import { radius, spacing, typography } from '../theme';

/**
 * Input + FormField Primitives (web karşılığı)
 *
 * FormField: label + input + hint/error sarmalayıcı, erişilebilir.
 * Input: focus state'inde kenarlık vurgusu (tema-aware).
 */

interface InputProps extends TextInputProps {
  invalid?: boolean;
  iconRight?: ReactNode;
  /** Dış sarmalayıcı View'a uygulanır (flex, genişlik vb.). */
  containerStyle?: ViewStyle;
}

export function Input({
  invalid,
  iconRight,
  style,
  containerStyle,
  ...rest
}: InputProps) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);

  const borderColor = invalid
    ? colors.danger
    : focused
      ? colors.borderFocus
      : colors.borderDefault;

  return (
    <View
      style={[
        styles.inputWrap,
        {
          backgroundColor: colors.bgSurface,
          borderColor,
        },
        focused && !invalid && styles.focusedShadow,
        containerStyle,
      ]}
    >
      <TextInput
        style={[styles.input, { color: colors.textPrimary }, style]}
        placeholderTextColor={colors.textTertiary}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        {...rest}
      />
      {iconRight}
    </View>
  );
}

interface FormFieldProps {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
  style?: ViewStyle;
}

export function FormField({
  label,
  hint,
  error,
  required,
  children,
  style,
}: FormFieldProps) {
  const { colors } = useTheme();
  return (
    <View style={[styles.field, style]}>
      <Text style={[styles.label, { color: colors.textPrimary }]}>
        {label}
        {required && <Text style={{ color: colors.danger }}> *</Text>}
      </Text>
      {children}
      {hint && !error && (
        <Text style={[styles.hint, { color: colors.textTertiary }]}>
          {hint}
        </Text>
      )}
      {error && (
        <Text
          style={[styles.error, { color: colors.danger }]}
          accessibilityRole="alert"
        >
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: spacing.sm,
  },
  label: {
    fontSize: typography.sm,
    fontWeight: typography.medium,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
  },
  focusedShadow: {
    // Hafif focus ring etkisi
    shadowColor: '#3b6fe0',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
    elevation: 1,
  },
  input: {
    flex: 1,
    height: 44,
    fontSize: typography.md,
  },
  hint: {
    fontSize: typography.xs,
  },
  error: {
    fontSize: typography.xs,
    fontWeight: typography.medium,
  },
});
