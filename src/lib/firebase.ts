import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDocFromServer,
  collection,
  setDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  deleteDoc,
  Timestamp,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { ColorCorrectionParams, ColorGradingPreset, VideoMetadata } from '../types';

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// Initialize Firestore with specific database ID from config
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Error Handling conforming to Firebase Skill Guidelines
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Initial Firestore connection test
export async function testFirestoreConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firebase client is offline or network restricted.');
      return false;
    }
    // Expected to not find 'test/connection', but server handshake is verified
    return true;
  }
}

// User Profile Database Sync
export async function syncUserProfile(user: User): Promise<void> {
  const userPath = `users/${user.uid}`;
  try {
    const userDocRef = doc(db, 'users', user.uid);
    const existing = await getDoc(userDocRef);
    if (!existing.exists()) {
      await setDoc(userDocRef, {
        userId: user.uid,
        email: user.email || '',
        displayName: user.displayName || 'Video Editor',
        photoURL: user.photoURL || '',
        defaultFps: 60,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    } else {
      await setDoc(
        userDocRef,
        {
          displayName: user.displayName || 'Video Editor',
          photoURL: user.photoURL || '',
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export interface SavedGradingProject {
  id: string;
  userId: string;
  videoName: string;
  videoDuration?: number;
  videoResolution?: string;
  nativeFps?: number;
  presetId: string;
  presetName: string;
  exposureEV: number;
  tempCorrection: number;
  tintCorrection?: number;
  contrastFactor: number;
  saturationFactor: number;
  shadowsLift: number;
  highlightsRecovery: number;
  gamma?: number;
  blackPoint?: number;
  whitePoint?: number;
  isInterpolated60Fps: boolean;
  createdAt: string;
}

// Save Project to Firestore
export async function saveGradingProjectToCloud(
  user: User,
  metadata: VideoMetadata,
  params: ColorCorrectionParams,
  preset: ColorGradingPreset,
  isInterpolated: boolean
): Promise<string> {
  const projectId = `proj_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const projectPath = `projects/${projectId}`;

  const payload = {
    id: projectId,
    userId: user.uid,
    videoName: metadata.name.slice(0, 250),
    videoDuration: metadata.duration || 0,
    videoResolution: `${metadata.width}x${metadata.height}`,
    nativeFps: metadata.originalFps || 24,
    presetId: preset.id,
    presetName: preset.name,
    exposureEV: params.exposureEV,
    tempCorrection: params.tempCorrection,
    tintCorrection: params.tintCorrection ?? 0,
    contrastFactor: params.contrastFactor,
    saturationFactor: params.saturationFactor,
    shadowsLift: params.shadowsLift,
    highlightsRecovery: params.highlightsRecovery,
    gamma: params.gamma ?? 1.0,
    blackPoint: params.blackPoint ?? 0,
    whitePoint: params.whitePoint ?? 255,
    isInterpolated60Fps: Boolean(isInterpolated),
    createdAt: new Date().toISOString(),
  };

  try {
    await setDoc(doc(db, 'projects', projectId), payload);
    return projectId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, projectPath);
  }
}

// Fetch User's Saved Projects
export async function fetchUserProjects(userId: string): Promise<SavedGradingProject[]> {
  const projectsPath = 'projects';
  try {
    const q = query(
      collection(db, projectsPath),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as SavedGradingProject);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, projectsPath);
  }
}

// Delete Project
export async function deleteUserProject(projectId: string): Promise<void> {
  const projectPath = `projects/${projectId}`;
  try {
    await deleteDoc(doc(db, 'projects', projectId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, projectPath);
  }
}
