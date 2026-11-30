import React, { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { EmptyScrapbook, JournalHeader, LoadingScrapbook, OptionChips, PaperCard, PostageStamp, ScrapbookScreen, SecondaryButton, TravelStamp } from '../../components';
import { setCompanyStatus, setUserBlocked, subscribeCompanies, subscribeUsers } from '../../services/adminService';
import { setMemoryModeration, subscribeAllMemories } from '../../services/memoryService';
import { removePlace, setPlaceStatus, subscribeAllPlaces } from '../../services/placeService';
import { colors, spacing, typography } from '../../theme/palette';
import type { AdminStackParamList, Company, Memory, Place, UserProfile } from '../../types';
import { friendlyFirebaseError } from '../../utils/firebaseErrors';

type Section = 'Empresas' | 'Lugares' | 'Usuários' | 'Memórias';

export function AdminDashboardScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<AdminStackParamList>>(); const [section, setSection] = useState<Section>('Empresas');
  const [users, setUsers] = useState<UserProfile[]>([]); const [companies, setCompanies] = useState<Company[]>([]);
  const [places, setPlaces] = useState<Place[]>([]); const [memories, setMemories] = useState<Memory[]>([]); const [loading, setLoading] = useState(true); const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    const fail = (subscriptionError: Error) => { setError(friendlyFirebaseError(subscriptionError)); setLoading(false); };
    const done = () => { setLoading(false); setError(null); };
    const unsubscribers = [subscribeUsers((items) => { setUsers(items); done(); }, fail), subscribeCompanies((items) => { setCompanies(items); done(); }, fail), subscribeAllPlaces((items) => { setPlaces(items); done(); }, fail), subscribeAllMemories((items) => { setMemories(items); done(); }, fail)];
    return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
  }, []);
  const run = async (action: () => Promise<void>) => { try { await action(); } catch (actionError) { Alert.alert('Ação não concluída', friendlyFirebaseError(actionError)); } };
  const content = section === 'Empresas' ? companies.map((company) => <PaperCard key={company.uid} style={styles.item}><View style={styles.row}><View style={styles.flex}><Text style={styles.title}>{company.name}</Text><Text style={styles.text}>{company.cnpj} · {company.email}</Text></View><TravelStamp label={company.status} color={company.status === 'approved' ? colors.success : company.status === 'pending' ? colors.mustard : colors.danger} /></View><View style={styles.actions}><SecondaryButton label="Aprovar" onPress={() => run(() => setCompanyStatus(company.uid, 'approved'))} /><SecondaryButton label="Bloquear" onPress={() => run(() => setCompanyStatus(company.uid, 'blocked'))} /></View></PaperCard>) : section === 'Lugares' ? places.map((place) => <PaperCard key={place.id} style={styles.item}><View style={styles.row}><View style={styles.flex}><Text style={styles.title}>{place.name}</Text><Text style={styles.text}>{place.companyName} · {[place.city, place.state, place.country].filter(Boolean).join(' · ')}</Text></View><TravelStamp label={place.status} /></View><View style={styles.actions}><SecondaryButton label="Aprovar" onPress={() => run(() => setPlaceStatus(place.id, 'approved'))} /><SecondaryButton label="Bloquear" onPress={() => run(() => setPlaceStatus(place.id, 'blocked'))} /><SecondaryButton label="Editar" onPress={() => navigation.navigate('PlaceForm', { placeId: place.id })} /><SecondaryButton label="Remover" onPress={() => run(() => removePlace(place.id))} /></View></PaperCard>) : section === 'Usuários' ? users.filter((user) => user.role !== 'admin').map((user) => <PaperCard key={user.uid} style={styles.item}><View style={styles.row}><View style={styles.flex}><Text style={styles.title}>{user.name}</Text><Text style={styles.text}>{user.email} · {user.role}</Text></View><TravelStamp label={user.status} color={user.status === 'blocked' ? colors.danger : colors.success} /></View><SecondaryButton label={user.status === 'blocked' ? 'Desbloquear' : 'Bloquear'} onPress={() => run(() => setUserBlocked(user.uid, user.status !== 'blocked'))} /></PaperCard>) : memories.map((memory) => <PaperCard key={memory.id} style={styles.item}><View style={styles.row}><View style={styles.flex}><Text style={styles.title}>{memory.title}</Text><Text style={styles.text}>{memory.authorName} · {memory.placeName}</Text></View><PostageStamp label={memory.moderationStatus} /></View><View style={styles.actions}><SecondaryButton label="Ver" onPress={() => navigation.navigate('MemoryDetails', { memoryId: memory.id })} /><SecondaryButton label={memory.moderationStatus === 'removed' ? 'Restaurar' : 'Remover da publicação'} onPress={() => run(() => setMemoryModeration(memory.id, memory.moderationStatus === 'removed' ? 'approved' : 'removed'))} /></View></PaperCard>);
  return (
    <ScrapbookScreen>
      <JournalHeader eyebrow="Moderação" title="Painel administrativo" subtitle="Ações funcionais com a identidade do Memora e pouca decoração." />
      <OptionChips label="Área" options={['Empresas', 'Lugares', 'Usuários', 'Memórias']} value={section} onChange={(value) => setSection(value as Section)} />
      {loading ? <LoadingScrapbook /> : error ? <EmptyScrapbook title="Painel indisponível" message={error} /> : content.length ? content : <EmptyScrapbook title="Nada por aqui" message="Não há registros nesta área." />}
    </ScrapbookScreen>
  );
}
const styles = StyleSheet.create({ stats: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }, item: { gap: spacing.md }, row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md }, flex: { flex: 1 }, title: { color: colors.ink, fontFamily: typography.editorial, fontSize: 19, fontWeight: '700' }, text: { color: colors.inkSoft, lineHeight: 20 }, actions: { gap: spacing.sm } });
