import { Report, Detection } from '../types';
import { DEMO_DUMP_LOCATIONS, getWardInfo } from '../constants/bangalore';
import { generateId } from '../utils/coordinates';

// Simple in-memory store (works even without Firebase)
class AppStore {
  reports: Report[] = [];
  listeners: Set<() => void> = new Set();

  constructor() {
    this.seedDemoData();
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify() {
    this.listeners.forEach((l) => l());
  }

  seedDemoData() {
    this.reports = DEMO_DUMP_LOCATIONS.map((loc) => ({
      id: loc.id,
      location: { latitude: loc.latitude, longitude: loc.longitude },
      address: loc.address,
      wasteType: loc.wasteType,
      confidence: loc.confidence,
      status: Math.random() > 0.5 ? 'reported' : 'detected',
      timestamp: Date.now() - Math.floor(Math.random() * 7 * 24 * 60 * 60 * 1000),
      bbmpZone: loc.zone,
      ward: loc.ward,
      estimatedArea: loc.estimatedArea,
    }));
    this.notify();
  }

  addReport(report: Omit<Report, 'id'>): Report {
    const newReport: Report = { ...report, id: generateId() };
    this.reports = [newReport, ...this.reports];
    this.notify();
    return newReport;
  }

  addDetectionsAsReports(detections: Detection[], address: string): Report[] {
    const newReports = detections.map((d) => {
      const wardInfo = getWardInfo(d.latitude, d.longitude);
      const report: Report = {
        id: generateId(),
        location: { latitude: d.latitude, longitude: d.longitude },
        address,
        wasteType: d.wasteType,
        confidence: d.confidence,
        status: 'detected',
        timestamp: Date.now(),
        bbmpZone: wardInfo.zone,
        ward: wardInfo.ward,
        estimatedArea: Math.round(d.boundingBox.width * d.boundingBox.height * 0.5),
      };
      return report;
    });

    this.reports = [...newReports, ...this.reports];
    this.notify();
    return newReports;
  }

  updateStatus(reportId: string, status: Report['status']) {
    this.reports = this.reports.map((r) =>
      r.id === reportId ? { ...r, status } : r
    );
    this.notify();
  }

  getStats() {
    const total = this.reports.length;
    const detected = this.reports.filter((r) => r.status === 'detected').length;
    const reported = this.reports.filter((r) => r.status === 'reported').length;
    const resolved = this.reports.filter((r) => r.status === 'resolved').length;
    const totalArea = this.reports.reduce((sum, r) => sum + (r.estimatedArea || 0), 0);
    const estimatedTons = Math.round(totalArea * 0.015); // rough density estimate

    return { total, detected, reported, resolved, totalArea, estimatedTons };
  }
}

export const store = new AppStore();
