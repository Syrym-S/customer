import { Preferences } from '@capacitor/preferences';

import { isNative } from '../config/platform';

const nativeCache = new Map();

function readLocal(key) {
   try {
      return window.localStorage.getItem(key);
   } catch {
      return null;
   }
}

function writeLocal(key, value) {
   try {
      window.localStorage.setItem(key, value);
   } catch {
      return;
   }
}

function removeLocal(key) {
   try {
      window.localStorage.removeItem(key);
   } catch {
      return;
   }
}

async function readNative(key) {
   try {
      const { value } = await Preferences.get({ key });

      return value ?? null;
   } catch {
      return null;
   }
}

async function writeNative(key, value) {
   try {
      await Preferences.set({ key, value });

      return true;
   } catch {
      return false;
   }
}

async function removeNative(key) {
   try {
      await Preferences.remove({ key });
   } catch {
      return;
   }
}

export function readHistoryRaw(key) {
   if (!isNative) {
      return readLocal(key);
   }

   return nativeCache.has(key) ? nativeCache.get(key) : null;
}

export function writeHistoryRaw(key, value) {
   if (!isNative) {
      writeLocal(key, value);

      return;
   }

   nativeCache.set(key, value);
   void writeNative(key, value);
}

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
