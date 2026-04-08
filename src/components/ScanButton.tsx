import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '../constants/colors';

interface ScanButtonProps {
  onPress: () => void;
  scanning: boolean;
  scanProgress?: string;
}

export default function ScanButton({ onPress, scanning, scanProgress }: ScanButtonProps) {
  return (
    <View style={styles.container}>
      {scanning && scanProgress && (
        <View style={styles.progressBadge}>
          <Text style={styles.progressText}>{scanProgress}</Text>
        </View>
      )}
      <TouchableOpacity
        style={[styles.button, scanning && styles.buttonScanning]}
        onPress={onPress}
        disabled={scanning}
        activeOpacity={0.8}
      >
        {scanning ? (
          <ActivityIndicator color="#fff" size="small" />
        ) : (
          <MaterialCommunityIcons name="satellite-variant" size={28} color="#fff" />
        )}
        <Text style={styles.text}>
          {scanning ? 'Scanning...' : 'Scan Area'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 30,
    alignSelf: 'center',
    alignItems: 'center',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
    gap: 8,
  },
  buttonScanning: {
    backgroundColor: Colors.accent,
  },
  text: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  progressBadge: {
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 8,
  },
  progressText: {
    color: '#fff',
    fontSize: 12,
  },
});
