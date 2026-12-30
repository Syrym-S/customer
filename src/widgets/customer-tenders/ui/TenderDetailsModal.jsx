import {
    Alert,
    DialogContent,
    DialogTitle,
    Typography,
} from '@mui/material';
// MUI: Alert, DialogContent, DialogTitle, Typography — готовые элементы вёрстки
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса

import { useTendersContext } from '../model/useTendersContext';
// useTendersContext — хук с логикой этого экрана
import { useEffect, useMemo, useState } from 'react';
// React: useEffect, useMemo, useState — локальное состояние, эффекты и мемоизация
//    компонента
import { useCustomerMap } from '../../customer-map/model/useCustomerMap';
// useCustomerMap — хук с логикой этого экрана
import { LeadDetailsMap } from '../../customer-leads/ui/lead-details/LeadDetailsMap';
// LeadDetailsMap — дочерний компонент
import { DetailsSkeleton } from '../../../shared/ui/skeletons/DetailsSkeleton';
// DetailsSkeleton — дочерний компонент
import { TenderDetailsContent } from './tender-details/TenderDetailsContent';
// TenderDetailsContent — дочерний компонент
import { TenderDetailsHeader } from './tender-details/TenderDetailsHeader';
// TenderDetailsHeader — дочерний компонент
import { TenderDetailsEditActions } from './tender-details/TenderDetailsEditActions';
// TenderDetailsEditActions — дочерний компонент
import {
    buildFallbackLeadRoutePoints,
    buildLeadRoutePayload,
    decodeRoutePolyline,
    getEncodedPolylineFromRoute,
    getRoutesFromGeneratedRoute,
} from '../../customer-leads/lib/route-polyline.helpers';
// buildFallbackLeadRoutePoints, buildLeadRoutePayload, decodeRoutePolyline,
//    getEncodedPolylineFromRoute, getRoutesFromGeneratedRoute — из route-polyline.helpers
import { generateRoute } from '../../customer-leads/api/lead-route.repository';
// generateRoute — запросы к API
import {
    createTenderEditForm,
    mapTenderEditFormToApi,
} from '../model/tender-edit-form.helpers';
// createTenderEditForm, mapTenderEditFormToApi — из tender-edit-form.helpers
import { TenderDetailsActions } from './tender-details/TenderDetailsActions';
// TenderDetailsActions — дочерний компонент
import { useNavigate, useParams } from 'react-router-dom';
// react-router-dom: useNavigate, useParams — навигация и параметры маршрута
import { DialogCloseButton } from '../../../shared/ui/DialogCloseButton';
// DialogCloseButton — дочерний компонент
import { AppDialog } from '../../../shared/ui/AppDialog';
// AppDialog — дочерний компонент
import { useRetainedWhileClosing } from '../../../shared/model/useRetainedWhileClosing';
// useRetainedWhileClosing — хук с логикой этого экрана

/**
 * Возвращает ключа маршрута тендера.
 *
 * @param {*} lead
 * @returns {*}
 */
function getTenderRouteKey(lead) {
    if (!lead?.id) {
        return '';
    }

    return JSON.stringify({
        id: lead.id,
        from_location: lead.from_location || null,
        to_location: lead.to_location || null,
        waypoints: Array.isArray(lead.waypoints) ? lead.waypoints : [],
    });
}

/**
 * Модальное окно подробностей тендера.
 * @returns {JSX.Element}
 */
