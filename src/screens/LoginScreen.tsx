import { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useAuth } from '../auth/AuthContext';
import { useTheme } from '../theme/ThemeContext';
import { extractErrorMessage } from '../api/client';
import { Button, Card, Input, FormField } from '../ui';
import { Logo } from '../ui/Logo';
import { spacing, radius, typography } from '../theme';

/**
 * Giriş / kayıt ekranı — modern, primitive-tabanlı, tema-aware.
 */
export function LoginScreen() {
  const { colors } = useTheme();
  const { login, register } = useAuth();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async () => {
    setError(null);
    setBusy(true);
    try {
      if (mode === 'login') {
        await login(email.trim(), password);
      } else {
        await register(username.trim(), email.trim(), password);
      }
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: colors.bgCanvas }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="always"
        showsVerticalScrollIndicator={false}
      >
        {/* Logo + marka */}
        <View style={styles.logoWrap}>
          <Logo size={52} variant="mark" />
        </View>
        <Text style={[styles.brand, { color: colors.textPrimary }]}>
          Alera
        </Text>
        <Text style={[styles.tagline, { color: colors.textSecondary }]}>
          Mobil güvenlik ve davranış analiz platformu
        </Text>

        {/* Form kartı */}
        <Card padded style={styles.card}>
          {/* Tab switcher */}
          <View
            style={[styles.tabs, { backgroundColor: colors.bgSubtle }]}
          >
            <TouchableOpacity
              style={[
                styles.tab,
                mode === 'login' && {
                  backgroundColor: colors.bgSurface,
                },
              ]}
              onPress={() => setMode('login')}
              accessibilityRole="tab"
              accessibilityState={{ selected: mode === 'login' }}
            >
              <Text
                style={[
                  styles.tabText,
                  {
                    color:
                      mode === 'login'
                        ? colors.textPrimary
                        : colors.textSecondary,
                  },
                ]}
              >
                Giriş Yap
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.tab,
                mode === 'register' && {
                  backgroundColor: colors.bgSurface,
                },
              ]}
              onPress={() => setMode('register')}
              accessibilityRole="tab"
              accessibilityState={{ selected: mode === 'register' }}
            >
              <Text
                style={[
                  styles.tabText,
                  {
                    color:
                      mode === 'register'
                        ? colors.textPrimary
                        : colors.textSecondary,
                  },
                ]}
              >
                Hesap Oluştur
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.form}>
            {mode === 'register' && (
              <FormField label="Kullanıcı adı" required>
                <Input
                  value={username}
                  onChangeText={setUsername}
                  placeholder="kullanici_adi"
                  autoCapitalize="none"
                  autoComplete="username"
                  textContentType="username"
                  autoCorrect={false}
                />
              </FormField>
            )}

            <FormField label="E-posta" required>
              <Input
                value={email}
                onChangeText={setEmail}
                placeholder="ornek@btu.edu.tr"
                autoCapitalize="none"
                keyboardType="email-address"
                autoComplete="email"
                textContentType="emailAddress"
                autoCorrect={false}
                returnKeyType="next"
              />
            </FormField>

            <FormField
              label="Parola"
              required
              hint={
                mode === 'register'
                  ? 'En az 8 karakter, 1 büyük harf, 1 sayı'
                  : undefined
              }
            >
              <Input
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                secureTextEntry={!showPassword}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                textContentType={mode === 'login' ? 'password' : 'newPassword'}
                autoCapitalize="none"
                returnKeyType="done"
                onSubmitEditing={handleSubmit}
                iconRight={
                  <TouchableOpacity
                    onPress={() => setShowPassword((v) => !v)}
                    accessibilityLabel={
                      showPassword ? 'Parolayı gizle' : 'Parolayı göster'
                    }
                  >
                    <Text style={{ color: colors.textTertiary, fontSize: 13 }}>
                      {showPassword ? 'Gizle' : 'Göster'}
                    </Text>
                  </TouchableOpacity>
                }
              />
            </FormField>

            {error && (
              <View
                style={[
                  styles.errorBox,
                  {
                    backgroundColor: colors.dangerSubtle,
                    borderLeftColor: colors.danger,
                  },
                ]}
              >
                <Text style={[styles.errorText, { color: colors.danger }]}>
                  {error}
                </Text>
              </View>
            )}

            <Button
              label={mode === 'login' ? 'Giriş Yap' : 'Hesap Oluştur'}
              onPress={handleSubmit}
              variant="primary"
              size="lg"
              fullWidth
              loading={busy}
            />
          </View>
        </Card>

        {/* Footer link */}
        <TouchableOpacity
          style={styles.switch}
          onPress={() => {
            setMode(mode === 'login' ? 'register' : 'login');
            setError(null);
          }}
        >
          <Text style={[styles.switchText, { color: colors.textSecondary }]}>
            {mode === 'login' ? 'Hesabın yok mu? ' : 'Zaten hesabın var mı? '}
            <Text style={{ color: colors.accent, fontWeight: typography.semibold }}>
              {mode === 'login' ? 'Kayıt ol' : 'Giriş yap'}
            </Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.xl,
  },
  logoWrap: {
    alignSelf: 'center',
    marginBottom: spacing.lg,
  },
  brand: {
    fontSize: typography.xxl,
    fontWeight: typography.bold,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: typography.sm,
    textAlign: 'center',
    marginTop: spacing.xs,
    marginBottom: spacing.xxl,
    paddingHorizontal: spacing.xl,
  },
  card: { marginBottom: spacing.lg },
  tabs: {
    flexDirection: 'row',
    padding: 3,
    borderRadius: radius.md,
    marginBottom: spacing.lg,
    gap: spacing.xs,
  },
  tab: {
    flex: 1,
    height: 34,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabText: {
    fontSize: typography.sm,
    fontWeight: typography.medium,
  },
  form: { gap: spacing.lg },
  errorBox: {
    padding: spacing.md,
    borderRadius: radius.md,
    borderLeftWidth: 3,
  },
  errorText: { fontSize: typography.sm },
  switch: { alignItems: 'center', marginTop: spacing.sm },
  switchText: { fontSize: typography.sm },
});
