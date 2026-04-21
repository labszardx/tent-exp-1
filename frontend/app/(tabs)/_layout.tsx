import React from 'react';
import { View, Text, StyleSheet, Pressable, useWindowDimensions, Platform } from 'react-native';
import { Tabs, usePathname, useRouter } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { theme, colors, spacing } from '../../src/theme/tokens';
import { CampfireIcon, TentIcon, CompassIcon, BackpackIcon, PlusStakeIcon } from '../../src/components/shared/icons';

type TabKey = 'home' | 'tents' | 'balances' | 'settings';
const TABS: Array<{ key: TabKey; name: string; label: string; route: string; icon: any }> = [
  { key: 'home', name: 'index', label: 'Camp log', route: '/(tabs)', icon: CampfireIcon },
  { key: 'tents', name: 'tents', label: 'Tents', route: '/(tabs)/tents', icon: TentIcon },
  { key: 'balances', name: 'balances', label: 'Balances', route: '/(tabs)/balances', icon: CompassIcon },
  { key: 'settings', name: 'settings', label: 'Pack', route: '/(tabs)/settings', icon: BackpackIcon },
];

function useIsDesktop() {
  const { width } = useWindowDimensions();
  return width >= 1024 && Platform.OS === 'web';
}

function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  return (
    <View style={sideStyles.wrap}>
      <View style={sideStyles.brand}>
        <TentIcon size={28} color={colors.primary400} />
        <Text style={sideStyles.brandText}>Tent</Text>
      </View>
      <View style={{ marginTop: 20, flex: 1 }}>
        {TABS.map((t) => {
          const Icon = t.icon;
          const active =
            t.key === 'home'
              ? pathname === '/' || pathname === '/(tabs)' || pathname === ''
              : pathname.includes(t.name);
          return (
            <Pressable
              key={t.key}
              onPress={() => router.push(t.route as any)}
              style={[sideStyles.item, active && sideStyles.itemActive]}
              testID={`sidebar-${t.key}`}
            >
              <Icon size={20} color={active ? '#fff' : theme.textMuted} />
              <Text style={[sideStyles.itemText, active && { color: '#fff' }]}>{t.label}</Text>
            </Pressable>
          );
        })}
      </View>
      <Pressable
        testID="sidebar-add-expense"
        onPress={() => router.push('/(tabs)/tents')}
        style={sideStyles.addBtn}
      >
        <PlusStakeIcon size={18} color="#fff" />
        <Text style={sideStyles.addText}>Tent it</Text>
      </Pressable>
    </View>
  );
}

function CustomTabBar({ state, navigation }: any) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[tabStyles.wrap, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      {TABS.map((t, idx) => {
        const Icon = t.icon;
        const route = state.routes.find((r: any) => r.name === t.name);
        const focused = state.index === state.routes.indexOf(route);
        return (
          <Pressable
            key={t.key}
            onPress={() => navigation.navigate(t.name)}
            style={tabStyles.tab}
            accessibilityRole="button"
            accessibilityLabel={t.label}
            testID={`tab-${t.key}`}
          >
            <View style={[tabStyles.iconWrap, focused && tabStyles.iconActive]}>
              <Icon size={20} color={focused ? '#fff' : theme.textMuted} />
            </View>
            <Text style={[tabStyles.label, focused && { color: theme.text }]}>{t.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function TabsLayout() {
  const isDesktop = useIsDesktop();
  if (isDesktop) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg, flexDirection: 'row' }}>
        <Sidebar />
        <View style={{ flex: 1 }}>
          <Tabs
            tabBar={() => null}
            screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: theme.bg } }}
          >
            <Tabs.Screen name="index" />
            <Tabs.Screen name="tents" />
            <Tabs.Screen name="balances" />
            <Tabs.Screen name="settings" />
          </Tabs>
        </View>
      </SafeAreaView>
    );
  }
  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: theme.bg } }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="tents" />
      <Tabs.Screen name="balances" />
      <Tabs.Screen name="settings" />
    </Tabs>
  );
}

const tabStyles = StyleSheet.create({
  wrap: { flexDirection: 'row', backgroundColor: colors.surfaceDark2, borderTopWidth: 1, borderTopColor: colors.gray800, paddingTop: 8 },
  tab: { flex: 1, alignItems: 'center', gap: 3 },
  iconWrap: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  iconActive: { backgroundColor: colors.primary600 },
  label: { color: theme.textMuted, fontSize: 10, fontWeight: '600' },
});

const sideStyles = StyleSheet.create({
  wrap: { width: 240, paddingHorizontal: spacing[4], paddingVertical: spacing[6], borderRightWidth: 1, borderRightColor: colors.gray800, backgroundColor: colors.surfaceDark2 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandText: { color: theme.text, fontSize: 22, fontWeight: '800' },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12, paddingVertical: 12, borderRadius: 10, marginBottom: 4 },
  itemActive: { backgroundColor: colors.primary700 },
  itemText: { color: theme.textMuted, fontSize: 14, fontWeight: '600' },
  addBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: colors.primary600, paddingVertical: 12, borderRadius: 10 },
  addText: { color: '#fff', fontWeight: '700', fontSize: 14 },
});
