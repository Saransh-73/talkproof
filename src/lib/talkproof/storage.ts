import { DEFAULT_SETTINGS, type TalkProofSession, type UserSettings } from "./types";

const DATABASE_NAME = "talkproof-local";
const DATABASE_VERSION = 1;
const SESSION_STORE = "sessions";
const SESSION_FALLBACK_KEY = "talkproof.sessions.v1";
const SETTINGS_KEY = "talkproof.settings.v1";

let databasePromise: Promise<IDBDatabase | null> | null = null;

function openDatabase(): Promise<IDBDatabase | null> {
  if (typeof window === "undefined" || !window.indexedDB) return Promise.resolve(null);
  if (databasePromise) return databasePromise;

  databasePromise = new Promise((resolve) => {
    const request = window.indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(SESSION_STORE)) {
        database.createObjectStore(SESSION_STORE, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => resolve(null);
    request.onblocked = () => resolve(null);
  });

  return databasePromise;
}

function transactionComplete(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error("Local save failed."));
    transaction.onabort = () => reject(transaction.error ?? new Error("Local save was cancelled."));
  });
}

function requestValue<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Local history could not be read."));
  });
}

function readFallbackSessions(): TalkProofSession[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(SESSION_FALLBACK_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as TalkProofSession[]) : [];
  } catch {
    return [];
  }
}

function writeFallbackSessions(sessions: TalkProofSession[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SESSION_FALLBACK_KEY, JSON.stringify(sessions));
  } catch {
    // The browser may deny local storage; the in-memory session still works for this visit.
  }
}

export async function saveSession(session: TalkProofSession): Promise<void> {
  const database = await openDatabase();
  if (database) {
    try {
      const transaction = database.transaction(SESSION_STORE, "readwrite");
      transaction.objectStore(SESSION_STORE).put(session);
      await transactionComplete(transaction);
      return;
    } catch {
      // Continue with the small local-storage fallback when IndexedDB is unavailable.
    }
  }
  const sessions = readFallbackSessions().filter((item) => item.id !== session.id);
  writeFallbackSessions([session, ...sessions]);
}

export async function getSessions(): Promise<TalkProofSession[]> {
  const database = await openDatabase();
  if (database) {
    try {
      const transaction = database.transaction(SESSION_STORE, "readonly");
      const sessions = await requestValue(transaction.objectStore(SESSION_STORE).getAll());
      return (sessions as TalkProofSession[]).sort((left, right) =>
        right.startedAt.localeCompare(left.startedAt),
      );
    } catch {
      // Continue with the small local-storage fallback.
    }
  }
  return readFallbackSessions().sort((left, right) =>
    right.startedAt.localeCompare(left.startedAt),
  );
}

export async function getSession(id: string): Promise<TalkProofSession | null> {
  const database = await openDatabase();
  if (database) {
    try {
      const transaction = database.transaction(SESSION_STORE, "readonly");
      const result = await requestValue(transaction.objectStore(SESSION_STORE).get(id));
      return (result as TalkProofSession | undefined) ?? null;
    } catch {
      // Continue with the local-storage fallback.
    }
  }
  return readFallbackSessions().find((session) => session.id === id) ?? null;
}

export async function deleteSession(id: string): Promise<void> {
  const database = await openDatabase();
  if (database) {
    try {
      const transaction = database.transaction(SESSION_STORE, "readwrite");
      transaction.objectStore(SESSION_STORE).delete(id);
      await transactionComplete(transaction);
    } catch {
      // Keep the fallback in sync even when IndexedDB is unavailable.
    }
  }
  writeFallbackSessions(readFallbackSessions().filter((session) => session.id !== id));
}

export async function clearSessions(): Promise<void> {
  const database = await openDatabase();
  if (database) {
    try {
      const transaction = database.transaction(SESSION_STORE, "readwrite");
      transaction.objectStore(SESSION_STORE).clear();
      await transactionComplete(transaction);
    } catch {
      // Keep the fallback in sync even when IndexedDB is unavailable.
    }
  }
  writeFallbackSessions([]);
}

function isVerificationMode(value: unknown): value is UserSettings["defaultMode"] {
  return value === "general" || value === "investor" || value === "academic" || value === "custom";
}

function isVerificationDepth(value: unknown): value is UserSettings["defaultDepth"] {
  return value === "quick" || value === "deep";
}

export function readSettings(): UserSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return DEFAULT_SETTINGS;
    const record = parsed as Record<string, unknown>;
    const chunkingPreset = record["chunkingPreset"];
    const sourcesPerRound = Number(record["sourcesPerRound"]);
    const maxConcurrentVerifications = Number(record["maxConcurrentVerifications"]);
    return {
      defaultMode: isVerificationMode(record["defaultMode"])
        ? record["defaultMode"]
        : DEFAULT_SETTINGS.defaultMode,
      defaultDepth: isVerificationDepth(record["defaultDepth"])
        ? record["defaultDepth"]
        : DEFAULT_SETTINGS.defaultDepth,
      chunkingPreset:
        chunkingPreset === "fast" || chunkingPreset === "balanced" || chunkingPreset === "long-context"
          ? chunkingPreset
          : DEFAULT_SETTINGS.chunkingPreset,
      sourcesPerRound: Number.isFinite(sourcesPerRound)
        ? Math.min(15, Math.max(1, Math.round(sourcesPerRound)))
        : DEFAULT_SETTINGS.sourcesPerRound,
      maxConcurrentVerifications: Number.isFinite(maxConcurrentVerifications)
        ? Math.min(5, Math.max(1, Math.round(maxConcurrentVerifications)))
        : DEFAULT_SETTINGS.maxConcurrentVerifications,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: UserSettings): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Settings remain active for this visit even if browser storage is unavailable.
  }
}