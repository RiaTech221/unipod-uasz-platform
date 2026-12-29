import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { mobileApi, PublicProjectCard } from '../../src/api/client';
import { COLORS } from '../../src/theme/colors';

export default function PrototypesScreen() {
  const router = useRouter();
  const [projects, setProjects] = useState<PublicProjectCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      const data = await mobileApi.getPublicOverview();
      setProjects(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Erreur de chargement');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.accent} />
        <Text style={styles.mutedText}>Chargement des prototypes UniPod...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />}
    >
      <View style={styles.heroCard}>
        <Text style={styles.heroEyebrow}>UNIPOD · UASZ ZIGUINCHOR</Text>
        <Text style={styles.heroTitle}>Suivi des prototypes en direct</Text>
        <Text style={styles.heroSubtitle}>
          Consultez l&apos;avancement des équipes, les cotes CAO Fusion 360 et les exercices d&apos;atelier.
        </Text>
      </View>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      {projects.map((p) => (
        <TouchableOpacity
          key={p.projectId}
          style={styles.card}
          activeOpacity={0.85}
          onPress={() => router.push(`/project/${p.projectCode}`)}
        >
          <View style={styles.cardHeader}>
            <Text style={styles.codeBadge}>{p.projectCode}</Text>
            <Text style={styles.categoryText}>{p.category || 'PROTOTYPE UNIPOD'}</Text>
          </View>

          <Text style={styles.cardTitle}>{p.projectTitle}</Text>
          <Text style={styles.cardDesc} numberOfLines={3}>
            {p.description}
          </Text>

          <View style={styles.progressHeader}>
            <Text style={styles.mutedText}>
              {p.memberCount} membres · {p.exercises?.length || 0} exercices
            </Text>
            <Text style={styles.progressValue}>{p.progressPercent}%</Text>
          </View>
          <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, { width: `${p.progressPercent}%` }]} />
          </View>

          {p.tags && p.tags.length > 0 ? (
            <View style={styles.tagsRow}>
              {p.tags.slice(0, 4).map((t) => (
                <View key={t} style={styles.tag}>
                  <Text style={styles.tagText}>{t}</Text>
                </View>
              ))}
            </View>
          ) : null}
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.surface },
  content: { padding: 16, gap: 14, paddingBottom: 32 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12, backgroundColor: COLORS.surface },
  heroCard: {
    backgroundColor: COLORS.primary,
    borderRadius: 20,
    padding: 20,
    gap: 6,
  },
  heroEyebrow: { color: '#5EEAD4', fontSize: 11, fontWeight: '800', letterSpacing: 1.2 },
  heroTitle: { color: '#FFFFFF', fontSize: 22, fontWeight: '800' },
  heroSubtitle: { color: '#CBD5E1', fontSize: 13, lineHeight: 19 },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  codeBadge: {
    backgroundColor: COLORS.accentLight,
    color: COLORS.accent,
    fontWeight: '800',
    fontSize: 12,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 8,
    overflow: 'hidden',
  },
  categoryText: { fontSize: 11, fontWeight: '700', color: COLORS.muted },
  cardTitle: { fontSize: 18, fontWeight: '800', color: COLORS.primary },
  cardDesc: { fontSize: 13, color: '#475569', lineHeight: 19 },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  progressValue: { fontSize: 13, fontWeight: '800', color: COLORS.accent },
  progressBarBg: { height: 7, backgroundColor: '#E2E8F0', borderRadius: 99, overflow: 'hidden' },
  progressBarFill: { height: '100%', backgroundColor: COLORS.accent, borderRadius: 99 },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 },
  tag: { backgroundColor: '#F1F5F9', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  tagText: { fontSize: 11, fontWeight: '600', color: COLORS.primary },
  mutedText: { fontSize: 12, color: COLORS.muted },
  errorText: { color: COLORS.danger, fontSize: 13, fontWeight: '600' },
});
