import createCache from '@emotion/cache';
// Emotion: кэш стилей (нужен для RTL)
import { prefixer } from 'stylis';
// stylis: prefixer — препроцессор CSS для Emotion
import rtlPlugin from 'stylis-plugin-rtl';
// stylis-plugin-rtl: зеркалирование стилей для RTL-языков

/**
 * Создаёт cache emotion.
 *
 * @param {*} direction
 * @returns {boolean}
 */
export function createEmotionCache(direction) {
   return direction === 'rtl'
      ? createCache({ key: 'mui-rtl', stylisPlugins: [prefixer, rtlPlugin] })
      : createCache({ key: 'mui' });
}
