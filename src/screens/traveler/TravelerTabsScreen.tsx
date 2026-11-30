import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '../../theme/palette';
import type { TravelerTab } from '../../types';
import { ExploreScreen } from './ExploreScreen';
import { HomeScreen } from './HomeScreen';
import { MemoryEditor } from './MemoryFormScreen';
import { ProfileScreen } from './ProfileScreen';
import { NotificationsScreen } from '../shared/NotificationsScreen';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

const tabs: { key: TravelerTab; label: string }[] = [
  { key: 'Home', label: 'Início' }, { key: 'Explore', label: 'Explorar' },
  { key: 'NewMemory', label: 'Nova' }, { key: 'Notifications', label: 'Avisos' },
  { key: 'Profile', label: 'Perfil' },
];

function TabIcon({ name, active }: { name: TravelerTab; active: boolean }) { const stroke = active ? colors.mossDark : colors.inkSoft; const common = { stroke, strokeWidth: 2, fill: 'none' as const, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }; return <Svg width={24} height={24} viewBox="0 0 24 24">{name === 'Home' ? <><Path {...common} d="M3 11.5 12 4l9 7.5" /><Path {...common} d="M5.5 10v10h13V10" /></> : name === 'Explore' ? <><Circle {...common} cx="10.5" cy="10.5" r="6.5" /><Path {...common} d="m15.5 15.5 4.5 4.5" /></> : name === 'NewMemory' ? <><Rect {...common} x="3" y="3" width="18" height="18" rx="4" /><Path {...common} d="M12 8v8M8 12h8" /></> : name === 'Notifications' ? <><Path {...common} d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><Path {...common} d="M10 21h4" /></> : <><Circle {...common} cx="12" cy="8" r="4" /><Path {...common} d="M4.5 21c.7-5 3.2-7 7.5-7s6.8 2 7.5 7" /></>}</Svg>; }

export function TravelerTabsScreen({ route }: { route: { params?: { initialTab?: TravelerTab } } }) {
  const [active, setActive] = useState<TravelerTab>(route.params?.initialTab ?? 'Home');
  const [newMemoryDirty, setNewMemoryDirty] = useState(false);
  const changeTab = (tab: TravelerTab) => {
    if (active === 'NewMemory' && newMemoryDirty && tab !== 'NewMemory') {
      Alert.alert('Descartar alterações?', 'A nova memória ainda não foi salva.', [{ text: 'Continuar editando', style: 'cancel' }, { text: 'Descartar', style: 'destructive', onPress: () => { setNewMemoryDirty(false); setActive(tab); } }]);
      return;
    }
    setActive(tab);
  };
  const content = active === 'Home' ? <HomeScreen onTab={changeTab} /> : active === 'Explore' ? <ExploreScreen /> : active === 'NewMemory' ? <MemoryEditor onDirtyChange={setNewMemoryDirty} onSaved={() => { setNewMemoryDirty(false); setActive('Profile'); }} /> : active === 'Notifications' ? <NotificationsScreen /> : <ProfileScreen />;
  return (
    <View style={styles.container}>
      <View style={styles.content}>{content}</View>
      <View style={styles.tabBar}>{tabs.map((tab) => <Pressable key={tab.key} onPress={() => changeTab(tab.key)} accessibilityRole="tab" accessibilityState={{ selected: active === tab.key }} style={styles.tab}><TabIcon name={tab.key} active={active === tab.key} /><Text style={[styles.label, active === tab.key && styles.active]}>{tab.label}</Text></Pressable>)}</View>
    </View>
  );
}
const styles = StyleSheet.create({ container: { flex: 1, backgroundColor: colors.paper }, content: { flex: 1 }, tabBar: { position: 'absolute', left: spacing.md, right: spacing.md, bottom: spacing.md, minHeight: 66, borderRadius: 18, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.paperLight, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', paddingHorizontal: 4, shadowColor: colors.ink, shadowOpacity: 0.12, shadowRadius: 10, elevation: 8 }, tab: { minWidth: 54, minHeight: 54, alignItems: 'center', justifyContent: 'center', gap: 3 }, label: { color: colors.inkSoft, fontSize: 10, fontWeight: '700' }, active: { color: colors.mossDark } });
