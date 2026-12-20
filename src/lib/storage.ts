import { AppState } from "@/types/study";
import { createSeedState } from "./seedData";

const DB_NAME = "sakura-desk-ipad-db";
const DB_VERSION = 1;
const STORE_NAME = "kv";
const STATE_KEY = "app_state_v1";
const LEGACY_LOCALSTORAGE_KEYS = ["sakura-desk-hk-v1", "lavender-desk-hk-v1"];

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !("indexedDB" in window)) {
      reject(new Error("IndexedDB unavailable"));
      return;
    }
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error("Failed to open IndexedDB"));
  });
}

function normaliseState(state: AppState): AppState {
  const fixed = { ...state, settings: { ...state.settings } };
  if (fixed.settings.parentPin === "1234") {
    fixed.settings.parentPin = "10086";
  }
  return fixed;
}

function readLegacyLocalStorage(): AppState | null {
  if (typeof window === "undefined") return null;
  for (const key of LEGACY_LOCALSTORAGE_KEYS) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw) as AppState;
      if (parsed && parsed.settings && Array.isArray(parsed.tasks)) {
        const cleaned = normaliseState(parsed);
        if (key === "lavender-desk-hk-v1" && cleaned.settings.childName === "Chloe") {
          cleaned.settings.childName = "Evelyn";
        }
        return cleaned;
      }
    } catch {
      // ignore corrupted legacy data
    }
  }
  return null;
}

export async function requestPersistentStorage(): Promise<boolean> {
  if (typeof navigator === "undefined" || !navigator.storage?.persist) {
    return false;
  }
  try {
    return await navigator.storage.persist();
  } catch {
    return false;
  }
}

export async function getStorageStats(): Promise<{
  engine: "IndexedDB" | "localStorage";
  usedBytes: number;
  quotaBytes: number;
  isPersisted: boolean;
}> {
  let isPersisted = false;
  let usedBytes = 0;
  let quotaBytes = 0;
  const hasIdb = typeof window !== "undefined" && "indexedDB" in window;

  if (typeof navigator !== "undefined" && navigator.storage) {
    try {
      if (navigator.storage.persisted) {
        isPersisted = await navigator.storage.persisted();
      }
      if (navigator.storage.estimate) {
        const est = await navigator.storage.estimate();
        usedBytes = est.usage || 0;
        quotaBytes = est.quota || 0;
      }
    } catch {
      // ignore estimate errors
    }
  }

  return {
    engine: hasIdb ? "IndexedDB" : "localStorage",
    usedBytes,
    quotaBytes,
    isPersisted,
  };
}

export async function loadAppStateAsync(): Promise<AppState> {
  if (typeof window === "undefined") return createSeedState();

  try {
    const db = await openDatabase();
    const existing = await new Promise<AppState | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(STATE_KEY);
      req.onsuccess = () => resolve(req.result as AppState | undefined);
      req.onerror = () => reject(req.error);
    });
    db.close();

    if (existing && existing.settings && Array.isArray(existing.tasks)) {
      return normaliseState(existing);
    }

    // One-time migration from localStorage if present, else fresh seed
    const migrated = readLegacyLocalStorage() || createSeedState();
    await saveAppStateAsync(migrated);
    return migrated;
  } catch {
    return readLegacyLocalStorage() || createSeedState();
  }
}

export async function saveAppStateAsync(state: AppState): Promise<void> {
  if (typeof window === "undefined") return;
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(state, STATE_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
    db.close();
  } catch {
    // Fallback to localStorage if IndexedDB is blocked (e.g. private browsing)
    try {
      window.localStorage.setItem("sakura-desk-hk-v1", JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }
}

export async function resetAppStateAsync(): Promise<AppState> {
  const fresh = createSeedState();
  await saveAppStateAsync(fresh);
  return fresh;
}
