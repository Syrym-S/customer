import { Autocomplete, Box, CircularProgress, TextField } from '@mui/material';
// MUI: Autocomplete, Box, CircularProgress, TextField — готовые элементы вёрстки
import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { useEffect, useState } from 'react';
// React: useEffect, useState — локальное состояние, эффекты и мемоизация компонента
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса

import {
   getRouteHistoryEntryKey,
   readRouteHistoryPoint,
   removeRouteHistoryEntry,
} from '../../../../shared/lib/route-history.storage';
// getRouteHistoryEntryKey, readRouteHistoryPoint, removeRouteHistoryEntry — из
//    route-history.storage
import { HistoryOption } from '../../../../shared/ui/HistoryOption';
// HistoryOption — дочерний компонент
import { renderHistoryGroup } from '../../../../shared/ui/renderHistoryGroup';
// renderHistoryGroup — вспомогательная функция модуля

const MIN_SEARCH_LENGTH = 2;

/**
 * Компонент маршрута.
 *
 * @param {object} props
 * @param {'from'|'to'} props.point
 * @param {string} props.label
 * @param {string} [props.value]
 * @param {string} [props.inputValue]
 * @param {Array} [props.options]
 * @param {boolean} [props.isLoading]
 * @param {Function} props.onInputChange
 * @param {Function} props.onSelect
 * @returns {JSX.Element}
 */
export function RouteAddressAutocomplete({
   point,
   label,
   value,
   inputValue,
   options,
   isLoading,
   onInputChange,
   onSelect,
}) {
   const { t } = useTranslation();

   const [history, setHistory] = useState([]);

   const query = String(inputValue ?? '').trim();
   const isHistoryVisible = query.length < MIN_SEARCH_LENGTH;
   const visibleOptions = isHistoryVisible ? history : options;

   useEffect(() => {
      setHistory(readRouteHistoryPoint(point));
   }, [point]);

   function handleRemoveHistoryEntry(entry) {
      setHistory(removeRouteHistoryEntry(point, entry));
   }

   return (
      <Autocomplete
         freeSolo
         openOnFocus
         value={value || ''}
         inputValue={inputValue || value || ''}
         options={visibleOptions}
         loading={isLoading}
         filterOptions={(items) => items}
         groupBy={() => (isHistoryVisible ? t('route.history.recent') : '')}
         renderGroup={renderHistoryGroup}
         onOpen={() => setHistory(readRouteHistoryPoint(point))}
         getOptionLabel={(option) => {
            if (typeof option === 'string') {
               return option;
            }

            return option?.label || option?.address || '';
         }}
         isOptionEqualToValue={(option, selectedValue) => {
            if (typeof selectedValue === 'string') {
               return (
                  option?.label === selectedValue ||
                  option?.address === selectedValue
               );
            }

            return option?.address === selectedValue?.address;
         }}
         onInputChange={(_, newInputValue, reason) => {
            if (reason === 'reset') {
               return;
            }

            onInputChange(newInputValue);
         }}
         onChange={(_, selectedOption) => {
            if (!selectedOption || typeof selectedOption === 'string') {
               return;
            }

            onSelect(selectedOption);
         }}
         noOptionsText={
            isHistoryVisible
               ? t("common.search.minChars")
               : t("route.addressNotFound")
         }
         loadingText={t("route.addressSearching")}
         renderOption={(optionProps, option) => {
            const optionLabel =
               typeof option === 'string'
                  ? option
                  : option?.label || option?.address || '';

            if (!isHistoryVisible) {
               const restOptionProps = { ...optionProps };

               delete restOptionProps.key;

               return (
                  <Box
                     component="li"
                     key={optionProps.key}
                     {...restOptionProps}
                  >
                     {optionLabel}
                  </Box>
               );
            }

            return (
               <HistoryOption
                  key={getRouteHistoryEntryKey(option) || optionProps.key}
                  optionProps={optionProps}
                  label={optionLabel}
                  onRemove={() => handleRemoveHistoryEntry(option)}
               />
            );
         }}
         renderInput={(params) => {
            const inputProps = params.InputProps || {};

            return (
               <TextField
                  {...params}
                  label={label}
                  fullWidth
                  size="small"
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

RouteAddressAutocomplete.propTypes = {
   point: PropTypes.oneOf(['from', 'to']).isRequired,
   label: PropTypes.string.isRequired,
   value: PropTypes.string,
   inputValue: PropTypes.string,
   options: PropTypes.array,
   isLoading: PropTypes.bool,
   onInputChange: PropTypes.func.isRequired,
   onSelect: PropTypes.func.isRequired,
};