export function TenderDetailsModal() {
    const { t } = useTranslation();

    const navigate = useNavigate();
    const { tenderId } = useParams();

    const map = useCustomerMap();
    const {
        openTender: liveTender,
        closeTenderDetails,
        isDetailsLoading,
        detailsError,
        acceptBet,
        cancelTender,
        removeParticipant,
        startTender,
        updateTender,
        addParticipantsToTender,
    } = useTendersContext();

    const isDialogOpen = Boolean(liveTender);
    const openTender = useRetainedWhileClosing(liveTender);

    const [isEditing, setIsEditing] = useState(false);
    const [isSavingEdit, setIsSavingEdit] = useState(false);
    const [saveEditError, setSaveEditError] = useState(null);
    const [editForm, setEditForm] = useState(() => createTenderEditForm(null));

    const [route, setRoute] = useState(null);
    const [routePoints, setRoutePoints] = useState([]);
    const [isRouteLoading, setIsRouteLoading] = useState(false);

    const [actionError, setActionError] = useState('');
    const [isActionLoading, setIsActionLoading] = useState(false);

    const isRoutePlaceholder = Boolean(openTender?.isRoutePlaceholder);
    const shouldShowDetailsLoader = isRoutePlaceholder && !detailsError;

    const shouldRenderTenderDetails = !isRoutePlaceholder;

    const isTenderDetailsRoute =
        Boolean(tenderId) ||
        /\/customer\/tenders\/[^/?#]+/.test(window.location.pathname);

    const leadForMap = openTender?.lead || null;

    const tenderRouteKey = useMemo(() => {
        return getTenderRouteKey(leadForMap);
    }, [leadForMap]);

    function handleClose() {
        closeTenderDetails();
        setIsEditing(false);
        setSaveEditError(null);
        setEditForm(createTenderEditForm(null));
        setRoute(null);
        setRoutePoints([]);
        setIsRouteLoading(false);
        setActionError('');

        if (isTenderDetailsRoute) {
            navigate('/customer/tenders', { replace: true });
        }
    }

    function handleStartEdit() {
        setIsEditing(true);
    }

    function handleCancelEdit() {
        setEditForm(createTenderEditForm(openTender));
        setIsEditing(false);
        setSaveEditError(null);
    }

    function handleEditChange(eventOrName, maybeValue) {
        if (typeof eventOrName === 'string') {
            setEditForm((prevForm) => ({
                ...prevForm,
                [eventOrName]: maybeValue,
            }));

            return;
        }

        const { name, value } = eventOrName.target;

        setEditForm((prevForm) => ({
            ...prevForm,
            [name]: value,
        }));
    }

    async function handleStartTender() {
        if (!openTender?.id) {
            return;
        }

        try {
            setIsActionLoading(true);
            setActionError('');

            await startTender(openTender.id);
        } catch (error) {
            setActionError(
                error.response?.data?.message ||
                    error.message ||
                    t("tenders.manage.startFailed"),
            );
        } finally {
            setIsActionLoading(false);
        }
    }

    async function handleAcceptWinner(betIndex) {
        if (!openTender?.id) {
            return;
        }

        try {
            setIsActionLoading(true);
            setActionError('');

            await acceptBet(openTender.id, betIndex);

            return true;
        } catch (error) {
            setActionError(
                error.response?.data?.message ||
                    error.message ||
                    t("tenders.bids.chooseWinnerFailed"),
            );

            return false;
        } finally {
            setIsActionLoading(false);
        }
    }

    async function handleCancelTender() {
        if (!openTender?.id) {
            return;
        }

        try {
            setIsActionLoading(true);
            setActionError('');

            await cancelTender(openTender.id);
        } catch (error) {
            setActionError(
                error.response?.data?.message || t("tenders.manage.cancelFailed"),
            );
        } finally {
            setIsActionLoading(false);
        }
    }

    async function handleDeleteParticipant(forwarderId) {
        if (!openTender?.id || !forwarderId) {
            return;
        }

        try {
            setIsActionLoading(true);
            setActionError('');

            await removeParticipant(openTender.id, forwarderId);
        } catch (error) {
            setActionError(
                error.response?.data?.message ||
                    error.message ||
                    t("tenders.participants.removeFailed"),
            );
        } finally {
            setIsActionLoading(false);
        }
    }

    async function handleAddParticipants(forwarders) {
        if (
            !openTender?.id ||
            !Array.isArray(forwarders) ||
            forwarders.length === 0
        ) {
            return;
        }

        try {
            setIsActionLoading(true);
            setActionError('');

            await addParticipantsToTender(
                openTender.id,
                forwarders.map((forwarder) => forwarder.id),
            );
        } catch (error) {
            setActionError(
                error.response?.data?.message ||
                    error.message ||
                    t("tenders.participants.addFailed"),
            );
        } finally {
            setIsActionLoading(false);
        }
    }

    async function handleSaveEdit() {
        if (!openTender?.id || isSavingEdit) {
            return;
        }

        const payload = mapTenderEditFormToApi(editForm, openTender);

        if (Object.keys(payload).length === 0) {
            setIsEditing(false);
            setSaveEditError(null);
            return;
        }

        try {
            setIsSavingEdit(true);
            setSaveEditError(null);

            await updateTender(openTender.id, payload);

            setIsEditing(false);
        } catch (error) {
            setSaveEditError(
                error.response?.data?.message ||
                    error.message ||
                    t("tenders.manage.saveFailed"),
            );
        } finally {
            setIsSavingEdit(false);
        }
    }

    useEffect(() => {
        let isMounted = true;

        async function loadTenderRoute() {
            const lead = leadForMap;

            if (!tenderRouteKey || !lead?.id) {
                setRoute(null);
                setRoutePoints([]);
                setIsRouteLoading(false);
                return;
            }

            try {
                setIsRouteLoading(true);
                setRoute(null);
                setRoutePoints([]);

                const payload = buildLeadRoutePayload(lead);

                if (!payload) {
                    setRoute(null);
                    setRoutePoints([]);
                    return;
                }

                const generatedRoute = await generateRoute(payload);
                const routes = getRoutesFromGeneratedRoute(generatedRoute);
                const mainRoute = routes[0];

                if (!isMounted) {
                    return;
                }

                if (!mainRoute) {
                    console.warn(
                        'Маршруты аукциона не найдены в response:',
                        generatedRoute,
                    );

                    setRoute(null);
                    setRoutePoints(buildFallbackLeadRoutePoints(lead));

                    return;
                }

                const encodedPolyline = getEncodedPolylineFromRoute(mainRoute);
                const decodedPoints = decodeRoutePolyline(encodedPolyline);

                if (!decodedPoints.length) {
                    console.warn('Polyline аукциона не декодировался:', {
                        generatedRoute,
                        mainRoute,
                        encodedPolyline,
                    });

                    setRoute(null);
                    setRoutePoints(buildFallbackLeadRoutePoints(lead));

                    return;
                }

                setRoute(mainRoute);
                setRoutePoints(decodedPoints);
            } catch (error) {
                console.error('Не удалось построить маршрут аукциона:', error);

                if (!isMounted) {
                    return;
                }

                setRoute(null);
                setRoutePoints(buildFallbackLeadRoutePoints(leadForMap));
            } finally {
                if (isMounted) {
                    setIsRouteLoading(false);
                }
            }
        }

        loadTenderRoute();

        return () => {
            isMounted = false;
        };
    }, [tenderRouteKey]);

    useEffect(() => {
        if (!openTender) {
            return;
        }

        setEditForm(createTenderEditForm(openTender));
        setIsEditing(false);
        setSaveEditError(null);
    }, [openTender]);

    if (!openTender) {
        return null;
    }

    return (
        <AppDialog
            open={isDialogOpen}
            onClose={handleClose}
            fullWidth
            maxWidth="md"
            slotProps={{
                paper: {
                    sx: {
                        borderRadius: 4,
                        position: 'relative',
                        m: { xs: 1, sm: 4 },
                        width: { xs: 'calc(100% - 16px)', sm: 'calc(100% - 64px)' },
                        maxHeight: { xs: 'calc(100% - 16px)', sm: 'calc(100% - 64px)' },
                    },
                },
            }}
        >
            <DialogCloseButton
                onClick={handleClose}
                disabled={isSavingEdit || isActionLoading}
            />

            {isRoutePlaceholder ? (
                <DialogTitle sx={{ pl: 3, pr: 7, pt: 3, pb: 1.5 }}>
                    <Typography
                        sx={{
                            fontSize: {
                                xs: '18px',
                                sm: '20px',
                            },
                            fontWeight: 600,
                            lineHeight: 1.3,
                        }}
                    >
                        {t("dashboard.tenders.number", { id: openTender?.id })}
                    </Typography>

                    <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mt: 0.5 }}
                    >
                        {t("tenders.details.loading")}
                    </Typography>
                </DialogTitle>
            ) : (
                <TenderDetailsHeader tender={openTender} />
            )}

            <DialogContent
                sx={{
                    px: {
                        xs: 1.5,
                        sm: 2,
                        md: 3,
                    },
                    overflowX: 'hidden',
                }}
            >
                {saveEditError && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {saveEditError}
                    </Alert>
                )}

                {detailsError && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {detailsError}
                    </Alert>
                )}

                {actionError && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {actionError}
                    </Alert>
                )}

                {/* Вместо спиннера на пустом диалоге показываем форму секций,
                    которые сейчас появятся. */}
                {shouldShowDetailsLoader ? (
                    <DetailsSkeleton sections={4} />
                ) : (
                    shouldRenderTenderDetails && (
                        <>
                            {leadForMap && (
                                <LeadDetailsMap
                                    map={map}
                                    lead={leadForMap}
                                    route={route}
                                    routePoints={routePoints}
                                    geoPoints={[]}
                                    geoCurrentPoint={null}
                                    isRouteLoading={isRouteLoading}
                                />
                            )}

                            <TenderDetailsEditActions
                                tender={openTender}
                                isEditing={isEditing}
                                onStartEdit={handleStartEdit}
                                onCancelEdit={handleCancelEdit}
                            />

                            <TenderDetailsContent
                                tender={openTender}
                                isActionLoading={isActionLoading}
                                isParticipantsLoading={isDetailsLoading}
                                isEditing={isEditing}
                                editForm={editForm}
                                onEditChange={handleEditChange}
                                onAcceptWinner={handleAcceptWinner}
                                onDeleteParticipant={handleDeleteParticipant}
                                onAddParticipants={handleAddParticipants}
                            />
                        </>
                    )
                )}
            </DialogContent>

            {shouldRenderTenderDetails && (
                <TenderDetailsActions
                    tender={openTender}
                    isEditing={isEditing}
                    isSaving={isSavingEdit}
                    isActionLoading={isActionLoading}
                    onSave={handleSaveEdit}
                    onStartTender={handleStartTender}
                    onCancelTender={handleCancelTender}
                />
            )}
        </AppDialog>
    );
}
