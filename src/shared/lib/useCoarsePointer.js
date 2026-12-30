import { useMediaQuery } from '@mui/material';
// MUI: useMediaQuery — готовые элементы вёрстки

/**
 * @returns {boolean}
 */
export function useCoarsePointer() {
   return useMediaQuery('(hover: none) and (pointer: coarse)');
}
