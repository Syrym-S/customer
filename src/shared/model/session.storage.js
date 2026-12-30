import { SecureStorage } from '@aparajita/capacitor-secure-storage';
// @aparajita/capacitor-secure-storage: SecureStorage

import { isNative } from '../config/platform';
// isNative — из platform

const STORAGE_KEY = 'customer_session';

let cachedSession = null;

/**
 * Разбирает сессии.
 *
 * @param {*} value
 * @returns {boolean|null}
 */
function parseSession(value) {
   if (!value) {
      return null;
   }

   try {
      const parsed = typeof value === 'string' ? JSON.parse(value) : value;

      return parsed && typeof parsed === 'object' ? parsed : null;
   } catch {
      return null;
   }
}

/**
 * Читает сессии локального.
 *
 * @returns {*}
 */
function readLocalSession() {
   try {
      return parseSession(window.localStorage.getItem(STORAGE_KEY));
   } catch {
      return null;
   }
}

/**
 * Записывает сессии локального.
 *
 * @param {*} session
 * @returns {void}
 */
function writeLocalSession(session) {
   try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
   } catch {
      return;
   }
}

/**
 * Удаляет сессии локального.
 *
 * @returns {void}
 */
function removeLocalSession() {
   try {
      window.localStorage.removeItem(STORAGE_KEY);
   } catch {
      return;
   }
}

/**
 * Читает сессии secure.
 *
 * @returns {Promise<*>}
 */
async function readSecureSession() {
   try {
      return parseSession(await SecureStorage.get(STORAGE_KEY, false));
   } catch {
      return null;
   }
}

/**
 * Записывает сессии secure.
 *
 * @param {*} session
 * @returns {Promise<boolean>}
 */
async function writeSecureSession(session) {
   try {
      await SecureStorage.set(STORAGE_KEY, JSON.stringify(session));

      return true;
   } catch {
      return false;
   }
}

/**
 * Удаляет сессии secure.
 *
 * @returns {Promise<void>}
 */
async function removeSecureSession() {
   try {
      await SecureStorage.remove(STORAGE_KEY);
   } catch {
      return;
   }
}

/**
 * Читает sync сессии сохранённого.
 *
 * @returns {*}
 */
export function readStoredSessionSync() {
   if (isNative) {
      return null;
   }

   cachedSession = readLocalSession();

   return cachedSession;
}

export async function loadStoredSession() {
   if (!isNative) {
      return readStoredSessionSync();
   }

   let session = await readSecureSession();

   if (!session) {
      const legacySession = readLocalSession();

      if (legacySession && (await writeSecureSession(legacySession))) {
         removeLocalSession();
         session = legacySession;
      }
   }

   cachedSession = session;

   return session;
}

/**
 * Записывает сессии сохранённого.
 *
 * @param {*} session
 * @returns {void}
 */
export function writeStoredSession(session) {
   cachedSession = session;

   if (!isNative) {
      writeLocalSession(session);

      return;
   }

   void writeSecureSession(session);
}

/**
 * Удаляет сессии сохранённого.
 *
 * @returns {void}
 */
export function removeStoredSession() {
   cachedSession = null;

   if (!isNative) {
      removeLocalSession();

      return;
   }

   void removeSecureSession();
   removeLocalSession();
}

/**
 * Возвращает сессии cached.
 *
 * @returns {*}
 */
export function getCachedSession() {
   return cachedSession;
}
