import {
    Box,
    Button,
    Checkbox,
    CircularProgress,
    FormControl,
    FormControlLabel,
    FormHelperText,
    IconButton,
    InputLabel,
    MenuItem,
    Select,
    TextField,
} from '@mui/material';
// MUI: Box, Button, Checkbox, CircularProgress, FormControl, FormControlLabel,
//    FormHelperText, IconButton, InputLabel, MenuItem, Select, TextField — готовые
//    элементы вёрстки
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
// Иконка DeleteOutlineRounded из набора MUI
import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { Controller } from 'react-hook-form';
// react-hook-form: Controller — форма и её валидация

import { CustomerMapView } from '../../../../../widgets/customer-map/ui/CustomerMapView';
// CustomerMapView — дочерний компонент
import { useCustomerMap } from '../../../../../widgets/customer-map/model/useCustomerMap';
// useCustomerMap — хук с логикой этого экрана
import { useRouteMapPicker } from '../../../model/useRouteMapPicker';
// useRouteMapPicker — хук с логикой этого экрана
import { StepSection } from '../components/StepSection';
// StepSection — дочерний компонент
import { RoutePointAutocomplete } from '../components/RoutePointAutocomplete';
// RoutePointAutocomplete — дочерний компонент
import { useEffect } from 'react';
// React: useEffect — локальное состояние, эффекты и мемоизация компонента
import { buildRouteFitBoundsKey } from '../../../lib/route-map.helpers';
// buildRouteFitBoundsKey — из route-map.helpers
import {
    buildPointScheduleFields,
    getEndAtChangeDependentField,
    getEndAtMin,
    getStartAtChangeDependentField,
    getStartAtMin,
    getTodayDateInputValue,
    hasWaypointCoordinates,
    isDateFieldDisabled,
    validateEndAtOwnStart,
    validateNotBeforeToday,
    validateStartAtChain,
} from '../../../lib/point-schedule.helpers';
// buildPointScheduleFields, getEndAtChangeDependentField, getEndAtMin,
//    getStartAtChangeDependentField, getStartAtMin, getTodayDateInputValue,
//    hasWaypointCoordinates, isDateFieldDisabled, validateEndAtOwnStart,
//    validateNotBeforeToday, validateStartAtChain — из point-schedule.helpers
import { isInternationalRoute } from '../../../lib/route-international.helpers';
// isInternationalRoute — из route-international.helpers

/**
 * Компонент шага маршрута.
 *
 * @param {object} props
 * @param {object} props.control
 * @param {object} props.errors
 * @param {object} props.form
 * @param {Function} props.setValue
 * @param {Function} props.trigger
 * @returns {JSX.Element}
 */
