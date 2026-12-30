import { useEffect, useState } from 'react';
// React: useEffect, useState — локальное состояние, эффекты и мемоизация компонента
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса

import {
   Box,
   Checkbox,
   FormControlLabel,
   FormHelperText,
   TextField,
} from '@mui/material';
// MUI: Box, Checkbox, FormControlLabel, FormHelperText, TextField — готовые элементы
//    вёрстки
import { Controller } from 'react-hook-form';
// react-hook-form: Controller — форма и её валидация

import { useRouteMapPicker } from '../../../../features/create-lead/model/useRouteMapPicker';
// useRouteMapPicker — хук с логикой этого экрана
import {
   buildPointScheduleFields,
   getEndAtChangeDependentField,
   getEndAtMin,
   getStartAtChangeDependentField,
   getStartAtMin,
   validateEndAtOwnStart,
   validateStartAtChain,
} from '../../../../features/create-lead/lib/point-schedule.helpers';
// buildPointScheduleFields, getEndAtChangeDependentField, getEndAtMin,
//    getStartAtChangeDependentField, getStartAtMin, validateEndAtOwnStart,
//    validateStartAtChain — из point-schedule.helpers
import { isInternationalRoute } from '../../../../features/create-lead/lib/route-international.helpers';
// isInternationalRoute — из route-international.helpers
import { routeHistoryPoints } from '../../../../shared/lib/route-history.storage';
// routeHistoryPoints — из route-history.storage
import { useRouteAddressSearch } from './hooks/useRouteAddressSearch';
// useRouteAddressSearch — хук с логикой этого экрана
import { RoutePointButtons } from './RoutePointButtons';
// RoutePointButtons — дочерний компонент
import { LeadRouteEditorMap } from './LeadRouteEditorMap';
// LeadRouteEditorMap — дочерний компонент
import { RouteAddressAutocomplete } from './RouteAddressAutocomplete';
// RouteAddressAutocomplete — дочерний компонент
import { RouteWaypointFields } from './RouteWaypointFields';
// RouteWaypointFields — дочерний компонент
import { setValueOptions } from '../../model/lead-route-editor.helpers';
// setValueOptions — из lead-route-editor.helpers

const dateFieldSx = { flex: 1, minWidth: 160 };

/**
 * Компонент маршрута заказа.
 *
 * @param {object} props
 * @param {object} [props.form]
 * @param {object} [props.setValue]
 * @param {object} [props.control]
 * @param {object} [props.errors]
 * @param {object} [props.trigger]
 * @returns {JSX.Element}
 */
