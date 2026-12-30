import { useEffect, useMemo, useState } from 'react';
// React: useEffect, useMemo, useState — локальное состояние, эффекты и мемоизация
//    компонента
import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { useTranslation } from 'react-i18next';
// react-i18next: useTranslation — перевод подписей интерфейса
import { Autocomplete, CircularProgress, TextField } from '@mui/material';
// MUI: Autocomplete, CircularProgress, TextField — готовые элементы вёрстки

import { fetchPartnerContractCounterparties } from '../../api/partner-contracts.api';
// fetchPartnerContractCounterparties — запросы к API
import { normalizeCounterpartiesResponse } from '../../model/partner-contracts.helpers';
// normalizeCounterpartiesResponse — из partner-contracts.helpers
import {
   getCounterpartyId,
   getCounterpartyLabel,
} from '../../model/partner-contract-draft.helpers';
// getCounterpartyId, getCounterpartyLabel — из partner-contract-draft.helpers

const SEARCH_DELAY = 350;

/**
 * Выбор значения контрагента.
 *
 * @param {object} props
 * @param {Array} props.selectedIds
 * @param {boolean} [props.disabled]
 * @param {Function} props.onSelect
 * @returns {JSX.Element}
 */
export function CounterpartyPicker({ selectedIds, disabled, onSelect }) {
   const { t } = useTranslation();

   const [inputValue, setInputValue] = useState('');
   const [query, setQuery] = useState('');
   const [options, setOptions] = useState([]);
   const [isLoading, setIsLoading] = useState(false);
   const [error, setError] = useState('');

   useEffect(() => {
      const timeoutId = setTimeout(() => setQuery(inputValue.trim()), SEARCH_DELAY);

      return () => clearTimeout(timeoutId);
   }, [inputValue]);

   useEffect(() => {
      let isCancelled = false;

      async function loadOptions() {
         try {
            setIsLoading(true);
            setError('');

            const response = await fetchPartnerContractCounterparties({ q: query });

            if (!isCancelled) {
               setOptions(normalizeCounterpartiesResponse(response));
            }
         } catch (requestError) {
            if (!isCancelled) {
               setOptions([]);
               setError(
                  requestError.response?.data?.message ||
                     requestError.message ||
                     t('partnerContracts.counterparties.loadFailed'),
               );
            }
         } finally {
            if (!isCancelled) {
               setIsLoading(false);
            }
         }
      }

      loadOptions();

      return () => {
         isCancelled = true;
      };
   }, [query, t]);

   const availableOptions = useMemo(
      () =>
         options.filter(
            (counterparty) => !selectedIds.includes(getCounterpartyId(counterparty)),
         ),
      [options, selectedIds],
   );

   return (
      <Autocomplete
         value={null}
         blurOnSelect
         clearOnBlur
         disabled={disabled}
         options={availableOptions}
         loading={isLoading}
         filterOptions={(items) => items}
         inputValue={inputValue}
         onInputChange={(_, nextInputValue) => setInputValue(nextInputValue)}
         getOptionLabel={(option) => getCounterpartyLabel(option)}
         isOptionEqualToValue={(option, optionValue) =>
            getCounterpartyId(option) === getCounterpartyId(optionValue)
         }
         noOptionsText={t('partnerContracts.counterparties.empty')}
         loadingText={t('common.loading.list')}
         onChange={(_, newValue) => {
            if (newValue) {
               onSelect(newValue);
               setInputValue('');
            }
         }}
         renderInput={(params) => {
            const inputProps = params.InputProps || {};

            return (
               <TextField
                  {...params}
                  size="small"
                  label={t('partnerContracts.counterparties.label')}
                  placeholder={t('partnerContracts.counterparties.placeholder')}
                  error={Boolean(error)}
                  helperText={error}
                  InputProps={{
                     ...inputProps,
                     endAdornment: (
                        <>
                           {isLoading && <CircularProgress color="inherit" size={18} />}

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

CounterpartyPicker.propTypes = {
   selectedIds: PropTypes.array.isRequired,
   disabled: PropTypes.bool,
   onSelect: PropTypes.func.isRequired,
};
