import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { DashboardPayload, mobileApi } from '../../src/api/client';
import { useAuth } from '../../src/context/AuthContext';
import { COLORS } from '../../src/theme/colors';

export default function DashboardScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await mobileApi.getDashboard();
      setData(res);
    } catch (e: unknown) {
      Alert.alert('Erreur', e instanceof Error ? e.message : 'Impossible de charger le tableau de bord');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const handleToggleBlocker = async (blockerId: number) => {
    try {
      await mobileApi.toggleBlocker(blockerId);
      await load();
    } catch (e: unknown) {
      Alert.alert('Accès refusé', e instanceof Error ? e.message : 'Action non autorisée');
    }
  };

  if (!user) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>Connexion requise</Text>
        <Text style={styles.muted}>
          Connectez-vous depuis l&apos;onglet Compte pour accéder au suivi d&apos;atelier et aux blocages.
        </Text>
        <TouchableOpacity style={styles.button} onPress={() => router.push('/(tabs)/profile')}>
          <Text style={styles.buttonText}>Aller à la connexion</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (loading && !data) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.accent} />
      </View>
    );
  }

  const projects = data?.projects || [];
  const blockers = data?.openBlockers || [];
  const reports = data?.recentReports || [];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />}
    >
      <View style={styles.kpiGrid}>
        <View style={styles.kpiCard}>
          <Text style={styles.kpiVal}>{projects.length}</Text>
          <Text style={styles.kpiLabel}>Projets actifs</Text>
        </View>
        <View style={styles.kpiCard}>
          <Text style={styles.kpiVal}>{reports.length}</Text>
          <Text style={styles.kpiLabel}>Rapports</Text>
        </View>
        <View style={styles.kpiCard}>
          <Text style={[styles.kpiVal, { color: blockers.length > 0 ? COLORS.danger : COLORS.success }]}>
            {blockers.length}
          </Text>
          <Text style={styles.kpiLabel}>Blocages ouverts</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Blocages ouverts ({blockers.length})</Text>
      {blockers.length === 0 ? (
        <View style={styles.card}>
          <Text style={styles.muted}>Aucun blocage ouvert actuellement.</Text>
        </View>
      ) : (
        blockers.map((b) => (
          <View key={b.id} style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.badge}>{b.projectCode} · {b.severity}</Text>
              <Text style={styles.muted}>{b.reportDate}</Text>
            </View>
            <Text style={styles.bodyText}>{b.description}</Text>
            {user.role !== 'MEMBRE' ? (
              <TouchableOpacity style={styles.resolveBtn} onPress={() => handleToggleBlocker(b.id)}>
                <Text style={styles.resolveBtnText}>Marquer comme résolu</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        ))
      )}

      <Text style={styles.sectionTitle}>Derniers rapports quotidiens</Text>
      {reports.slice(0, 5).map((r) => (
        <View key={r.id} style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.boldText}>{r.projectCode} — {r.projectTitle}</Text>
            <Text style={styles.progressText}>{r.progressPercent}%</Text>
          </View>
          <Text style={styles.muted}>
            {r.reportDate} · {r.exerciseCode || 'Suivi général'} · par {r.authorName}
          </Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.surface },
  content: { padding: 16, gap: 12, paddingBottom: 32 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, gap: 12, backgroundColor: COLORS.surface },
  title: { fontSize: 18, fontWeight: '800', color: COLORS.primary },
  muted: { fontSize: 12, color: COLORS.muted, textAlign: 'center' },
  button: { backgroundColor: COLORS.accent, paddingHorizontal: 20, paddingVertical: 12, borderRadius: 99 },
  buttonText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  kpiGrid: { flexDirection: 'row', gap: 10 },
  kpiCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  kpiVal: { fontSize: 22, fontWeight: '800', color: COLORS.primary },
  kpiLabel: { fontSize: 11, color: COLORS.muted, marginTop: 2 },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: COLORS.primary, marginTop: 6 },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 6,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  badge: { fontSize: 11, fontWeight: '800', color: COLORS.warning },
  bodyText: { fontSize: 13, color: COLORS.text, lineHeight: 19 },
  boldText: { fontSize: 14, fontWeight: '700', color: COLORS.primary },
  progressText: { fontSize: 13, fontWeight: '800', color: COLORS.accent },
  resolveBtn: {
    alignSelf: 'flex-start',
    marginTop: 4,
    backgroundColor: COLORS.accentLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 99,
  },
  resolveBtnText: { color: COLORS.accent, fontWeight: '700', fontSize: 12 },
});
