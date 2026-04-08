import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Report } from '../types';
import { Colors } from '../constants/colors';
import { getStatusLabel } from '../services/bbmp';

interface ReportCardProps {
  report: Report;
  onPress: (report: Report) => void;
}

function getStatusColor(status: Report['status']): string {
  switch (status) {
    case 'detected': return Colors.statusDetected;
    case 'reported': return Colors.statusReported;
    case 'acknowledged': return Colors.statusAcknowledged;
    case 'resolved': return Colors.statusResolved;
  }
}

function timeAgo(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(hours / 24);

  if (days > 0) return `${days}d ago`;
  if (hours > 0) return `${hours}h ago`;
  return 'Just now';
}

export default function ReportCard({ report, onPress }: ReportCardProps) {
  const statusColor = getStatusColor(report.status);

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => onPress(report)}
      activeOpacity={0.7}
    >
      <View style={[styles.indicator, { backgroundColor: statusColor }]} />
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.wasteType} numberOfLines={1}>
            {report.wasteType}
          </Text>
          <Text style={styles.time}>{timeAgo(report.timestamp)}</Text>
        </View>
        <Text style={styles.address} numberOfLines={1}>
          {report.address}
        </Text>
        <View style={styles.footer}>
          <View style={styles.stat}>
            <MaterialCommunityIcons name="target" size={14} color={Colors.textSecondary} />
            <Text style={styles.statText}>
              {(report.confidence * 100).toFixed(0)}%
            </Text>
          </View>
          <View style={styles.stat}>
            <MaterialCommunityIcons name="resize" size={14} color={Colors.textSecondary} />
            <Text style={styles.statText}>~{report.estimatedArea} sqm</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
            <Text style={styles.statusText}>{getStatusLabel(report.status)}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    marginHorizontal: 16,
    marginVertical: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
    overflow: 'hidden',
  },
  indicator: {
    width: 4,
  },
  content: {
    flex: 1,
    padding: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  wasteType: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
    flex: 1,
  },
  time: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginLeft: 8,
  },
  address: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 12,
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  statText: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  statusBadge: {
    marginLeft: 'auto',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  statusText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
  },
});