export function RouteStep({ control, errors, form, setValue, trigger }) {
    const { t } = useTranslation();

    const map = useCustomerMap();
    const waypoints = Array.isArray(form.waypoints) ? form.waypoints : [];
    const pointScheduleFields = buildPointScheduleFields(waypoints);

    function handleStartAtChange(fieldName, onChange) {
        return (event) => {
            onChange(event);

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

    const fromCountry = form.from_location?.country || '';
    const toCountry = form.to_location?.country || '';
    const waypointCountries = waypoints
        .map((waypoint) => waypoint.location_data?.country || '')
        .join('|');

    useEffect(() => {
        const computedIsInternational = isInternationalRoute(form);

        if (form.is_international !== computedIsInternational) {
            setValue('is_international', computedIsInternational, {
                shouldDirty: true,
                shouldValidate: true,
            });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [fromCountry, toCountry, waypointCountries]);

    const routeFitBoundsKey = buildRouteFitBoundsKey({
        routePoints,
        markers: routeMarkers,
    });

    const mapCenter = routePoints[0] || routeMarkers[0]?.position || map.center;
    const mapZoom = routePoints.length >= 2 ? 7 : map.zoom;

    return (
        <StepSection title={t("createLead.steps.route")}>
            <Box
                sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 1,
                    mb: 2,
                    flexWrap: 'wrap',
                }}
            >
                <Box
                    sx={{
                        display: 'flex',
                        gap: 1,
                        flexWrap: 'wrap',
                    }}
                >
                    <Button
                        size="small"
                        variant={
                            activeMapPoint === 'from' ? 'contained' : 'outlined'
                        }
                        onClick={() => setActiveMapPoint('from')}
                    >
                        {t("common.fields.origin")}
                    </Button>

                    {waypoints.map((_, index) => {
                        const pointKey = `waypoint-${index}`;

                        return (
                            <Button
                                key={pointKey}
                                size="small"
                                variant={
                                    activeMapPoint === pointKey
                                        ? 'contained'
                                        : 'outlined'
                                }
                                onClick={() => setActiveMapPoint(pointKey)}
                            >
                                {t("route.point", { index: index + 1 })}
                            </Button>
                        );
                    })}

                    <Button
                        size="small"
                        variant={
                            activeMapPoint === 'to' ? 'contained' : 'outlined'
                        }
                        onClick={() => setActiveMapPoint('to')}
                    >
                        {t("common.fields.destination")}
                    </Button>

                    <Button
                        size="small"
                        variant="outlined"
                        onClick={handleAddWaypoint}
                    >
                        {t("route.addWaypoint")}
                    </Button>
                </Box>

                <Button
                    size="small"
                    color="error"
                    variant="outlined"
                    onClick={handleClearRoute}
                    disabled={isClearDisabled}
                >
                    {t("route.clear")}
                </Button>
            </Box>

            <Box
                sx={{
                    height: {
                        xs: 220,
                        sm: 280,
                    },
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 3,
                    mb: 2,
                }}
            >
                <CustomerMapView
                    center={mapCenter}
                    zoom={mapZoom}
                    markers={routeMarkers}
                    routePoints={routePoints}
                    fitBoundsKey={routeFitBoundsKey}
                    borderRadius={3}
                    handleMarkerClick={map.handleMarkerClick}
                    onMapClick={handleRouteMapClick}
                    onMarkerDragEnd={handleRouteMarkerDragEnd}
                />
            </Box>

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
                <RoutePointAutocomplete
                    point="from"
                    name="fromLocation"
                    control={control}
                    rules={{
                        required: t("route.validation.originRequired"),
                        minLength: {
                            value: 3,
                            message: t("validation.min3"),
                        },
                    }}
                    label={t("common.fields.origin")}
                    error={Boolean(errors.fromLocation)}
                    helperText={errors.fromLocation?.message}
                    isPointLoading={loadingPoints.from}
                    onSelectLocation={(selectedOption) =>
                        setSelectedLocationPoint('from', selectedOption)
                    }
                    onClearPoint={clearFromPoint}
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
                            validate: validateNotBeforeToday,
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
                                disabled={isDateFieldDisabled(
                                    form,
                                    pointScheduleFields,
                                    'fromStartAt',
                                )}
                                error={Boolean(errors.fromStartAt)}
                                helperText={errors.fromStartAt?.message}
                                sx={{ flex: 1, minWidth: 160 }}
                                slotProps={{
                                    inputLabel: { shrink: true },
                                    htmlInput: {
                                        min: getTodayDateInputValue(),
                                    },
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
                                disabled={isDateFieldDisabled(
                                    form,
                                    pointScheduleFields,
                                    'fromEndAt',
                                )}
                                error={Boolean(errors.fromEndAt)}
                                helperText={errors.fromEndAt?.message}
                                sx={{ flex: 1, minWidth: 160 }}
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

                {waypoints.map((waypoint, index) => {
                    const pointKey = `waypoint-${index}`;
                    const waypointTypeError =
                        errors.waypoints?.[index]?.type;
                    const waypointLocationFieldName = `waypoints.${index}.location`;
                    const waypointLocationError =
                        errors.waypoints?.[index]?.location;
                    const waypointStartAtFieldName = `waypoints.${index}.startAt`;
                    const waypointEndAtFieldName = `waypoints.${index}.endAt`;
                    const waypointStartAtError =
                        errors.waypoints?.[index]?.startAt;
                    const waypointEndAtError =
                        errors.waypoints?.[index]?.endAt;
                    const waypointStartAtMin = getStartAtMin(
                        form,
                        pointScheduleFields,
                        waypointStartAtFieldName,
                    );
                    const waypointEndAtMin = getEndAtMin(
                        form,
                        pointScheduleFields,
                        waypointEndAtFieldName,
                    );

                    return (
                        <Box
                            key={waypoint.id || pointKey}
                            sx={{
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 1,
                                gridColumn: {
                                    xs: 'auto',
                                    sm: '1 / -1',
                                },
                            }}
                        >
                            <Box
                                sx={{
                                    display: 'flex',
                                    gap: 1,
                                    alignItems: 'flex-start',
                                }}
                            >
                                <Controller
                                    name={waypointLocationFieldName}
                                    control={control}
                                    rules={{
                                        required:
                                            t("route.pickOnMap"),
                                        validate: () =>
                                            hasWaypointCoordinates(
                                                waypoint,
                                            ) ||
                                            t("route.validation.coordinatesPoint", { index: index + 1 }),
                                    }}
                                    render={({ field }) => (
                                        <TextField
                                            {...field}
                                            label={t("route.waypointHash", { index: index + 1 })}
                                            value={waypoint.location || ''}
                                            onFocus={() =>
                                                setActiveMapPoint(pointKey)
                                            }
                                            onChange={(event) => {
                                                field.onChange(event);

                                                if (
                                                    waypoint.lat ||
                                                    waypoint.lng
                                                ) {
                                                    clearWaypointPoint(index);
                                                }
                                            }}
                                            fullWidth
                                            size="small"
                                            error={Boolean(
                                                waypointLocationError,
                                            )}
                                            helperText={
                                                waypointLocationError?.message ||
                                                (loadingPoints[pointKey]
                                                    ? t("route.addressDetecting")
                                                    : t("route.pickOnMap"))
                                            }
                                            InputProps={{
                                                endAdornment: loadingPoints[
                                                    pointKey
                                                ] ? (
                                                    <CircularProgress
                                                        color="inherit"
                                                        size={18}
                                                    />
                                                ) : null,
                                            }}
                                        />
                                    )}
                                />

                                <Button
                                    size="small"
                                    variant={
                                        activeMapPoint === pointKey
                                            ? 'contained'
                                            : 'outlined'
                                    }
                                    onClick={() => setActiveMapPoint(pointKey)}
                                    sx={{
                                        whiteSpace: 'nowrap',
                                        minHeight: 40,
                                    }}
                                >
                                    {t("route.onMap")}
                                </Button>

                                <IconButton
                                    color="error"
                                    size="small"
                                    onClick={() => handleRemoveWaypoint(index)}
                                    sx={{
                                        mt: 0.25,
                                        flexShrink: 0,
                                    }}
                                    aria-label={t("route.removeWaypoint", { index: index + 1 })}
                                    title={t("route.removeWaypoint", { index: index + 1 })}
                                >
                                    <DeleteOutlineRoundedIcon fontSize="small" />
                                </IconButton>
                            </Box>

                            <Box
                                sx={{
                                    display: 'flex',
                                    gap: 1,
                                    flexWrap: 'wrap',
                                }}
                            >
                                <Controller
                                    name={`waypoints.${index}.type`}
                                    control={control}
                                    render={({ field }) => (
                                        <FormControl
                                            size="small"
                                            fullWidth
                                            error={Boolean(waypointTypeError)}
                                            sx={{
                                                flex: 1,
                                                minWidth: 160,
                                            }}
                                        >
                                            <InputLabel
                                                id={`${pointKey}-type-label`}
                                            >
                                                {t("route.pointType")}
                                            </InputLabel>
                                            <Select
                                                {...field}
                                                labelId={`${pointKey}-type-label`}
                                                label={t("route.pointType")}
                                                value={
                                                    field.value ||
                                                    'check_passes'
                                                }
                                            >
                                                <MenuItem value="loading">
                                                    {t("enums.leadStatus.start_loading")}
                                                </MenuItem>
                                                <MenuItem value="unloading">
                                                    {t("enums.leadStatus.start_unloading")}
                                                </MenuItem>
                                                <MenuItem value="check_passes">
                                                    {t("enums.waypointType.check_passes")}
                                                </MenuItem>
                                            </Select>
                                            <FormHelperText>
                                                {waypointTypeError?.message}
                                            </FormHelperText>
                                        </FormControl>
                                    )}
                                />

                                <Controller
                                    name={waypointStartAtFieldName}
                                    control={control}
                                    rules={{
                                        required: t("route.validation.startDatePoint", { index: index + 1 }),
                                        validate: validateStartAtChain(
                                            form,
                                            pointScheduleFields,
                                            waypointStartAtFieldName,
                                        ),
                                    }}
                                    render={({ field }) => (
                                        <TextField
                                            {...field}
                                            onChange={handleStartAtChange(
                                                waypointStartAtFieldName,
                                                field.onChange,
                                            )}
                                            label={t("common.fields.startDate")}
                                            type="date"
                                            size="small"
                                            disabled={isDateFieldDisabled(
                                                form,
                                                pointScheduleFields,
                                                waypointStartAtFieldName,
                                            )}
                                            error={Boolean(
                                                waypointStartAtError,
                                            )}
                                            helperText={
                                                waypointStartAtError?.message
                                            }
                                            sx={{
                                                flex: 1,
                                                minWidth: 160,
                                            }}
                                            slotProps={{
                                                inputLabel: {
                                                    shrink: true,
                                                },
                                                htmlInput: waypointStartAtMin
                                                    ? { min: waypointStartAtMin }
                                                    : undefined,
                                            }}
                                        />
                                    )}
                                />

                                <Controller
                                    name={waypointEndAtFieldName}
                                    control={control}
                                    rules={{
                                        required: t("route.validation.endDatePoint", { index: index + 1 }),
                                        validate: validateEndAtOwnStart(
                                            form,
                                            pointScheduleFields,
                                            waypointEndAtFieldName,
                                        ),
                                    }}
                                    render={({ field }) => (
                                        <TextField
                                            {...field}
                                            onChange={handleEndAtChange(
                                                waypointEndAtFieldName,
                                                field.onChange,
                                            )}
                                            label={t("common.fields.endDate")}
                                            type="date"
                                            size="small"
                                            disabled={isDateFieldDisabled(
                                                form,
                                                pointScheduleFields,
                                                waypointEndAtFieldName,
                                            )}
                                            error={Boolean(
                                                waypointEndAtError,
                                            )}
                                            helperText={
                                                waypointEndAtError?.message
                                            }
                                            sx={{
                                                flex: 1,
                                                minWidth: 160,
                                            }}
                                            slotProps={{
                                                inputLabel: {
                                                    shrink: true,
                                                },
                                                htmlInput: waypointEndAtMin
                                                    ? { min: waypointEndAtMin }
                                                    : undefined,
                                            }}
                                        />
                                    )}
                                />
                            </Box>
                        </Box>
                    );
                })}

                <RoutePointAutocomplete
                    point="to"
                    name="toLocation"
                    control={control}
                    rules={{
                        required: t("route.validation.destinationRequired"),
                        minLength: {
                            value: 3,
                            message: t("validation.min3"),
                        },
                    }}
                    label={t("common.fields.destination")}
                    error={Boolean(errors.toLocation)}
                    helperText={errors.toLocation?.message}
                    isPointLoading={loadingPoints.to}
                    onSelectLocation={(selectedOption) =>
                        setSelectedLocationPoint('to', selectedOption)
                    }
                    onClearPoint={clearToPoint}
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
                                disabled={isDateFieldDisabled(
                                    form,
                                    pointScheduleFields,
                                    'toStartAt',
                                )}
                                error={Boolean(errors.toStartAt)}
                                helperText={errors.toStartAt?.message}
                                sx={{ flex: 1, minWidth: 160 }}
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
                                onChange={handleEndAtChange(
                                    'toEndAt',
                                    field.onChange,
                                )}
                                label={t("common.fields.endDate")}
                                type="date"
                                size="small"
                                disabled={isDateFieldDisabled(
                                    form,
                                    pointScheduleFields,
                                    'toEndAt',
                                )}
                                error={Boolean(errors.toEndAt)}
                                helperText={errors.toEndAt?.message}
                                sx={{ flex: 1, minWidth: 160 }}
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

            <Controller
                name="pass_verify"
                control={control}
                defaultValue={false}
                render={({ field }) => (
                    <FormControlLabel
                        label={t("createLead.skipVideoRecording")}
                        sx={{ mt: 1, display: 'block' }}
                        control={
                            <Checkbox
                                size="small"
                                name={field.name}
                                inputRef={field.ref}
                                checked={Boolean(field.value)}
                                onBlur={field.onBlur}
                                onChange={(event) =>
                                    field.onChange(event.target.checked)
                                }
                            />
                        }
                    />
                )}
            />

            <Controller
                name="is_international"
                control={control}
                defaultValue={false}
                render={({ field }) => (
                    <Box>
                        <FormControlLabel
                            label={t("common.fields.international")}
                            sx={{ display: 'block' }}
                            control={
                                <Checkbox
                                    size="small"
                                    name={field.name}
                                    inputRef={field.ref}
                                    checked={Boolean(field.value)}
                                    onBlur={field.onBlur}
                                    onChange={(event) =>
                                        field.onChange(event.target.checked)
                                    }
                                />
                            }
                        />
                    </Box>
                )}
            />
        </StepSection>
    );
}

RouteStep.propTypes = {
    control: PropTypes.object.isRequired,
    errors: PropTypes.object.isRequired,
    form: PropTypes.object.isRequired,
    setValue: PropTypes.func.isRequired,
    trigger: PropTypes.func.isRequired,
};