export function LeadRouteEditor({ form, setValue, control, errors, trigger }) {
   const { t } = useTranslation();

   const [fromInputValue, setFromInputValue] = useState('');
   const [toInputValue, setToInputValue] = useState('');

   const waypoints = Array.isArray(form.waypoints) ? form.waypoints : [];
   const pointScheduleFields = buildPointScheduleFields(waypoints);

   function handleStartAtChange(fieldName, onChange) {
      return (event) => {
         onChange(event);
         setValue(fieldName, event.target.value, setValueOptions);

         const dependentField = getStartAtChangeDependentField(
            pointScheduleFields,
            fieldName,
         );

         if (dependentField) {
            trigger(dependentField);
         }
      };
   }

   function handleEndAtChange(fieldName, onChange) {
      return (event) => {
         onChange(event);
         setValue(fieldName, event.target.value, setValueOptions);

         const dependentField = getEndAtChangeDependentField(
            pointScheduleFields,
            fieldName,
         );

         if (dependentField) {
            trigger(dependentField);
         }
      };
   }

   const {
      activeMapPoint,
      loadingPoints,
      routeMarkers,
      routePoints,
      isClearDisabled,
      setActiveMapPoint,
      handleRouteMapClick,
      handleRouteMarkerDragEnd,
      handleClearRoute,
      clearFromPoint,
      clearToPoint,
      clearWaypointPoint,
      handleAddWaypoint,
      handleRemoveWaypoint,
      setSelectedLocationPoint,
   } = useRouteMapPicker({
      form,
      setValue,
   });

   const {
      options: fromOptions,
      setOptions: setFromOptions,
      isLoading: isFromSearchLoading,
   } = useRouteAddressSearch({
      inputValue: fromInputValue,
      currentValue: form.fromLocation || '',
   });

   const {
      options: toOptions,
      setOptions: setToOptions,
      isLoading: isToSearchLoading,
   } = useRouteAddressSearch({
      inputValue: toInputValue,
      currentValue: form.toLocation || '',
   });

   function handleFromInputChange(value) {
      setFromInputValue(value);
      setValue('fromLocation', value, setValueOptions);
      clearFromPoint();
   }

   function handleToInputChange(value) {
      setToInputValue(value);
      setValue('toLocation', value, setValueOptions);
      clearToPoint();
   }

   function handleFromSelect(selectedOption) {
      setSelectedLocationPoint('from', selectedOption);

      setFromInputValue(selectedOption.label || selectedOption.address || '');
      setFromOptions([]);
   }

   function handleToSelect(selectedOption) {
      setSelectedLocationPoint('to', selectedOption);

      setToInputValue(selectedOption.label || selectedOption.address || '');
      setToOptions([]);
   }

   const fromCountry = form.from_location?.country || '';
   const toCountry = form.to_location?.country || '';
   const waypointCountries = waypoints
      .map((waypoint) => waypoint.location_data?.country || '')
      .join('|');

   useEffect(() => {
      const computedIsInternational = isInternationalRoute(form);

      if (form.is_international !== computedIsInternational) {
         setValue('is_international', computedIsInternational, setValueOptions);
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
   }, [fromCountry, toCountry, waypointCountries]);

   return (
      <Box>
         <RoutePointButtons
            activeMapPoint={activeMapPoint}
            waypoints={waypoints}
            isClearDisabled={isClearDisabled}
            setActiveMapPoint={setActiveMapPoint}
            handleAddWaypoint={handleAddWaypoint}
            handleClearRoute={handleClearRoute}
         />

         <LeadRouteEditorMap
            routeMarkers={routeMarkers}
            routePoints={routePoints}
            onMapClick={handleRouteMapClick}
            onMarkerDragEnd={handleRouteMarkerDragEnd}
         />

         <Box
            sx={{
               display: 'grid',
               gridTemplateColumns: {
                  xs: '1fr',
                  sm: '1fr 1fr',
               },
               gap: 2,
            }}
         >
            <RouteAddressAutocomplete
               point={routeHistoryPoints.FROM}
               label={t("common.fields.origin")}
               value={form.fromLocation || ''}
               inputValue={fromInputValue || form.fromLocation || ''}
               options={fromOptions}
               isLoading={isFromSearchLoading || loadingPoints.from}
               onInputChange={handleFromInputChange}
               onSelect={handleFromSelect}
            />

            <Box
               sx={{
                  display: 'flex',
                  gap: 1,
                  flexWrap: 'wrap',
                  gridColumn: {
                     xs: 'auto',
                     sm: '1 / -1',
                  },
               }}
            >
               <Controller
                  name="fromStartAt"
                  control={control}
                  rules={{
                     required: t("route.validation.startDateOrigin"),
                     validate: validateStartAtChain(
                        form,
                        pointScheduleFields,
                        'fromStartAt',
                     ),
                  }}
                  render={({ field }) => (
                     <TextField
                        {...field}
                        onChange={handleStartAtChange(
                           'fromStartAt',
                           field.onChange,
                        )}
                        label={t("common.fields.startDate")}
                        type="date"
                        size="small"
                        error={Boolean(errors?.fromStartAt)}
                        helperText={errors?.fromStartAt?.message}
                        sx={dateFieldSx}
                        slotProps={{
                           inputLabel: { shrink: true },
                        }}
                     />
                  )}
               />

               <Controller
                  name="fromEndAt"
                  control={control}
                  rules={{
                     required: t("route.validation.endDateOrigin"),
                     validate: validateEndAtOwnStart(
                        form,
                        pointScheduleFields,
                        'fromEndAt',
                     ),
                  }}
                  render={({ field }) => (
                     <TextField
                        {...field}
                        onChange={handleEndAtChange(
                           'fromEndAt',
                           field.onChange,
                        )}
                        label={t("common.fields.endDate")}
                        type="date"
                        size="small"
                        error={Boolean(errors?.fromEndAt)}
                        helperText={errors?.fromEndAt?.message}
                        sx={dateFieldSx}
                        slotProps={{
                           inputLabel: { shrink: true },
                           htmlInput: (() => {
                              const min = getEndAtMin(
                                 form,
                                 pointScheduleFields,
                                 'fromEndAt',
                              );

                              return min ? { min } : undefined;
                           })(),
                        }}
                     />
                  )}
               />
            </Box>

            <RouteWaypointFields
               waypoints={waypoints}
               activeMapPoint={activeMapPoint}
               loadingPoints={loadingPoints}
               setActiveMapPoint={setActiveMapPoint}
               setValue={setValue}
               clearWaypointPoint={clearWaypointPoint}
               handleRemoveWaypoint={handleRemoveWaypoint}
               control={control}
               errors={errors}
               form={form}
               pointScheduleFields={pointScheduleFields}
               trigger={trigger}
            />

            <RouteAddressAutocomplete
               point={routeHistoryPoints.TO}
               label={t("common.fields.destination")}
               value={form.toLocation || ''}
               inputValue={toInputValue || form.toLocation || ''}
               options={toOptions}
               isLoading={isToSearchLoading || loadingPoints.to}
               onInputChange={handleToInputChange}
               onSelect={handleToSelect}
            />

            <Box
               sx={{
                  display: 'flex',
                  gap: 1,
                  flexWrap: 'wrap',
                  gridColumn: {
                     xs: 'auto',
                     sm: '1 / -1',
                  },
               }}
            >
               <Controller
                  name="toStartAt"
                  control={control}
                  rules={{
                     required: t("route.validation.startDateDestination"),
                     validate: validateStartAtChain(
                        form,
                        pointScheduleFields,
                        'toStartAt',
                     ),
                  }}
                  render={({ field }) => (
                     <TextField
                        {...field}
                        onChange={handleStartAtChange(
                           'toStartAt',
                           field.onChange,
                        )}
                        label={t("common.fields.startDate")}
                        type="date"
                        size="small"
                        error={Boolean(errors?.toStartAt)}
                        helperText={errors?.toStartAt?.message}
                        sx={dateFieldSx}
                        slotProps={{
                           inputLabel: { shrink: true },
                           htmlInput: (() => {
                              const min = getStartAtMin(
                                 form,
                                 pointScheduleFields,
                                 'toStartAt',
                              );

                              return min ? { min } : undefined;
                           })(),
                        }}
                     />
                  )}
               />

               <Controller
                  name="toEndAt"
                  control={control}
                  rules={{
                     required: t("route.validation.endDateDestination"),
                     validate: validateEndAtOwnStart(
                        form,
                        pointScheduleFields,
                        'toEndAt',
                     ),
                  }}
                  render={({ field }) => (
                     <TextField
                        {...field}
                        onChange={handleEndAtChange('toEndAt', field.onChange)}
                        label={t("common.fields.endDate")}
                        type="date"
                        size="small"
                        error={Boolean(errors?.toEndAt)}
                        helperText={errors?.toEndAt?.message}
                        sx={dateFieldSx}
                        slotProps={{
                           inputLabel: { shrink: true },
                           htmlInput: (() => {
                              const min = getEndAtMin(
                                 form,
                                 pointScheduleFields,
                                 'toEndAt',
                              );

                              return min ? { min } : undefined;
                           })(),
                        }}
                     />
                  )}
               />
            </Box>
         </Box>

         <Box sx={{ mt: 1 }}>
            <FormControlLabel
               label={t("common.fields.international")}
               sx={{ display: 'block' }}
               control={
                  <Checkbox
                     size="small"
                     checked={Boolean(form.is_international)}
                     onChange={(event) =>
                        setValue(
                           'is_international',
                           event.target.checked,
                           setValueOptions,
                        )
                     }
                  />
               }
            />
         </Box>
      </Box>
   );
}
