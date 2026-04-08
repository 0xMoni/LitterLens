import { initializeApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  query,
  orderBy,
  onSnapshot,
} from 'firebase/firestore';
import { FIREBASE_CONFIG } from '../constants/config';
import { Report } from '../types';

const app = initializeApp(FIREBASE_CONFIG);
const db = getFirestore(app);

const REPORTS_COLLECTION = 'reports';

export async function saveReport(report: Omit<Report, 'id'>): Promise<string> {
  const docRef = await addDoc(collection(db, REPORTS_COLLECTION), {
    ...report,
    timestamp: report.timestamp || Date.now(),
  });
  return docRef.id;
}

export async function getAllReports(): Promise<Report[]> {
  try {
    const q = query(
      collection(db, REPORTS_COLLECTION),
      orderBy('timestamp', 'desc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Report[];
  } catch {
    return [];
  }
}

export async function updateReportStatus(
  reportId: string,
  status: Report['status']
): Promise<void> {
  await updateDoc(doc(db, REPORTS_COLLECTION, reportId), { status });
}

export function subscribeToReports(
  callback: (reports: Report[]) => void
): () => void {
  const q = query(
    collection(db, REPORTS_COLLECTION),
    orderBy('timestamp', 'desc')
  );

  return onSnapshot(q, (snapshot) => {
    const reports = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Report[];
    callback(reports);
  });
}

export { db };
