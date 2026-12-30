import { useCallback, useEffect, useMemo, useState } from 'react';
// React: useCallback, useEffect, useMemo, useState — локальное состояние, эффекты и
//    мемоизация компонента
import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса

import {
    Alert,
    Box,
    Button,
    CircularProgress,
    Drawer,
    IconButton,
    Pagination,
    Stack,
    Typography,
} from '@mui/material';
// MUI: Alert, Box, Button, CircularProgress, Drawer, IconButton, Pagination, Stack,
//    Typography — готовые элементы вёрстки

import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
// Иконка CloseRounded из набора MUI
import DoneAllRoundedIcon from '@mui/icons-material/DoneAllRounded';
// Иконка DoneAllRounded из набора MUI
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
// Иконка RefreshRounded из набора MUI

import {
    fetchCustomerNotificationsApi,
    markAllCustomerNotificationsReadApi,
} from '../api/notifications.api';
// fetchCustomerNotificationsApi, markAllCustomerNotificationsReadApi — запросы к API
import {
    getNotificationId,
    isNotificationUnread,
    normalizeNotificationsResponse,
} from '../model/notifications.helpers';
// getNotificationId, isNotificationUnread, normalizeNotificationsResponse — из
//    notifications.helpers
import { NotificationItem } from './NotificationItem';
// NotificationItem — дочерний компонент
import { NotificationState } from './NotificationState';
// NotificationState — дочерний компонент
import { notifyError } from '../../../shared/model/notifications.store';
// notifyError — глобальное состояние
import { useBackHandler } from '../../../shared/model/useBackHandler';
// useBackHandler — хук с логикой этого экрана

const PER_PAGE = 10;

/**
 * Колонка уведомлений.
 *
 * @param {object} props
 * @param {boolean} [props.open]
 * @param {Function} props.onClose
 * @param {Function} props.onOpenNotificationDetails
 * @param {Function} [props.onAllNotificationsRead]
 * @param {string|number} [props.refreshKey=0]
 * @returns {JSX.Element}
 */
