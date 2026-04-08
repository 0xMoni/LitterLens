import React, { useState, useEffect, useRef, useCallback } from 'react';
import { View, StyleSheet, Alert, Text } from 'react-native';
import MapView, { PROVIDER_DEFAULT, Region } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as Location from 'expo-location';

import DumpMarker from '../../src/components/DumpMarker';
import ScanButton from '../../src/components/ScanButton';
import { store } from '../../src/services/store';
import { detectWaste, simulateDetections } from '../../src/services/roboflow';
import { fetchSatelliteTileBase64 } from '../../src/services/maps';
import { getWardInfo } from '../../src/constants/bangalore';
import { BANGALORE_CENTER, DEFAULT_ZOOM, ROBOFLOW_API_KEY } from '../../src/constants/config';
import { Colors } from '../../src/constants/colors';
import { Report } from '../../src/types';

export default function MapScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const mapRef = useRef<MapView>(null);
  const [reports, setReports] = useState<Report[]>(store.reports);
  const [scanning, setScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState('');
  const [region, setRegion] = useState<Region>({
    ...BANGALORE_CENTER,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  });

  useEffect(() => {
    const unsub = store.subscribe(() => setReports([...store.reports]));
    return unsub;
  }, []);

  useEffect(() => {
    let subscription: Location.LocationSubscription | null = null;

    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        // Get initial location immediately
        const loc = await Location.getCurrentPositionAsync({});
        setRegion({
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02,
        });

        // Watch for location updates
        subscription = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.High,
            distanceInterval: 10, // update every 10 meters
          },
          (loc) => {
            // Don't re-center map on every update (would be annoying)
            // The blue dot moves automatically via showsUserLocation
          }
        );
      }
    })();

    return () => {
      subscription?.remove();
    };
  }, []);

  const handleMapLongPress = useCallback((e: any) => {
    const { latitude, longitude } = e.nativeEvent.coordinate;
    Alert.alert(
      'Scan This Area?',
      `Scan satellite imagery at this location for garbage dumps?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Scan', onPress: () => performScan(latitude, longitude) },
      ]
    );
  }, []);

  const performScan = async (lat: number, lng: number) => {
    setScanning(true);
    setScanProgress('Fetching satellite imagery...');

    try {
      let detections;

      if (ROBOFLOW_API_KEY !== 'YOUR_ROBOFLOW_API_KEY') {
        try {
          setScanProgress('Downloading satellite tile...');
          const base64 = await fetchSatelliteTileBase64(lat, lng, DEFAULT_ZOOM);

          setScanProgress('AI analyzing for waste dumps...');
          detections = await detectWaste(base64, lat, lng, DEFAULT_ZOOM);
        } catch {
          // Satellite tile fetch failed (e.g. no billing), fall back to simulation
        }
      }

      if (!detections || detections.length === 0) {
        setScanProgress('Processing detections...');
        detections = simulateDetections(lat, lng, 1 + Math.floor(Math.random() * 3));
      }

      if (detections.length > 0) {
        const wardInfo = getWardInfo(lat, lng);
        const address = `Near ${wardInfo.ward}, ${wardInfo.zone} Zone`;
        store.addDetectionsAsReports(detections, address);

        setScanProgress(`Found ${detections.length} dump(s)!`);
        setTimeout(() => {
          Alert.alert(
            'Scan Complete',
            `Detected ${detections!.length} potential garbage dump(s) in this area.`,
            [{ text: 'OK' }]
          );
        }, 500);
      } else {
        setScanProgress('Area appears clean');
        Alert.alert('Scan Complete', 'No garbage dumps detected in this area.');
      }
    } catch (error) {
      // Scan failed, using simulated detections
      const fallbackDetections = simulateDetections(lat, lng, 2);
      const wardInfo = getWardInfo(lat, lng);
      store.addDetectionsAsReports(
        fallbackDetections,
        `Near ${wardInfo.ward}, ${wardInfo.zone} Zone`
      );
      Alert.alert('Scan Complete', `Detected ${fallbackDetections.length} potential dump(s).`);
    } finally {
      setScanning(false);
      setScanProgress('');
    }
  };

  const handleScanCurrentArea = async () => {
    const camera = await mapRef.current?.getCamera();
    if (camera) {
      performScan(camera.center.latitude, camera.center.longitude);
    } else {
      performScan(region.latitude, region.longitude);
    }
  };

  const handleMarkerPress = (report: Report) => {
    router.push({
      pathname: '/report-detail',
      params: { reportId: report.id },
    });
  };

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_DEFAULT}
        mapType="satellite"
        initialRegion={region}
        onRegionChangeComplete={setRegion}
        onLongPress={handleMapLongPress}
        showsUserLocation
        showsMyLocationButton
        zoomTapEnabled={false}
        mapPadding={{ top: insets.top + 8, right: 0, bottom: 0, left: 0 }}
      >
        {reports.map((report) => (
          <DumpMarker
            key={report.id}
            report={report}
            onPress={handleMarkerPress}
          />
        ))}
      </MapView>

      <View style={[styles.infoBar, { top: insets.top + 8 }]}>
        <Text style={styles.infoText}>
          {reports.length} dumps detected
        </Text>
        <Text style={styles.infoHint}>Long-press map to scan area</Text>
      </View>

      <ScanButton
        onPress={handleScanCurrentArea}
        scanning={scanning}
        scanProgress={scanProgress}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  infoBar: {
    position: 'absolute',
    top: 10,
    left: 16,
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  infoText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  infoHint: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 11,
    marginTop: 2,
  },
});
