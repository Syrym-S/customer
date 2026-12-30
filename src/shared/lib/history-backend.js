import { Preferences } from '@capacitor/preferences';
// @capacitor/preferences: Preferences

import { isNative } from '../config/platform';
// isNative — из platform

const nativeCache = new Map();

/**
 * Читает локального.
 *
 * @param {string} key
 * @returns {*}
 */
function readLocal(key) {
   try {
      return window.localStorage.getItem(key);
   } catch {
      return null;
   }
}

/**
 * Записывает локального.
 *
 * @param {string} key
 * @param {*} value
 * @returns {void}
 */
function writeLocal(key, value) {
   try {
      window.localStorage.setItem(key, value);
   } catch {
      return;
   }
}

/**
 * Удаляет локального.
 *
 * @param {string} key
 * @returns {void}
 */
function removeLocal(key) {
   try {
      window.localStorage.removeItem(key);
   } catch {
      return;
   }
}

/**
 * Читает native.
 *
 * @param {string} key
 * @returns {Promise<*>}
 */
async function readNative(key) {
   try {
      const { value } = await Preferences.get({ key });

      return value ?? null;
   } catch {
      return null;
   }
}

/**
 * Записывает native.
 *
 * @param {string} key
 * @param {*} value
 * @returns {Promise<boolean>}
 */
async function writeNative(key, value) {
   try {
      await Preferences.set({ key, value });

      return true;
   } catch {
      return false;
   }
}

/**
 * Удаляет native.
 *
 * @param {string} key
 * @returns {Promise<void>}
 */
async function removeNative(key) {
   try {
      await Preferences.remove({ key });
   } catch {
      return;
   }
}

/**
 * Читает raw истории.
 *
 * @param {string} key
 * @returns {*}
 */
export function readHistoryRaw(key) {
   if (!isNative) {
      return readLocal(key);
   }

   return nativeCache.has(key) ? nativeCache.get(key) : null;
}

/**
 * Записывает raw истории.
 *
 * @param {string} key
 * @param {*} value
 * @returns {void}
 */
export function writeHistoryRaw(key, value) {
   if (!isNative) {
      writeLocal(key, value);

      return;
   }

   nativeCache.set(key, value);
   void writeNative(key, value);
}

/**
 * Удаляет raw истории.
 *
 * @param {string} key
 * @returns {void}
 */
export function removeHistoryRaw(key) {
   if (!isNative) {
      removeLocal(key);

      return;
   }

   nativeCache.delete(key);
   void removeNative(key);
}

export async function loadHistoryRaw(key) {
   if (!isNative) {
      return;
   }

   let value = await readNative(key);

   if (value === null) {
      const legacyValue = readLocal(key);

      if (legacyValue !== null && (await writeNative(key, legacyValue))) {
         removeLocal(key);
         value = legacyValue;
      }
   }

   if (value === null) {
      nativeCache.delete(key);

      return;
   }

   nativeCache.set(key, value);
}
