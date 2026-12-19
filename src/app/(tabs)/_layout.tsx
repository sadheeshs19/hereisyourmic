import { Tabs } from 'expo-router';
import React from 'react';
import { Icon } from '../../components/icons';
import { C, F } from '../../lib/theme';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: C.clay,
        tabBarInactiveTintColor: C.faint,
        tabBarStyle: { backgroundColor: C.card, borderTopColor: C.line },
        tabBarLabelStyle: { fontFamily: F.medium, fontSize: 11.5 },
        sceneStyle: { backgroundColor: C.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Today', tabBarIcon: ({ color }) => <Icon.today color={String(color)} /> }} />
      <Tabs.Screen name="plan" options={{ title: 'Plan', tabBarIcon: ({ color }) => <Icon.plan color={String(color)} /> }} />
      <Tabs.Screen name="moves" options={{ title: 'Moves', tabBarIcon: ({ color }) => <Icon.moves color={String(color)} /> }} />
      <Tabs.Screen name="me" options={{ title: 'You', tabBarIcon: ({ color }) => <Icon.me color={String(color)} /> }} />
    </Tabs>
  );
}
