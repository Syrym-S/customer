import {
    Autocomplete,
    Box,
    CircularProgress,
    TextField,
} from '@mui/material';
// MUI: Autocomplete, Box, CircularProgress, TextField — готовые элементы вёрстки
import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { useEffect, useRef, useState } from 'react';
// React: useEffect, useRef, useState — локальное состояние, эффекты и мемоизация
//    компонента
import { Controller } from 'react-hook-form';
// react-hook-form: Controller — форма и её валидация
import { useTranslation } from 'react-i18next';
// react-i18next: useTranslation — перевод подписей интерфейса

import { searchGeocode } from '../../../api/geocoding.api';
// searchGeocode — запросы к API
import {
    getRouteHistoryEntryKey,
    readRouteHistoryPoint,
    removeRouteHistoryEntry,
} from '../../../../../shared/lib/route-history.storage';
// getRouteHistoryEntryKey, readRouteHistoryPoint, removeRouteHistoryEntry — из
//    route-history.storage
import { HistoryOption } from '../../../../../shared/ui/HistoryOption';
// HistoryOption — дочерний компонент
import { renderHistoryGroup } from '../../../../../shared/ui/renderHistoryGroup';
// renderHistoryGroup — вспомогательная функция модуля

const MIN_SEARCH_LENGTH = 2;
const SEARCH_DEBOUNCE_MS = 300;

/**
 * Возвращает подписи варианта.
 *
 * @param {*} option
 * @returns {*}
 */
function getOptionLabel(option) {
    if (typeof option === 'string') {
        return option;
    }

    return option?.label || option?.address || '';
}

/**
 * Компонент точки маршрута.
 *
 * @param {object} props
 * @param {'from'|'to'} props.point
 * @param {string} props.name
 * @param {object} props.control
 * @param {object} [props.rules]
 * @param {string} props.label
 * @param {boolean} [props.error]
 * @param {string} [props.helperText]
 * @param {boolean} [props.isPointLoading]
 * @param {Function} props.onSelectLocation
 * @param {Function} props.onClearPoint
 * @returns {JSX.Element}
 */
export function RoutePointAutocomplete({
    point,
    name,
    control,
    rules,
    label,
    error,
    helperText,
    isPointLoading,
    onSelectLocation,
    onClearPoint,
}) {
    const { t } = useTranslation();

    const [inputValue, setInputValue] = useState('');
    const [searchOptions, setSearchOptions] = useState([]);
    const [isSearchLoading, setIsSearchLoading] = useState(false);
    const [history, setHistory] = useState([]);

    const lastSelectedLabelRef = useRef('');

    const query = inputValue.trim();
    const isHistoryVisible = query.length < MIN_SEARCH_LENGTH;
    const options = isHistoryVisible ? history : searchOptions;
    const isLoading = isSearchLoading || isPointLoading;

    useEffect(() => {
        setHistory(readRouteHistoryPoint(point));
    }, [point]);

    useEffect(() => {
        if (
            query.length < MIN_SEARCH_LENGTH ||
            query === lastSelectedLabelRef.current
        ) {
            setSearchOptions([]);
            return;
        }

        const controller = new AbortController();

        const timeoutId = setTimeout(async () => {
            try {
                setIsSearchLoading(true);

                const result = await searchGeocode(query, {
                    signal: controller.signal,
                });

                setSearchOptions(result);
            } catch (searchError) {
                if (searchError.name !== 'AbortError') {
                    console.error(searchError);
                    setSearchOptions([]);
                }
            } finally {
                setIsSearchLoading(false);
            }
        }, SEARCH_DEBOUNCE_MS);

        return () => {
            controller.abort();
            clearTimeout(timeoutId);
        };
    }, [query]);

    function handleRemoveHistoryEntry(entry) {
        setHistory(removeRouteHistoryEntry(point, entry));
    }

    function getNoOptionsText() {
        if (isHistoryVisible) {
            return t('common.search.minChars');
        }

        return t('route.addressNotFound');
    }

    return (
        <Controller
            name={name}
            control={control}
            rules={rules}
            render={({ field }) => (
                <Autocomplete
                    freeSolo
                    openOnFocus
                    value={field.value || ''}
                    inputValue={inputValue || field.value || ''}
                    options={options}
                    loading={isLoading}
                    filterOptions={(items) => items}
                    getOptionLabel={getOptionLabel}
                    groupBy={() =>
                        isHistoryVisible ? t('route.history.recent') : ''
                    }
                    renderGroup={renderHistoryGroup}
                    isOptionEqualToValue={(option, value) => {
                        if (typeof value === 'string') {
                            return (
                                option?.label === value ||
                                option?.address === value
                            );
                        }

                        return option?.address === value?.address;
                    }}
                    onOpen={() => setHistory(readRouteHistoryPoint(point))}
                    onInputChange={(_, newInputValue, reason) => {
                        if (reason === 'reset') {
                            return;
                        }

                        setInputValue(newInputValue);
                        field.onChange(newInputValue);
                        onClearPoint();
                    }}
                    onChange={(_, selectedOption) => {
                        if (
                            !selectedOption ||
                            typeof selectedOption === 'string'
                        ) {
                            return;
                        }

                        onSelectLocation(selectedOption);

                        const selectedLabel = getOptionLabel(selectedOption);

                        lastSelectedLabelRef.current = selectedLabel.trim();
                        setInputValue(selectedLabel);
                        setSearchOptions([]);
                    }}
                    noOptionsText={getNoOptionsText()}
                    loadingText={t('route.addressSearching')}
                    renderOption={(optionProps, option) => {
                        const { key, ...restOptionProps } = optionProps;
                        const optionLabel = getOptionLabel(option);

                        if (!isHistoryVisible) {
                            return (
                                <Box
                                    component="li"
                                    key={key}
                                    {...restOptionProps}
                                >
                                    {optionLabel}
                                </Box>
                            );
                        }

                        return (
                            <HistoryOption
                                key={getRouteHistoryEntryKey(option) || key}
                                optionProps={optionProps}
                                label={optionLabel}
                                onRemove={() =>
                                    handleRemoveHistoryEntry(option)
                                }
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
                                error={error}
                                helperText={helperText}
                                InputProps={{
                                    ...inputProps,
                                    endAdornment: (
                                        <>
                                            {isLoading && (
                                                <CircularProgress
                                                    color="inherit"
                                                    size={18}
                                                />
                                            )}

                                            {inputProps.endAdornment}
                                        </>
                                    ),
                                }}
                            />
                        );
                    }}
                />
            )}
        />
    );
}

RoutePointAutocomplete.propTypes = {
    point: PropTypes.oneOf(['from', 'to']).isRequired,
    name: PropTypes.string.isRequired,
    control: PropTypes.object.isRequired,
    rules: PropTypes.object,
    label: PropTypes.string.isRequired,
    error: PropTypes.bool,
    helperText: PropTypes.string,
    isPointLoading: PropTypes.bool,
    onSelectLocation: PropTypes.func.isRequired,
    onClearPoint: PropTypes.func.isRequired,
};
