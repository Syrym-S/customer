import {
   Autocomplete,
   CircularProgress,
   InputAdornment,
   TextField,
} from '@mui/material';
// MUI: Autocomplete, CircularProgress, InputAdornment, TextField — готовые элементы
//    вёрстки
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
// Иконка SearchRounded из набора MUI
import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { useEffect, useMemo, useRef, useState } from 'react';
// React: useEffect, useMemo, useRef, useState — локальное состояние, эффекты и мемоизация
//    компонента
import { useTranslation } from 'react-i18next';
// react-i18next: useTranslation — перевод подписей интерфейса

import { filterSearchHistory } from '../lib/search-history.storage';
// filterSearchHistory — из search-history.storage
import { useSearchHistory } from '../lib/useSearchHistory';
// useSearchHistory — хук с логикой этого экрана
import { HistoryOption } from './HistoryOption';
// HistoryOption — дочерний компонент

/**
 * Поле ввода истории поиска.
 *
 * @param {object} props
 * @param {string} props.bucket
 * @param {string} props.value
 * @param {Function} props.onChange
 * @param {Function} [props.onBlur]
 * @param {string} [props.label]
 * @param {string} [props.placeholder]
 * @param {string} [props.size='small']
 * @param {boolean} [props.fullWidth=false]
 * @param {boolean} [props.autoFocus=false]
 * @param {boolean} [props.isLoading=false]
 * @param {boolean} [props.showSearchIcon=true]
 * @param {boolean} [props.shrinkLabel=false]
 * @param {boolean} [props.commitOnBlur=true]
 * @param {boolean} [props.error=false]
 * @param {string} [props.helperText]
 * @param {object} [props.sx]
 * @returns {JSX.Element}
 */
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
