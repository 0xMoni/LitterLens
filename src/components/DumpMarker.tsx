import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Marker, Callout } from 'react-native-maps';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Report } from '../types';
import { Colors } from '../constants/colors';

interface DumpMarkerProps {
  report: Report;
  onPress?: (report: Report) => void;
}

function getConfidenceColor(confidence: number): string {
  if (confidence >= 0.8) return Colors.highConfidence;
  if (confidence >= 0.5) return Colors.mediumConfidence;
  return Colors.lowConfidence;
}

function getStatusColor(status: Report['status']): string {
  switch (status) {
    case 'detected': return Colors.statusDetected;
    case 'reported': return Colors.statusReported;
    case 'acknowledged': return Colors.statusAcknowledged;
    case 'resolved': return Colors.statusResolved;
  }
}

export default function DumpMarker({ report, onPress }: DumpMarkerProps) {
  const color = getConfidenceColor(report.confidence);
  const statusColor = getStatusColor(report.status);

  return (
    <Marker
      coordinate={report.location}
      onPress={() => onPress?.(report)}
    >
      <View style={[styles.marker, { backgroundColor: color }]}>
        <MaterialCommunityIcons name="delete-alert" size={20} color="#fff" />
      </View>
      <Callout onPress={() => onPress?.(report)}>
        <View style={styles.callout}>
          <Text style={styles.calloutTitle}>{report.wasteType}</Text>
          <Text style={styles.calloutText}>
            Confidence: {(report.confidence * 100).toFixed(0)}%
          </Text>
          <Text style={styles.calloutText}>{report.address}</Text>
          <Text style={styles.calloutText}>
            Area: ~{report.estimatedArea} sqm
          </Text>
          <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
            <Text style={styles.statusText}>
              {report.status.toUpperCase()}
            </Text>
          </View>
          <Text style={styles.calloutHint}>Tap to view full report</Text>
        </View>
      </Callout>
    </Marker>
  );
}

const styles = StyleSheet.create({
  marker: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
  },
  callout: {
    minWidth: 200,
    padding: 8,
  },
  calloutTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: 4,
  },
  calloutText: {
    fontSize: 13,
    color: '#666',
    marginBottom: 2,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    marginTop: 6,
  },
  statusText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
  calloutHint: {
    fontSize: 11,
    color: '#2E7D32',
    marginTop: 6,
    textAlign: 'center',
    fontWeight: '600',
  },
});
