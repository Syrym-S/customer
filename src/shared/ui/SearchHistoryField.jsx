import {
   Autocomplete,
   CircularProgress,
   InputAdornment,
   TextField,
} from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import PropTypes from 'prop-types';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { filterSearchHistory } from '../lib/search-history.storage';
import { useSearchHistory } from '../lib/useSearchHistory';
import { HistoryOption } from './HistoryOption';

export function SearchHistoryField({
   bucket,
   value,
   onChange,
   onBlur,
   label,
   placeholder,
   size = 'small',
   fullWidth = false,
   autoFocus = false,
   isLoading = false,
   showSearchIcon = true,
   shrinkLabel = false,
   commitOnBlur = true,
   error = false,
   helperText,
   sx,
}) {
   const { t } = useTranslation();

   const fieldRef = useRef(null);
   const [isInsideDialog, setIsInsideDialog] = useState(false);

   useEffect(() => {
      setIsInsideDialog(Boolean(fieldRef.current?.closest('[role="dialog"]')));
   }, []);

   const { history, refreshHistory, commitHistoryEntry, removeHistoryEntry } =
      useSearchHistory(bucket);

   const options = useMemo(
      () => filterSearchHistory(history, value),
      [history, value],
   );

   function handleCommit() {
      if (!commitOnBlur) {
         return;
      }

      commitHistoryEntry(value);
   }

   function handleBlur(event) {
      handleCommit();
      onBlur?.(event);
   }

   return (
      <Autocomplete
         freeSolo
         openOnFocus
         value={null}
         inputValue={value}
         options={options}
         loading={isLoading}
         size={size}
         fullWidth={fullWidth}
         sx={sx}
         slotProps={{
            popper: {
               sx: (theme) => ({
                  zIndex: isInsideDialog
                     ? theme.zIndex.modal
                     : theme.zIndex.appBar - 1,
               }),
            },
         }}
         filterOptions={(items) => items}
         getOptionLabel={(option) =>
            typeof option === 'string' ? option : ''
         }
         groupBy={() => t('common.search.recent')}
         onOpen={refreshHistory}
         onInputChange={(_, nextInputValue, reason) => {
            if (reason === 'reset') {
               return;
            }

            onChange(nextInputValue);
         }}
         onChange={(_, selectedOption) => {
            if (typeof selectedOption !== 'string') {
               return;
            }

            onChange(selectedOption);
            commitHistoryEntry(selectedOption);
         }}
         renderOption={(optionProps, option) => (
            <HistoryOption
               key={optionProps.key}
               optionProps={optionProps}
               label={option}
               onRemove={() => removeHistoryEntry(option)}
            />
         )}
         renderInput={(params) => {
            const inputSlotProps = params.slotProps?.input ?? {};

            return (
               <TextField
                  {...params}
                  ref={fieldRef}
                  label={label}
                  placeholder={placeholder}
                  autoFocus={autoFocus}
                  error={error}
                  helperText={helperText}
                  fullWidth
                  onBlur={handleBlur}
                  onKeyDown={(event) => {
                     if (event.key === 'Enter') {
                        handleCommit();
                     }
                  }}
                  slotProps={{
                     ...params.slotProps,
                     inputLabel: {
                        ...params.slotProps?.inputLabel,
                        ...(shrinkLabel && { shrink: true }),
                     },
                     input: {
                        ...inputSlotProps,
                        ...(showSearchIcon && {
                           startAdornment: (
                              <InputAdornment position="start">
                                 <SearchRoundedIcon
                                    color="action"
                                    fontSize="small"
                                 />
                              </InputAdornment>
                           ),
                        }),
                        endAdornment: (
                           <>
                              {isLoading && (
                                 <CircularProgress color="inherit" size={18} />
                              )}

                              {inputSlotProps.endAdornment}
                           </>
                        ),
                     },
                  }}
               />
            );
         }}
      />
   );
}

SearchHistoryField.propTypes = {
   bucket: PropTypes.string.isRequired,
   value: PropTypes.string.isRequired,
   onChange: PropTypes.func.isRequired,
   onBlur: PropTypes.func,
   label: PropTypes.string,
   placeholder: PropTypes.string,
   size: PropTypes.string,
   fullWidth: PropTypes.bool,
   autoFocus: PropTypes.bool,
   isLoading: PropTypes.bool,
   showSearchIcon: PropTypes.bool,
   shrinkLabel: PropTypes.bool,
   commitOnBlur: PropTypes.bool,
   error: PropTypes.bool,
   helperText: PropTypes.string,
   sx: PropTypes.object,
};
