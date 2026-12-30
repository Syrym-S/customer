import { Browser } from '@capacitor/browser';
// @capacitor/browser: Browser

import { isNative } from '../config/platform';
// isNative — из platform
import { addPluginListener } from './capacitor-plugin';
// addPluginListener — из capacitor-plugin

/**
 * Открывает вкладки new in.
 *
 * @param {string} url
 * @returns {void}
 */
function openInNewTab(url) {
   window.open(url, '_blank', 'noopener,noreferrer');
}

/**
 * Вспомогательная функция: close браузера for wait.
 *
 * @returns {*}
 */
function waitForBrowserClose() {
   return new Promise((resolve) => {
      let remove = null;

      remove = addPluginListener(Browser, 'browserFinished', () => {
         remove?.();
         resolve(true);
      });
   });
}

export async function openExternalLink(url) {
   const target = String(url || '').trim();

   if (!target) {
      return false;
   }

   if (!isNative) {
      openInNewTab(target);

      return false;
   }

   const closed = waitForBrowserClose();

   await Browser.open({ url: target });

   return closed;
}
