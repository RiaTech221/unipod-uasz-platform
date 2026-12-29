import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { mobileApi, PublicProjectCard } from '../../src/api/client';
import { COLORS } from '../../src/theme/colors';

export default function ProjectDetailScreen() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const [project, setProject] = useState<PublicProjectCard | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    mobileApi
      .getPublicOverview()
      .then((list) => {
        const found = list.find((p) => p.projectCode.toLowerCase() === String(code).toLowerCase());
        setProject(found || null);
      })
      .finally(() => setLoading(false));
  }, [code]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.accent} />
      </View>
    );
  }

  if (!project) {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>Prototype introuvable.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.headerCard}>
        <Text style={styles.eyebrow}>{project.projectCode} · {project.category || 'PROTOTYPE'}</Text>
        <Text style={styles.title}>{project.projectTitle}</Text>
        <Text style={styles.desc}>{project.description}</Text>
        <Text style={styles.meta}>
          Avancement : {project.progressPercent}% · {project.memberCount} membres
        </Text>
      </View>

      {project.highlights && project.highlights.length > 0 ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Cotes réelles Fusion 360</Text>
          {project.highlights.map((h) => (
            <View key={h.label} style={styles.itemCard}>
              <Text style={styles.itemLabel}>{h.label}</Text>
              <Text style={styles.itemValue}>{h.value}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {project.exercises && project.exercises.length > 0 ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Exercices &amp; Livrables ({project.exercises.length})</Text>
          {project.exercises.map((ex) => (
            <View key={ex.id} style={styles.itemCard}>
              <Text style={styles.itemLabel}>{ex.code} — {ex.title}</Text>
              {ex.objective ? <Text style={styles.itemSub}>{ex.objective}</Text> : null}
              {ex.deliverable ? <Text style={styles.deliverable}>Livrable : {ex.deliverable}</Text> : null}
            </View>
          ))}
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.surface },
  content: { padding: 16, gap: 16, paddingBottom: 32 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.surface },
  headerCard: { backgroundColor: COLORS.primary, borderRadius: 18, padding: 18, gap: 6 },
  eyebrow: { color: '#5EEAD4', fontSize: 11, fontWeight: '800' },
  title: { color: '#FFFFFF', fontSize: 22, fontWeight: '800' },
  desc: { color: '#E2E8F0', fontSize: 13, lineHeight: 19 },
  meta: { color: '#94A3B8', fontSize: 12, fontWeight: '600', marginTop: 4 },
  section: { gap: 8 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: COLORS.primary },
  itemCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 4,
  },
  itemLabel: { fontSize: 13, fontWeight: '800', color: COLORS.primary },
  itemValue: { fontSize: 13, color: COLORS.text },
  itemSub: { fontSize: 12, color: '#475569', lineHeight: 18 },
  deliverable: { fontSize: 12, fontWeight: '700', color: COLORS.accent, marginTop: 2 },
  muted: { fontSize: 13, color: COLORS.muted },
});
