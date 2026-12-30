import { Capacitor } from '@capacitor/core';
// @capacitor/core: Capacitor

/**
 * Проверяет platform native.
 *
 * @returns {*}
 */
export function isNativePlatform() {
   return Capacitor.isNativePlatform();
}

/**
 * Возвращает platform.
 *
 * @returns {*}
 */
export function getPlatform() {
   return Capacitor.getPlatform() || 'web';
}

export const isNative = isNativePlatform();
