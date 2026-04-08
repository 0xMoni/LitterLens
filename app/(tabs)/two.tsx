import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import StatsCard from '../../src/components/StatsCard';
import ReportCard from '../../src/components/ReportCard';
import { store } from '../../src/services/store';
import { Colors } from '../../src/constants/colors';
import { Report } from '../../src/types';

export default function DashboardScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [reports, setReports] = useState<Report[]>(store.reports);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    const unsub = store.subscribe(() => setReports([...store.reports]));
    return unsub;
  }, []);

  const stats = store.getStats();

  const onRefresh = () => {
    setRefreshing(true);
    setReports([...store.reports]);
    setTimeout(() => setRefreshing(false), 500);
  };

  const handleReportPress = (report: Report) => {
    router.push({
      pathname: '/report-detail',
      params: { reportId: report.id },
    });
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <Text style={styles.title}>Dashboard</Text>
        <Text style={styles.subtitle}>From Space to Street — Detecting Bengaluru's Hidden Waste Crisis</Text>
      </View>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        <View style={styles.statsRow}>
          <StatsCard
            icon="map-marker-alert"
            label="Dumps Found"
            value={stats.total}
            color={Colors.danger}
          />
          <StatsCard
            icon="send"
            label="Reported"
            value={stats.reported}
            color={Colors.accent}
          />
        </View>
        <View style={styles.statsRow}>
          <StatsCard
            icon="check-circle"
            label="Resolved"
            value={stats.resolved}
            color={Colors.success}
          />
          <StatsCard
            icon="weight"
            label="Est. Tons"
            value={`~${stats.estimatedTons}`}
            color={Colors.primaryDark}
          />
        </View>
      </View>

      {/* Impact Banner */}
      <View style={styles.impactBanner}>
        <MaterialCommunityIcons name="leaf" size={24} color={Colors.primaryLight} />
        <View style={styles.impactContent}>
          <Text style={styles.impactTitle}>Environmental Impact</Text>
          <Text style={styles.impactText}>
            {stats.totalArea.toLocaleString()} sqm of waste area identified across{' '}
            {stats.total} locations. Estimated ~{stats.estimatedTons} tons of
            unmanaged waste detected by AI satellite scanning.
          </Text>
        </View>
      </View>

      {/* Recent Reports */}
      <Text style={styles.sectionTitle}>Recent Detections</Text>
      {reports.length === 0 ? (
        <View style={styles.empty}>
          <MaterialCommunityIcons
            name="satellite-variant"
            size={48}
            color={Colors.textSecondary}
          />
          <Text style={styles.emptyText}>No detections yet</Text>
          <Text style={styles.emptyHint}>
            Go to the Map tab and scan an area
          </Text>
        </View>
      ) : (
        reports.map((report) => (
          <ReportCard
            key={report.id}
            report={report}
            onPress={handleReportPress}
          />
        ))
      )}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 16,
    backgroundColor: Colors.primary,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#fff',
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  statsGrid: {
    padding: 16,
    gap: 12,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  impactBanner: {
    flexDirection: 'row',
    backgroundColor: Colors.primaryDark,
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 16,
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 16,
  },
  impactContent: {
    flex: 1,
  },
  impactTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  impactText: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 13,
    lineHeight: 18,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginTop: 12,
  },
  emptyHint: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 4,
  },
});
