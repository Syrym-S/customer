import { useMediaQuery } from '@mui/material';

export function useCoarsePointer() {
   return useMediaQuery('(hover: none) and (pointer: coarse)');
}
