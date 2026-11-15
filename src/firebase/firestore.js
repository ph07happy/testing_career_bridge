import {
  doc,
  setDoc,
  getDoc,
  getDocs,
  collection,
  query,
  where,
  orderBy,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './config';

const LOCAL_STORAGE_DB_PREFIX = 'cb_firestore_';

const getLocalCollection = (collectionName) => {
  try {
    const raw = localStorage.getItem(`${LOCAL_STORAGE_DB_PREFIX}${collectionName}`);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const saveLocalCollection = (collectionName, items) => {
  try {
    localStorage.setItem(`${LOCAL_STORAGE_DB_PREFIX}${collectionName}`, JSON.stringify(items));
  } catch (e) {
    console.warn('LocalStorage quota or serialization error:', e);
  }
};

/**
 * Creates or updates a document in a collection with a specific docId.
 */
export const setFirestoreDoc = async (collectionName, docId, data, merge = true) => {
  if (isFirebaseConfigured && db) {
    const docRef = doc(db, collectionName, docId);
    await setDoc(docRef, { ...data, updatedAt: serverTimestamp() }, { merge });
    return { id: docId, ...data };
  }

  // Local storage fallback for dev/demo mode
  const list = getLocalCollection(collectionName);
  const index = list.findIndex((item) => item.id === docId);
  const updatedData = {
    ...data,
    id: docId,
    updatedAt: new Date().toISOString()
  };

  if (index >= 0) {
    list[index] = merge ? { ...list[index], ...updatedData } : updatedData;
  } else {
    list.push({ ...updatedData, createdAt: new Date().toISOString() });
  }
  saveLocalCollection(collectionName, list);
  return updatedData;
};

/**
 * Fetches a single document by docId.
 */
export const getFirestoreDoc = async (collectionName, docId) => {
  if (isFirebaseConfigured && db) {
    const docRef = doc(db, collectionName, docId);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      return { id: snap.id, ...snap.data() };
    }
    return null;
  }

  const list = getLocalCollection(collectionName);
  const found = list.find((item) => item.id === docId);
  return found || null;
};

/**
 * Queries documents with optional filters and sorting.
 */
export const queryFirestoreDocs = async (collectionName, filters = [], orderField = null, orderDirection = 'desc') => {
  if (isFirebaseConfigured && db) {
    const colRef = collection(db, collectionName);
    const queryConstraints = [];

    filters.forEach(([field, op, val]) => {
      queryConstraints.push(where(field, op, val));
    });

    if (orderField) {
      queryConstraints.push(orderBy(orderField, orderDirection));
    }

    const q = query(colRef, ...queryConstraints);
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }

  // Local storage simulation
  let list = getLocalCollection(collectionName);

  filters.forEach(([field, op, val]) => {
    list = list.filter((item) => {
      if (op === '==') return item[field] === val;
      if (op === '!=') return item[field] !== val;
      if (op === 'array-contains') return Array.isArray(item[field]) && item[field].includes(val);
      if (op === 'in') return Array.isArray(val) && val.includes(item[field]);
      return true;
    });
  });

  if (orderField) {
    list.sort((a, b) => {
      const valA = a[orderField] || 0;
      const valB = b[orderField] || 0;
      return orderDirection === 'desc' ? (valA < valB ? 1 : -1) : (valA > valB ? 1 : -1);
    });
  }

  return list;
};

/**
 * Updates specific fields in a document.
 */
export const updateFirestoreDoc = async (collectionName, docId, updates) => {
  if (isFirebaseConfigured && db) {
    const docRef = doc(db, collectionName, docId);
    await updateDoc(docRef, { ...updates, updatedAt: serverTimestamp() });
    return true;
  }

  const list = getLocalCollection(collectionName);
  const index = list.findIndex((item) => item.id === docId);
  if (index >= 0) {
    list[index] = { ...list[index], ...updates, updatedAt: new Date().toISOString() };
    saveLocalCollection(collectionName, list);
    return true;
  }
  return false;
};

/**
 * Deletes a document.
 */
export const deleteFirestoreDoc = async (collectionName, docId) => {
  if (isFirebaseConfigured && db) {
    const docRef = doc(db, collectionName, docId);
    await deleteDoc(docRef);
    return true;
  }

  const list = getLocalCollection(collectionName);
  const filtered = list.filter((item) => item.id !== docId);
  saveLocalCollection(collectionName, filtered);
  return true;
};
