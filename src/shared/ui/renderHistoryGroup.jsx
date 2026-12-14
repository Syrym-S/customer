import { Fragment } from 'react';
import { Box, ListSubheader } from '@mui/material';
import { autocompleteClasses } from '@mui/material/Autocomplete';

export function renderHistoryGroup(params) {
   if (!params.group) {
      return <Fragment key={params.key}>{params.children}</Fragment>;
   }

   return (
      <li key={params.key}>
         <ListSubheader
            component="div"
            className={autocompleteClasses.groupLabel}
            sx={{ backgroundColor: 'background.paper', top: -8 }}
         >
            {params.group}
         </ListSubheader>

         <Box
            component="ul"
            className={autocompleteClasses.groupUl}
            sx={{
               padding: 0,
               [`& .${autocompleteClasses.option}`]: { paddingLeft: 3 },
            }}
         >
            {params.children}
         </Box>
      </li>
   );
}
