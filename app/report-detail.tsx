import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import MapView, { Marker, PROVIDER_DEFAULT } from 'react-native-maps';

import { store } from '../src/services/store';
import {
  reportViaWhatsApp,
  reportViaEmail,
  openBBMPPortal,
  generateComplaintText,
  getStatusLabel,
} from '../src/services/bbmp';
import { Colors } from '../src/constants/colors';

function getStatusColor(status: string): string {
  switch (status) {
    case 'detected': return Colors.statusDetected;
    case 'reported': return Colors.statusReported;
    case 'acknowledged': return Colors.statusAcknowledged;
    case 'resolved': return Colors.statusResolved;
    default: return Colors.textSecondary;
  }
}

export default function ReportDetailScreen() {
  const { reportId } = useLocalSearchParams<{ reportId: string }>();
  const router = useRouter();

  const report = useMemo(
    () => store.reports.find((r) => r.id === reportId),
    [reportId]
  );

  if (!report) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ title: 'Report Not Found' }} />
        <Text style={styles.errorText}>Report not found</Text>
      </View>
    );
  }

  const statusColor = getStatusColor(report.status);

  const handleWhatsApp = async () => {
    try {
      await reportViaWhatsApp(report);
      store.updateStatus(report.id, 'reported');
      Alert.alert('Reported!', 'Complaint sent via WhatsApp to BBMP.');
    } catch (error) {
      Alert.alert('Error', 'Could not open WhatsApp.');
    }
  };

  const handleEmail = async () => {
    try {
      await reportViaEmail(report);
      store.updateStatus(report.id, 'reported');
      Alert.alert('Reported!', 'Email complaint drafted for BBMP.');
    } catch (error) {
      Alert.alert('Error', 'Could not open email client.');
    }
  };

  const handlePortal = async () => {
    try {
      await openBBMPPortal();
      store.updateStatus(report.id, 'reported');
    } catch (error) {
      Alert.alert('Error', 'Could not open BBMP portal.');
    }
  };

  const handleMarkResolved = () => {
    Alert.alert('Mark as Resolved?', 'Confirm this dump has been cleaned up.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Resolved',
        onPress: () => {
          store.updateStatus(report.id, 'resolved');
          Alert.alert('Updated', 'Report marked as resolved.');
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.container}>
      <Stack.Screen
        options={{
          title: 'Report Details',
          headerStyle: { backgroundColor: Colors.primary },
          headerTintColor: '#fff',
        }}
      />

      {/* Mini Map */}
      <View style={styles.mapContainer}>
        <MapView
          style={styles.map}
          provider={PROVIDER_DEFAULT}
          mapType="satellite"
          initialRegion={{
            latitude: report.location.latitude,
            longitude: report.location.longitude,
            latitudeDelta: 0.005,
            longitudeDelta: 0.005,
          }}
          scrollEnabled={false}
          zoomEnabled={false}
        >
          <Marker coordinate={report.location}>
            <View style={[styles.markerDot, { backgroundColor: statusColor }]}>
              <MaterialCommunityIcons name="delete-alert" size={20} color="#fff" />
            </View>
          </Marker>
        </MapView>
      </View>

      {/* Status Badge */}
      <View style={styles.statusRow}>
        <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
          <Text style={styles.statusText}>{getStatusLabel(report.status)}</Text>
        </View>
        <Text style={styles.confidence}>
          AI Confidence: {(report.confidence * 100).toFixed(0)}%
        </Text>
      </View>

      {/* Details */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Detection Details</Text>

        <DetailRow icon="delete-variant" label="Waste Type" value={report.wasteType} />
        <DetailRow icon="map-marker" label="Location" value={report.address} />
        <DetailRow icon="resize" label="Estimated Area" value={`~${report.estimatedArea} sqm`} />
        <DetailRow icon="office-building" label="BBMP Zone" value={report.bbmpZone} />
        <DetailRow icon="home-city" label="Ward" value={report.ward} />
        <DetailRow
          icon="crosshairs-gps"
          label="Coordinates"
          value={`${report.location.latitude.toFixed(6)}, ${report.location.longitude.toFixed(6)}`}
        />
        <DetailRow
          icon="clock"
          label="Detected"
          value={new Date(report.timestamp).toLocaleString('en-IN')}
        />
      </View>

      {/* Report Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Report to BBMP</Text>

        <TouchableOpacity style={styles.actionButton} onPress={handleWhatsApp}>
          <MaterialCommunityIcons name="whatsapp" size={24} color="#25D366" />
          <View style={styles.actionContent}>
            <Text style={styles.actionTitle}>WhatsApp BBMP</Text>
            <Text style={styles.actionSubtitle}>Send complaint via WhatsApp</Text>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={24} color={Colors.textSecondary} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton} onPress={handleEmail}>
          <MaterialCommunityIcons name="email" size={24} color={Colors.primary} />
          <View style={styles.actionContent}>
            <Text style={styles.actionTitle}>Email BBMP</Text>
            <Text style={styles.actionSubtitle}>Send formal complaint email</Text>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={24} color={Colors.textSecondary} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton} onPress={handlePortal}>
          <MaterialCommunityIcons name="web" size={24} color={Colors.accent} />
          <View style={styles.actionContent}>
            <Text style={styles.actionTitle}>BBMP Sahaaya Portal</Text>
            <Text style={styles.actionSubtitle}>File complaint on official portal</Text>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={24} color={Colors.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Complaint Preview */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Generated Complaint</Text>
        <View style={styles.complaintBox}>
          <Text style={styles.complaintText}>
            {generateComplaintText(report)}
          </Text>
        </View>
      </View>

      {/* Mark Resolved */}
      {report.status !== 'resolved' && (
        <TouchableOpacity style={styles.resolveButton} onPress={handleMarkResolved}>
          <MaterialCommunityIcons name="check-circle" size={20} color="#fff" />
          <Text style={styles.resolveText}>Mark as Resolved</Text>
        </TouchableOpacity>
      )}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

function DetailRow({
  icon,
  label,
  value,
}: {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.detailRow}>
      <MaterialCommunityIcons name={icon} size={18} color={Colors.textSecondary} />
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  errorText: {
    textAlign: 'center',
    marginTop: 100,
    fontSize: 16,
    color: Colors.textSecondary,
  },
  mapContainer: {
    height: 200,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  map: {
    flex: 1,
  },
  markerDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#fff',
  },
  statusBadge: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statusText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
  },
  confidence: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  section: {
    backgroundColor: '#fff',
    marginTop: 12,
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 0.5,
    borderBottomColor: Colors.border,
    gap: 8,
  },
  detailLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
    width: 110,
  },
  detailValue: {
    fontSize: 14,
    color: Colors.text,
    fontWeight: '600',
    flex: 1,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 0.5,
    borderBottomColor: Colors.border,
    gap: 12,
  },
  actionContent: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.text,
  },
  actionSubtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 1,
  },
  complaintBox: {
    backgroundColor: Colors.background,
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  complaintText: {
    fontSize: 12,
    color: Colors.text,
    lineHeight: 18,
    fontFamily: 'SpaceMono',
  },
  resolveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.success,
    marginHorizontal: 16,
    marginTop: 16,
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  resolveText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
