import { Autocomplete, Box, CircularProgress, TextField } from '@mui/material';
import PropTypes from 'prop-types';
import { useEffect, useState } from 'react';
import { useTranslation } from "react-i18next";

import {
   getRouteHistoryEntryKey,
   readRouteHistoryPoint,
   removeRouteHistoryEntry,
} from '../../../../shared/lib/route-history.storage';
import { HistoryOption } from '../../../../shared/ui/HistoryOption';
import { renderHistoryGroup } from '../../../../shared/ui/renderHistoryGroup';

const MIN_SEARCH_LENGTH = 2;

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
