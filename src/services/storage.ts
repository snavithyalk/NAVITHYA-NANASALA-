import { initializeApp, getApps } from 'firebase/app';
import { getAnalytics, isSupported } from 'firebase/analytics';
import {
  getFirestore,
  collection,
  getDocs,
  onSnapshot,
  setDoc,
  doc,
  deleteDoc,
  Firestore,
} from 'firebase/firestore';
import { PaymentRecord, Student, Teacher } from '../types';
import { DEFAULT_TEACHERS } from '../data/curriculum';

const firebaseConfig = {
  apiKey: 'AIzaSyAFutjDOUmLYMSnX1S1N91tt-1rgRoZuV4',
  authDomain: 'adds-8e932.firebaseapp.com',
  projectId: 'adds-8e932',
  storageBucket: 'adds-8e932.firebasestorage.app',
  messagingSenderId: '1094338811417',
  appId: '1:1094338811417:web:8c96f97f6a824a5fcafc88',
  measurementId: 'G-PSW0LN9TR1',
};

let db: Firestore | null = null;

try {
  const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
  db = getFirestore(app);
  isSupported()
    .then((supported) => {
      if (supported) {
        try {
          getAnalytics(app);
        } catch {
          // Ignore analytics errors in restricted iframes
        }
      }
    })
    .catch(() => {});
} catch {
  db = null;
}

export const STORAGE_KEYS = {
  students: 'navithya_v4_students',
  payments: 'navithya_v4_payments',
  teachers: 'navithya_v4_teachers',
  role: 'navithya_v4_role',
  ref: 'navithya_v4_ref',
} as const;

export function getDB<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function setDB<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

function sanitizeForFirestore<T>(data: T): T {
  return JSON.parse(JSON.stringify(data)) as T;
}

function getPaymentTimestamp(p: PaymentRecord): number {
  const match = String(p.id || '').match(/(\d{10,})/);
  return match ? parseInt(match[1], 10) : 0;
}

export function sortPaymentsNewestFirst(list: PaymentRecord[]): PaymentRecord[] {
  return [...list].sort((a, b) => getPaymentTimestamp(b) - getPaymentTimestamp(a));
}

export function reconcileStudentApprovals(
  students: Student[],
  payments: PaymentRecord[]
): Student[] {
  const orderedPays = sortPaymentsNewestFirst(payments);
  return students.map((stu) => {
    const ref = String(stu.refNo).trim();
    const stuPays = orderedPays.filter((p) => String(p.studentRef).trim() === ref);
    const latestResolved = stuPays.find(
      (p) => p.status === 'approved' || p.status === 'rejected'
    );
    if (latestResolved?.status === 'approved' && stu.subscriptionStatus !== 'approved') {
      return { ...stu, subscriptionStatus: 'approved' };
    }
    return stu;
  });
}

export function ensureSeedData(): void {
  localStorage.removeItem('navithya_v4_questions');
  localStorage.removeItem('navithya_v5_questions');
  localStorage.removeItem('navithya_v6_questions');
  if (!localStorage.getItem(STORAGE_KEYS.teachers)) {
    setDB<Teacher[]>(STORAGE_KEYS.teachers, DEFAULT_TEACHERS);
  }
  if (!localStorage.getItem(STORAGE_KEYS.students)) {
    setDB<Student[]>(STORAGE_KEYS.students, []);
  }
  if (!localStorage.getItem(STORAGE_KEYS.payments)) {
    setDB<PaymentRecord[]>(STORAGE_KEYS.payments, []);
  }
}

export async function fbSave(colName: string, docId: string, data: object): Promise<boolean> {
  if (!db) return false;
  try {
    await setDoc(doc(db, colName, String(docId)), sanitizeForFirestore(data));
    return true;
  } catch (err) {
    console.warn(`Firestore write failed for ${colName}/${docId}:`, err);
    return false;
  }
}

export async function fbDelete(colName: string, docId: string): Promise<void> {
  if (!db) return;
  try {
    await deleteDoc(doc(db, colName, String(docId)));
  } catch {
    // Graceful localStorage fallback
  }
}

export async function fbSyncPull(): Promise<'synced' | 'local'> {
  if (!db) return 'local';
  try {
    let nextStudents = getDB<Student[]>(STORAGE_KEYS.students, []);
    let nextPayments = getDB<PaymentRecord[]>(STORAGE_KEYS.payments, []);

    const [stuSnap, paySnap] = await Promise.all([
      getDocs(collection(db, 'students')),
      getDocs(collection(db, 'payments')),
    ]);

    if (!paySnap.empty) {
      const plist: PaymentRecord[] = [];
      paySnap.forEach((d) => plist.push(d.data() as PaymentRecord));
      nextPayments = sortPaymentsNewestFirst(plist);
      setDB(STORAGE_KEYS.payments, nextPayments);
    }

    if (!stuSnap.empty) {
      const list: Student[] = [];
      stuSnap.forEach((d) => list.push(d.data() as Student));
      nextStudents = list;
    }

    if (nextStudents.length > 0 && nextPayments.length > 0) {
      nextStudents = reconcileStudentApprovals(nextStudents, nextPayments);
      setDB(STORAGE_KEYS.students, nextStudents);
    }

    return 'synced';
  } catch {
    return 'local';
  }
}

export function subscribeToCloudSync(
  onUpdate: (students: Student[], payments: PaymentRecord[]) => void
): () => void {
  if (!db) return () => {};

  const applyLatest = (studentsOverride?: Student[], paymentsOverride?: PaymentRecord[]) => {
    const rawStudents = studentsOverride ?? getDB<Student[]>(STORAGE_KEYS.students, []);
    const rawPayments = sortPaymentsNewestFirst(
      paymentsOverride ?? getDB<PaymentRecord[]>(STORAGE_KEYS.payments, [])
    );
    const reconciled = reconcileStudentApprovals(rawStudents, rawPayments);
    setDB(STORAGE_KEYS.payments, rawPayments);
    setDB(STORAGE_KEYS.students, reconciled);
    onUpdate(reconciled, rawPayments);
  };

  const unsubStudents = onSnapshot(
    collection(db, 'students'),
    (snap) => {
      if (snap.empty) return;
      const list: Student[] = [];
      snap.forEach((d) => list.push(d.data() as Student));
      applyLatest(list, undefined);
    },
    () => {}
  );

  const unsubPayments = onSnapshot(
    collection(db, 'payments'),
    (snap) => {
      if (snap.empty) return;
      const plist: PaymentRecord[] = [];
      snap.forEach((d) => plist.push(d.data() as PaymentRecord));
      applyLatest(undefined, plist);
    },
    () => {}
  );

  return () => {
    unsubStudents();
    unsubPayments();
  };
}

export function resizeImg(file: File, maxW = 450): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const scale = Math.min(1, maxW / img.width);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        }
        resolve(canvas.toDataURL('image/jpeg', 0.72));
      };
      img.src = String(e.target?.result || '');
    };
    reader.readAsDataURL(file);
  });
}
