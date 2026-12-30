import { create } from 'zustand';
// zustand: create — глобальное хранилище состояния

import {
   loadStoredSession,
   readStoredSessionSync,
   removeStoredSession,
   writeStoredSession,
} from './session.storage';
// loadStoredSession, readStoredSessionSync, removeStoredSession, writeStoredSession — из
//    session.storage

const EMPTY_SESSION = {
   token: '',
   userId: null,
   restUrl: '',
   homeUrl: '',
   mode: '',
   notifws: null,
   geows: null,
};

/**
 * Приводит к единому виду url rest.
 *
 * @param {*} value
 * @returns {*}
 */
function normalizeRestUrl(value) {
   const restUrl = String(value || '').trim();

   if (!restUrl) {
      return '';
   }

   return restUrl.endsWith('/') ? restUrl : `${restUrl}/`;
}

/**
 * Приводит к единому виду полезной нагрузки сессии.
 *
 * @param {*} payload
 * @returns {object|null}
 */
export function normalizeSessionPayload(payload) {
   const data = payload?.data && typeof payload.data === 'object' ? payload.data : payload;

   if (!data || typeof data !== 'object') {
      return null;
   }

   const token = String(data.token || data.access_token || '').trim();

   if (!token) {
      return null;
   }

   return {
      token,
      userId: data.user_id ?? data.userId ?? data.notifws?.user ?? null,
      restUrl: normalizeRestUrl(data.rest_url || data.restUrl),
      homeUrl: String(data.home_url || data.homeUrl || '').trim(),
      mode: String(data.mode || '').trim(),
      notifws: data.notifws || data.notifWs || null,
      geows: data.geows || data.geoWs || null,
   };
}

/**
 * Хранилище сессии пользователя: токен, его сохранение в storage и признак истёкшей сессии.
 */
export const useSessionStore = create((set, get) => ({
   ...EMPTY_SESSION,
   ...(readStoredSessionSync() || {}),
   isSessionExpired: false,

   setSession(payload) {
      const session = normalizeSessionPayload(payload);

      if (!session) {
         return false;
      }

      writeStoredSession(session);
      set({ ...session, isSessionExpired: false });

      return true;
   },

   clearSession() {
      removeStoredSession();
      set({ ...EMPTY_SESSION });
   },

   expireSession() {
      if (!get().token) {
         return;
      }

      removeStoredSession();
      set({ ...EMPTY_SESSION, isSessionExpired: true });
   },

   acknowledgeSessionExpiry() {
      set({ isSessionExpired: false });
   },
}));

export async function hydrateSession() {
   const session = await loadStoredSession();

   if (!session?.token) {
      return false;
   }

   useSessionStore.setState({ ...session, isSessionExpired: false });

   return true;
}

/**
 * Возвращает token сессии.
 *
 * @returns {*}
 */
export function getSessionToken() {
   return useSessionStore.getState().token;
}

/**
 * Возвращает url rest сессии.
 *
 * @returns {*}
 */
export function getSessionRestUrl() {
   return useSessionStore.getState().restUrl;
}

/**
 * Возвращает url home сессии.
 *
 * @returns {*}
 */
export function getSessionHomeUrl() {
   return useSessionStore.getState().homeUrl;
}

/**
 * Возвращает идентификатора пользователя сессии.
 *
 * @returns {*}
 */
export function getSessionUserId() {
   return useSessionStore.getState().userId;
}

/**
 * Возвращает config ws notif сессии.
 *
 * @returns {*}
 */
export function getSessionNotifWsConfig() {
   return useSessionStore.getState().notifws;
}

/**
 * Возвращает config ws геотрекинга сессии.
 *
 * @returns {*}
 */
export function getSessionGeoWsConfig() {
   return useSessionStore.getState().geows;
}