export function NotificationsColumn({
    open,
    onClose,
    onOpenNotificationDetails,
    onAllNotificationsRead,
    refreshKey = 0,
}) {
    const { t } = useTranslation();

    const [notifications, setNotifications] = useState([]);
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);

    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [isMarkingAllRead, setIsMarkingAllRead] = useState(false);

    const pageCount = useMemo(
        () => Math.max(1, Math.ceil(total / PER_PAGE)),
        [total],
    );

    const hasUnreadNotifications = notifications.some(isNotificationUnread);

    const loadNotifications = useCallback(
        async ({ withLoader = true, nextPage = page } = {}) => {
            try {
                if (withLoader) {
                    setIsLoading(true);
                }

                setError('');

                const response = await fetchCustomerNotificationsApi({
                    page: nextPage,
                    perPage: PER_PAGE,
                });

                const nextNotifications =
                    normalizeNotificationsResponse(response);

                setNotifications(nextNotifications);
                setTotal(Number(response?.count || 0));
                setPage(Number(response?.page || nextPage));
            } catch (requestError) {
                setError(
                    requestError.response?.data?.message ||
                        requestError.response?.data?.error ||
                        requestError.message ||
                        t("notifications.loadFailed"),
                );
            } finally {
                if (withLoader) {
                    setIsLoading(false);
                }
            }
        },
        [page, t],
    );

    function handlePageChange(_, nextPage) {
        loadNotifications({
            nextPage,
            withLoader: true,
        });
    }

    async function handleMarkAllRead() {
        if (isMarkingAllRead || !hasUnreadNotifications) {
            return;
        }

        try {
            setIsMarkingAllRead(true);

            await markAllCustomerNotificationsReadApi();

            setNotifications((prevNotifications) =>
                prevNotifications.map((notification) => ({
                    ...notification,
                    is_viewed: true,
                })),
            );

            onAllNotificationsRead?.();
        } catch (requestError) {
            notifyError(
                requestError.response?.data?.message ||
                    requestError.response?.data?.error ||
                    requestError.message ||
                    t("notifications.markReadFailed"),
            );
        } finally {
            setIsMarkingAllRead(false);
        }
    }

    function handleRefresh() {
        loadNotifications({
            nextPage: page,
            withLoader: true,
        });
    }

    function handleOpenDetails(notification) {
        onOpenNotificationDetails(notification);
    }

    useEffect(() => {
        if (!open) {
            return;
        }

        loadNotifications({
            nextPage: page,
            withLoader: true,
        });
    }, [open, page, refreshKey, loadNotifications, t]);

    useBackHandler(open && onClose ? onClose : null);

    return (
        <Drawer
            anchor='right'
            open={open}
            onClose={onClose}
            sx={{ zIndex: 1050 }}
            slotProps={{
                backdrop: {
                    sx: {
                        top: 'calc(var(--safe-top) + 64px)',
                    },
                },
                paper: {
                    sx: {
                        width: {
                            xs: '100%',
                            sm: 460,
                        },
                        maxWidth: '100%',
                        top: 'calc(var(--safe-top) + 64px)',
                        height: 'calc(100dvh - var(--safe-top) - 64px)',
                        borderRadius: 0,
                        bgcolor: 'background.default',
                    },
                },
            }}
        >
            <Box
                sx={{
                    p: 3,
                    bgcolor: 'background.paper',
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                }}
            >
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 1,
                        flexWrap: 'wrap',
                    }}
                >
                    <Typography
                        sx={{
                            fontSize: 22,
                            fontWeight: 600,
                            color: 'text.primary',
                        }}
                    >
                        {t("notifications.all")}
                    </Typography>

                    <Stack direction='row' spacing={0.5} alignItems='center'>
                        <Button
                            size='small'
                            color='inherit'
                            onClick={handleMarkAllRead}
                            disabled={
                                isMarkingAllRead || !hasUnreadNotifications
                            }
                            startIcon={
                                isMarkingAllRead ? (
                                    <CircularProgress size={14} />
                                ) : (
                                    <DoneAllRoundedIcon fontSize='small' />
                                )
                            }
                            sx={{
                                '& .MuiButton-startIcon': {
                                    marginRight: '1px',
                                },
                            }}
                        >
                            {t("notifications.markAllRead")}
                        </Button>

                        <IconButton
                            onClick={handleRefresh}
                            disabled={isLoading}
                            aria-label={t("notifications.refresh")}
                        >
                            <RefreshRoundedIcon />
                        </IconButton>

                        <IconButton
                            onClick={onClose}
                            aria-label={t("common.actions.close")}
                        >
                            <CloseRoundedIcon />
                        </IconButton>
                    </Stack>
                </Box>

                <Typography
                    sx={{ mt: 0.5, fontSize: 13, color: 'text.secondary' }}
                >
                    {t("notifications.subtitle")}
                </Typography>
            </Box>

            <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
                {error ? (
                    <Alert severity='error' sx={{ m: 2 }}>
                        {error}
                    </Alert>
                ) : isLoading || !notifications.length ? (
                    <NotificationState loading={isLoading} />
                ) : (
                    <Box sx={{ p: 2, display: 'grid', gap: 1.5 }}>
                        {notifications.map((notification, index) => (
                            <NotificationItem
                                key={
                                    getNotificationId(notification) ||
                                    `${page}-${index}`
                                }
                                notification={notification}
                                onOpen={handleOpenDetails}
                            />
                        ))}
                    </Box>
                )}
            </Box>

            {pageCount > 1 && (
                <Box
                    sx={{
                        p: 2,
                        bgcolor: 'background.paper',
                        borderTop: '1px solid',
                        borderColor: 'divider',
                        display: 'flex',
                        justifyContent: 'center',
                    }}
                >
                    <Pagination
                        page={page}
                        count={pageCount}
                        disabled={isLoading}
                        onChange={handlePageChange}
                        color='primary'
                        shape='rounded'
                        siblingCount={0}
                    />
                </Box>
            )}
        </Drawer>
    );
}

NotificationsColumn.propTypes = {
    open: PropTypes.bool,
    onClose: PropTypes.func.isRequired,
    onOpenNotificationDetails: PropTypes.func.isRequired,
    onAllNotificationsRead: PropTypes.func,
    refreshKey: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
};
