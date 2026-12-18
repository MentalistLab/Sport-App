import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { Text } from 'react-native';
import { C } from '../constants/theme';
import { ReminderSync } from '../components/ReminderSync';
import { AuthProvider } from '../store/auth';
import { StoreProvider } from '../store/store';
import { SyncProvider } from '../store/sync';

function TabIcon({ emoji, focused }: { emoji: string; focused: boolean }) {
  return <Text style={{ fontSize: 22, opacity: focused ? 1 : 0.5 }}>{emoji}</Text>;
}

export default function Layout() {
  return (
    <AuthProvider>
    <StoreProvider>
    <SyncProvider>
      <StatusBar style="light" />
      <ReminderSync />
      <Tabs
        screenOptions={{
          headerShown: false,
          sceneStyle: { backgroundColor: C.bg },
          tabBarStyle: { backgroundColor: '#0b0b0f', borderTopColor: C.line, height: 64, paddingBottom: 8, paddingTop: 6 },
          tabBarActiveTintColor: C.accent,
          tabBarInactiveTintColor: C.muted,
          tabBarLabelStyle: { fontWeight: '800', fontSize: 11 },
        }}>
        <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: ({ focused }) => <TabIcon emoji="🏠" focused={focused} /> }} />
        <Tabs.Screen name="workout" options={{ title: 'Training', tabBarIcon: ({ focused }) => <TabIcon emoji="🏋️" focused={focused} /> }} />
        <Tabs.Screen name="exercises" options={{ title: 'Übungen', tabBarIcon: ({ focused }) => <TabIcon emoji="📚" focused={focused} /> }} />
        <Tabs.Screen name="settings" options={{ href: null }} />
        <Tabs.Screen name="account" options={{ href: null }} />
        <Tabs.Screen name="datenschutz" options={{ href: null }} />
        <Tabs.Screen name="impressum" options={{ href: null }} />
        <Tabs.Screen name="auth-confirm" options={{ href: null }} />
        <Tabs.Screen name="auth-reset" options={{ href: null }} />
        <Tabs.Screen name="progress" options={{ title: 'Fortschritt', tabBarIcon: ({ focused }) => <TabIcon emoji="📈" focused={focused} /> }} />
      </Tabs>
    </SyncProvider>
    </StoreProvider>
    </AuthProvider>
  );
}
