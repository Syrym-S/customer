import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from "react-i18next";
import {
   Autocomplete,
   Box,
   CircularProgress,
   TextField,
   Typography,
} from '@mui/material';
import PropTypes from 'prop-types';

import { searchTnvedCodes } from '../api/tnved.repository';
import {
   getTnvedHistoryEntryKey,
   pushTnvedHistoryEntry,
   readTnvedHistory,
   removeTnvedHistoryEntry,
} from '../../../shared/lib/tnved-history.storage';
import { HistoryOption } from '../../../shared/ui/HistoryOption';
import { renderHistoryGroup } from '../../../shared/ui/renderHistoryGroup';

export function TnvedCodeAutocomplete({
   value,
   onChange,
   label = null,
   error = false,
   helperText = '',
   size = 'small',
   fullWidth = true,
}) {
   const { t } = useTranslation();

   const [options, setOptions] = useState([]);
   const [search, setSearch] = useState('');
   const [isLoading, setIsLoading] = useState(false);
   const [history, setHistory] = useState(() => readTnvedHistory());

   const query = search.trim();
   const isHistoryVisible = !query && history.length > 0;

   useEffect(() => {
      if (isHistoryVisible) {
         return undefined;
      }

      let isCancelled = false;

      async function loadOptions() {
         try {
            setIsLoading(true);

            const response = await searchTnvedCodes(query);

            if (!isCancelled) {
               setOptions(response);
            }
         } finally {
            if (!isCancelled) {
               setIsLoading(false);
            }
         }
      }

      const timeoutId = window.setTimeout(loadOptions, 300);

      return () => {
         isCancelled = true;
         window.clearTimeout(timeoutId);
      };
   }, [query, isHistoryVisible]);

   function handleRemoveHistoryEntry(entry) {
      setHistory(removeTnvedHistoryEntry(entry));
   }

   const selectedOption = useMemo(() => {
      if (!value?.code) {
         return null;
      }

      return options.find((option) => option.code === value.code) || value;
   }, [value, options]);

   return (
      <Autocomplete
         openOnFocus
         options={isHistoryVisible ? history : options}
         value={selectedOption}
         loading={isLoading}
         getOptionLabel={(option) =>
            option?.code ? `${option.code} — ${option.name}` : ''
         }
         isOptionEqualToValue={(option, selected) =>
            option?.code === selected?.code
         }
         groupBy={() => (isHistoryVisible ? t("tnved.recentCodes") : '')}
         renderGroup={renderHistoryGroup}
         onOpen={() => setHistory(readTnvedHistory())}
         onInputChange={(_, nextValue, reason) => {
            if (reason === 'input') {
               setSearch(nextValue);
            }
         }}
         onChange={(_, option) => {
            if (option) {
               setHistory(
                  pushTnvedHistoryEntry({
                     code: option.code,
                     name: option.name,
                  }),
               );
            }

            onChange(option ? { code: option.code, name: option.name } : null);
         }}
         noOptionsText={t("tnved.codeNotFound")}
         renderOption={(optionProps, option) => {
            const { key, ...listItemProps } = optionProps;

            const codeLabel = (
               <Box sx={{ minWidth: 0, textAlign: 'left' }}>
                  <Typography fontWeight={600}>{option.code}</Typography>
                  <Typography fontSize={12} color="text.secondary" noWrap>
                     {option.name}
                  </Typography>
               </Box>
            );

            if (isHistoryVisible) {
               return (
                  <HistoryOption
                     key={getTnvedHistoryEntryKey(option) || key}
                     optionProps={optionProps}
                     label={codeLabel}
                     onRemove={() => handleRemoveHistoryEntry(option)}
                  />
               );
            }

            return (
               <li key={key} {...listItemProps}>
                  <Box sx={{ width: '100%', textAlign: 'left' }}>
                     <Typography fontWeight={600}>{option.code}</Typography>
                     <Typography fontSize={12} color="text.secondary">
                        {option.name}
                     </Typography>
                  </Box>
               </li>
            );
         }}
         renderInput={(params) => {
            const inputProps = params.InputProps || {};

            return (
               <TextField
                  {...params}
                  label={label ?? t("common.fields.tnvedCode")}
                  fullWidth={fullWidth}
                  size={size}
                  error={error}
                  helperText={helperText}
                  InputProps={{
                     ...inputProps,
                     endAdornment: (
                        <>
                           {isLoading && (
                              <CircularProgress color="inherit" size={18} />
                           )}

                           {inputProps.endAdornment}
                        </>
                     ),
                  }}
               />
            );
         }}
      />
   );
}

TnvedCodeAutocomplete.propTypes = {
   value: PropTypes.shape({
      code: PropTypes.string,
      name: PropTypes.string,
   }),
   onChange: PropTypes.func.isRequired,
   label: PropTypes.string,
   error: PropTypes.bool,
   helperText: PropTypes.string,
   size: PropTypes.string,
   fullWidth: PropTypes.bool,
};
