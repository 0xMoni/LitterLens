import * as Linking from 'expo-linking';
import { Report } from '../types';
import { BBMP_WHATSAPP, BBMP_EMAIL, BBMP_HELPLINE } from '../constants/config';

function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export function generateComplaintText(report: Report): string {
  return `GARBAGE DUMP REPORT - LitterLens AI Detection

Subject: Illegal Garbage Dump Detected - ${report.ward} Ward

Location: ${report.address}
GPS Coordinates: ${report.location.latitude.toFixed(6)}, ${report.location.longitude.toFixed(6)}
BBMP Zone: ${report.bbmpZone}
Ward: ${report.ward}

Waste Type: ${report.wasteType}
Estimated Area: ~${report.estimatedArea || 'N/A'} sq meters
AI Detection Confidence: ${(report.confidence * 100).toFixed(0)}%

Detected On: ${formatDate(report.timestamp)}
Detection Method: LitterLens Satellite AI Scan

This garbage dump was automatically detected using satellite imagery analysis. Immediate cleanup action is requested.

Reported via LitterLens - AI-Powered Waste Surveillance`;
}

export function generateShortMessage(report: Report): string {
  return `Garbage dump detected at ${report.address} (${report.ward} Ward). Type: ${report.wasteType}. Area: ~${report.estimatedArea || 'N/A'} sqm. Confidence: ${(report.confidence * 100).toFixed(0)}%. Coordinates: ${report.location.latitude.toFixed(6)}, ${report.location.longitude.toFixed(6)}. Detected by LitterLens AI.`;
}

export async function reportViaWhatsApp(report: Report): Promise<void> {
  const message = encodeURIComponent(generateShortMessage(report));
  const url = `https://wa.me/${BBMP_WHATSAPP}?text=${message}`;

  const canOpen = await Linking.canOpenURL(url);
  if (canOpen) {
    await Linking.openURL(url);
  } else {
    // Fallback to regular phone
    await Linking.openURL(`tel:${BBMP_HELPLINE}`);
  }
}

export async function reportViaEmail(report: Report): Promise<void> {
  const subject = encodeURIComponent(`Garbage Dump Report - ${report.ward} Ward`);
  const body = encodeURIComponent(generateComplaintText(report));
  const url = `mailto:${BBMP_EMAIL}?subject=${subject}&body=${body}`;

  await Linking.openURL(url);
}

export async function openBBMPPortal(): Promise<void> {
  await Linking.openURL('https://bbmp.sahaaya.in/');
}

export function getStatusLabel(status: Report['status']): string {
  switch (status) {
    case 'detected': return 'Detected';
    case 'reported': return 'Reported to BBMP';
    case 'acknowledged': return 'BBMP Acknowledged';
    case 'resolved': return 'Resolved';
  }
}
