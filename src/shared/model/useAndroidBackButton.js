import { useEffect } from 'react';
// React: useEffect — локальное состояние, эффекты и мемоизация компонента
import { App } from '@capacitor/app';
// @capacitor/app: App

import { isNative } from '../config/platform';
// isNative — из platform
import { addPluginListener } from '../lib/capacitor-plugin';
// addPluginListener — из capacitor-plugin
import { runTopBackHandler } from './back-handlers';
// runTopBackHandler — из back-handlers

/**
 * Вспомогательная функция: button back android use.
 *
 * @returns {*}
 */
export function useAndroidBackButton() {
   useEffect(() => {
      if (!isNative) {
         return undefined;
      }

      return addPluginListener(App, 'backButton', (event) => {
         if (runTopBackHandler()) {
            return;
         }

         if (event?.canGoBack) {
            window.history.back();

            return;
         }

         App.exitApp();
      });
   }, []);
}
