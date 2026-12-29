import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AnnouncementItem, mobileApi } from '../../src/api/client';
import { COLORS } from '../../src/theme/colors';

export default function AnnouncementsScreen() {
  const [items, setItems] = useState<AnnouncementItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await mobileApi.getPublicAnnouncements();
      setItems(data);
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
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />}
    >
      {items.length === 0 ? (
        <View style={styles.card}>
          <Text style={styles.muted}>Aucune annonce publiée pour le moment.</Text>
        </View>
      ) : (
        items.map((a) => (
          <View key={a.id} style={[styles.card, a.pinned && styles.pinnedCard]}>
            <View style={styles.row}>
              {a.pinned ? <Text style={styles.pinBadge}>ÉPINGLÉE</Text> : null}
              <Text style={styles.catBadge}>{a.category}</Text>
            </View>
            <Text style={styles.title}>{a.title}</Text>
            <Text style={styles.body}>{a.content}</Text>
            <Text style={styles.meta}>Par {a.authorName}</Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.surface },
  content: { padding: 16, gap: 12, paddingBottom: 32 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.surface },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 6,
  },
  pinnedCard: { borderColor: '#F59E0B', backgroundColor: '#FFFBEB' },
  row: { flexDirection: 'row', gap: 8 },
  pinBadge: {
    fontSize: 10,
    fontWeight: '800',
    color: '#B45309',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  catBadge: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.primary,
    backgroundColor: '#E0F2FE',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  title: { fontSize: 16, fontWeight: '800', color: COLORS.primary },
  body: { fontSize: 13, color: '#334155', lineHeight: 20 },
  meta: { fontSize: 11, color: COLORS.muted, marginTop: 4 },
  muted: { fontSize: 13, color: COLORS.muted, textAlign: 'center' },
});
