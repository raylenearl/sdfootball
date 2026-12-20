import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { OperationType, db, handleFirestoreError } from '../lib/firebase';
import type { CustomGameDoc, ScoreOverrideDoc } from '../utils/liveScoreSync';

const OVERRIDES_COL = 'scoreOverrides';
const CUSTOM_GAMES_COL = 'customGames';
const ADMINS_COL = 'admins';

export function subscribeScoreOverrides(
  onData: (overrides: Record<string, ScoreOverrideDoc>) => void,
  onError?: (err: unknown) => void
): () => void {
  const q = query(collection(db, OVERRIDES_COL), limit(250));
  return onSnapshot(
    q,
    (snapshot) => {
      const map: Record<string, ScoreOverrideDoc> = {};
      for (const d of snapshot.docs) {
        map[d.id] = d.data() as ScoreOverrideDoc;
      }
      onData(map);
    },
    (error) => {
      onError?.(error);
      handleFirestoreError(error, OperationType.LIST, OVERRIDES_COL);
    }
  );
}

export function subscribeCustomGames(
  onData: (games: CustomGameDoc[]) => void,
  onError?: (err: unknown) => void
): () => void {
  const q = query(collection(db, CUSTOM_GAMES_COL), limit(250));
  return onSnapshot(
    q,
    (snapshot) => {
      const list: CustomGameDoc[] = snapshot.docs.map((d) => d.data() as CustomGameDoc);
      onData(list);
    },
    (error) => {
      onError?.(error);
      handleFirestoreError(error, OperationType.LIST, CUSTOM_GAMES_COL);
    }
  );
}

export interface ScoreOverrideInput {
  gameId: string;
  status: ScoreOverrideDoc['status'];
  statusText: string;
  timeLabel: string;
  awayScore: number | null;
  homeScore: number | null;
  awayRecord: string;
  homeRecord: string;
  network: string;
  headlineNote: string;
}

function clampScore(val: number | null): number | null {
  if (val === null || Number.isNaN(val)) return null;
  return Math.max(0, Math.min(250, Math.round(val)));
}

export async function saveScoreOverride(
  input: ScoreOverrideInput,
  existsAlready: boolean,
  uid: string
): Promise<void> {
  const path = `${OVERRIDES_COL}/${input.gameId}`;
  const ref = doc(db, OVERRIDES_COL, input.gameId);

  const shared = {
    status: input.status,
    statusText: input.statusText.trim().slice(0, 100) || 'Final',
    timeLabel: input.timeLabel.trim().slice(0, 40) || 'Final',
    awayScore: clampScore(input.awayScore),
    homeScore: clampScore(input.homeScore),
    awayRecord: input.awayRecord.trim().slice(0, 40),
    homeRecord: input.homeRecord.trim().slice(0, 40),
    network: input.network.trim().slice(0, 60),
    headlineNote: input.headlineNote.trim().slice(0, 500),
    updatedBy: uid,
    updatedAt: serverTimestamp(),
  };

  try {
    if (existsAlready) {
      await updateDoc(ref, shared);
    } else {
      await setDoc(ref, {
        gameId: input.gameId,
        ...shared,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(
      error,
      existsAlready ? OperationType.UPDATE : OperationType.CREATE,
      path
    );
  }
}

export async function deleteScoreOverride(gameId: string): Promise<void> {
  const path = `${OVERRIDES_COL}/${gameId}`;
  try {
    await deleteDoc(doc(db, OVERRIDES_COL, gameId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export type CustomGameInput = Omit<CustomGameDoc, 'createdBy' | 'updatedBy' | 'createdAt' | 'updatedAt'>;

export async function saveCustomGame(
  input: CustomGameInput,
  existsAlready: boolean,
  uid: string
): Promise<void> {
  const path = `${CUSTOM_GAMES_COL}/${input.gameId}`;
  const ref = doc(db, CUSTOM_GAMES_COL, input.gameId);

  const shared = {
    league: input.league,
    isSanDiegoEvent: Boolean(input.isSanDiegoEvent),
    isNational: Boolean(input.isNational),
    eventName: input.eventName.trim().slice(0, 100),
    status: input.status,
    statusText: input.statusText.trim().slice(0, 100) || 'Upcoming',
    dateLabel: input.dateLabel.trim().slice(0, 40) || 'TBD',
    timeLabel: input.timeLabel.trim().slice(0, 40) || 'TBD',
    isoDate: input.isoDate.trim().slice(0, 40) || new Date().toISOString(),
    venueName: input.venueName.trim().slice(0, 120) || 'TBD',
    network: input.network.trim().slice(0, 60),
    headlineNote: input.headlineNote.trim().slice(0, 500),
    awayCode: input.awayCode.trim().toUpperCase().slice(0, 10) || 'AWY',
    awayName: input.awayName.trim().slice(0, 80) || 'Away Team',
    awayRecord: input.awayRecord.trim().slice(0, 40),
    awayScore: clampScore(input.awayScore),
    awayColor: input.awayColor.trim().slice(0, 16) || '#2b2c2d',
    homeCode: input.homeCode.trim().toUpperCase().slice(0, 10) || 'HME',
    homeName: input.homeName.trim().slice(0, 80) || 'Home Team',
    homeRecord: input.homeRecord.trim().slice(0, 40),
    homeScore: clampScore(input.homeScore),
    homeColor: input.homeColor.trim().slice(0, 16) || '#663333',
    updatedBy: uid,
    updatedAt: serverTimestamp(),
  };

  try {
    if (existsAlready) {
      await updateDoc(ref, shared);
    } else {
      await setDoc(ref, {
        gameId: input.gameId,
        ...shared,
        createdBy: uid,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(
      error,
      existsAlready ? OperationType.UPDATE : OperationType.CREATE,
      path
    );
  }
}

export async function deleteCustomGame(gameId: string): Promise<void> {
  const path = `${CUSTOM_GAMES_COL}/${gameId}`;
  try {
    await deleteDoc(doc(db, CUSTOM_GAMES_COL, gameId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function checkAdminAllowlist(uid: string): Promise<boolean> {
  const path = `${ADMINS_COL}/${uid}`;
  try {
    const snap = await getDoc(doc(db, ADMINS_COL, uid));
    return snap.exists();
  } catch {
    return false;
  }
}
