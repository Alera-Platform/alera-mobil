import { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Platform,
  RefreshControl,
  KeyboardAvoidingView,
} from 'react-native';
import { deviceApi } from '../api/endpoints';
import { extractErrorMessage } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { useTheme } from '../theme/ThemeContext';
import { Button, Card, Input, FormField } from '../ui';
import { spacing, radius, typography } from '../theme';
import type { Device } from '../types';

interface Props {
  onDeviceSelected: (device: Device) => void;
}

/**
 * Cihaz seçim ekranı — modern, tema-aware.
 * Kullanıcı mevcut bir cihazı seçer veya yeni oluşturur.
 */
export function DeviceSelectScreen({ onDeviceSelected }: Props) {
  const { user, logout } = useAuth();
  const { colors, mode, toggleTheme } = useTheme();
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [newName, setNewName] = useState('');
  const [creating, setCreating] = useState(false);

  const load = useCallback((isRefresh = false) => {
    if (!isRefresh) setLoading(true);
    deviceApi
      .list()
      .then(setDevices)
      .catch((e) => setError(extractErrorMessage(e)))
      .finally(() => {
        setLoading(false);
        setRefreshing(false);
      });
  }, []);

  useEffect(() => load(), [load]);

  const onRefresh = () => {
    setRefreshing(true);
    load(true);
  };

  const handleCreate = async () => {
    if (!newName.trim()) return;
    setCreating(true);
    setError(null);
    try {
      const device = await deviceApi.create({
        name: newName.trim(),
        platform: Platform.OS === 'ios' ? 'ios' : 'android',
      });
      setNewName('');
      onDeviceSelected(device);
    } catch (e) {
      setError(extractErrorMessage(e));
    } finally {
      setCreating(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.container, { backgroundColor: colors.bgCanvas }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={[styles.greeting, { color: colors.textTertiary }]}>
            Merhaba
          </Text>
          <Text style={[styles.title, { color: colors.textPrimary }]}>
            {user?.username}
          </Text>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity
            onPress={toggleTheme}
            style={[styles.iconBtn, { backgroundColor: colors.bgSubtle }]}
            accessibilityLabel={
              mode === 'light' ? 'Koyu temaya geç' : 'Açık temaya geç'
            }
          >
            <Text style={{ fontSize: 16 }}>
              {mode === 'light' ? '🌙' : '☀️'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={logout} accessibilityRole="button">
            <Text style={[styles.logout, { color: colors.danger }]}>
              Çıkış
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <Text style={[styles.hint, { color: colors.textSecondary }]}>
        Sensör verisi göndermek için bir cihaz seçin veya yeni oluşturun.
      </Text>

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

      {/* Yeni cihaz oluştur */}
      <Card padded style={styles.createCard}>
        <FormField label="Yeni cihaz ekle">
          <View style={styles.createRow}>
            <Input
              value={newName}
              onChangeText={setNewName}
              placeholder="Cihaz adı (örn. Telefonum)"
              containerStyle={styles.createInput}
              returnKeyType="done"
              onSubmitEditing={handleCreate}
            />
            <Button
              label="Ekle"
              onPress={handleCreate}
              variant="primary"
              loading={creating}
              disabled={!newName.trim()}
            />
          </View>
        </FormField>
      </Card>

      {/* Mevcut cihazlar */}
      <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
        Mevcut Cihazlar
      </Text>

      {loading ? (
        <ActivityIndicator
          color={colors.accent}
          style={{ marginTop: spacing.xl }}
        />
      ) : (
        <FlatList
          data={devices}
          keyExtractor={(d) => d.id}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingTop: spacing.sm, gap: spacing.sm }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.accent}
              colors={[colors.accent]}
            />
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>
                Henüz cihaz yok
              </Text>
              <Text style={[styles.emptyText, { color: colors.textTertiary }]}>
                Yukarıdan ilk cihazınızı ekleyin.
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => onDeviceSelected(item)}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel={`${item.name} cihazını seç`}
            >
              <Card style={styles.deviceRow}>
                <View
                  style={[
                    styles.deviceDot,
                    {
                      backgroundColor: item.active
                        ? colors.success
                        : colors.textDisabled,
                    },
                  ]}
                />
                <View style={styles.deviceInfo}>
                  <Text
                    style={[styles.deviceName, { color: colors.textPrimary }]}
                  >
                    {item.name}
                  </Text>
                  <Text
                    style={[styles.deviceMeta, { color: colors.textTertiary }]}
                  >
                    {item.platform}
                    {item.model ? ` · ${item.model}` : ''}
                  </Text>
                </View>
                <Text style={[styles.deviceArrow, { color: colors.textTertiary }]}>
                  ›
                </Text>
              </Card>
            </TouchableOpacity>
          )}
        />
      )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.xl },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  headerLeft: { flex: 1 },
  greeting: { fontSize: typography.sm },
  title: {
    fontSize: typography.xxl,
    fontWeight: typography.bold,
    marginTop: 2,
    letterSpacing: -0.5,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logout: { fontSize: typography.base, fontWeight: typography.semibold },
  hint: { fontSize: typography.sm, marginBottom: spacing.lg },
  errorBox: {
    padding: spacing.md,
    borderRadius: radius.md,
    borderLeftWidth: 3,
    marginBottom: spacing.lg,
  },
  errorText: { fontSize: typography.sm },
  createCard: { marginBottom: spacing.lg },
  createRow: { flexDirection: 'row', gap: spacing.sm, alignItems: 'center' },
  createInput: { flex: 1 },
  sectionLabel: {
    fontSize: typography.sm,
    fontWeight: typography.semibold,
    marginBottom: spacing.xs,
  },
  empty: { alignItems: 'center', paddingVertical: spacing.xxl },
  emptyTitle: {
    fontSize: typography.md,
    fontWeight: typography.semibold,
    marginBottom: spacing.xs,
  },
  emptyText: { fontSize: typography.sm, textAlign: 'center' },
  deviceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
  },
  deviceDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: spacing.md,
  },
  deviceInfo: { flex: 1 },
  deviceName: { fontSize: typography.md, fontWeight: typography.semibold },
  deviceMeta: { fontSize: typography.xs, marginTop: 2 },
  deviceArrow: { fontSize: 22 },
});
