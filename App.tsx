import { useState } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from './src/auth/AuthContext';
import { SensorProvider } from './src/context/SensorContext';
import { ThemeProvider, useTheme } from './src/theme/ThemeContext';
import { LoginScreen } from './src/screens/LoginScreen';
import { DeviceSelectScreen } from './src/screens/DeviceSelectScreen';
import { MonitoringScreen } from './src/screens/MonitoringScreen';
import type { Device } from './src/types';

/**
 * Uygulama akışı:
 *   1. Giriş yapılmadıysa  -> LoginScreen
 *   2. Cihaz seçilmediyse  -> DeviceSelectScreen
 *   3. Cihaz seçildiyse    -> MonitoringScreen
 */
function AppFlow() {
  const { user, loading } = useAuth();
  const { colors } = useTheme();
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.bgCanvas }]}>
        <ActivityIndicator color={colors.accent} size="large" />
      </View>
    );
  }

  if (!user) {
    return <LoginScreen />;
  }

  if (!selectedDevice) {
    return <DeviceSelectScreen onDeviceSelected={setSelectedDevice} />;
  }

  return (
    <MonitoringScreen
      device={selectedDevice}
      onBack={() => setSelectedDevice(null)}
    />
  );
}

/** Tema-aware kök kabuk. */
function ThemedShell() {
  const { mode, colors } = useTheme();
  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.bgCanvas }]}
      edges={['top', 'bottom']}
    >
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      <AuthProvider>
        <SensorProvider>
          <AppFlow />
        </SensorProvider>
      </AuthProvider>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <ThemedShell />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
