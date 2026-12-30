import { useMemo } from 'react';
// React: useMemo — локальное состояние, эффекты и мемоизация компонента
import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import {
    alpha,
    Alert,
    Box,
    Button,
    DialogActions,
    DialogContent,
    DialogTitle,
    Skeleton,
    Typography,
} from '@mui/material';
// MUI: alpha, Alert, Box, Button, DialogActions, DialogContent, DialogTitle, Skeleton,
//    Typography — готовые элементы вёрстки
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
// Иконка ArrowForwardRounded из набора MUI
import {
    formatNotificationDate,
    getNotificationCreatedAt,
    getNotificationDescription,
    getNotificationLink,
    getNotificationTitle,
} from '../model/notifications.helpers';
// formatNotificationDate, getNotificationCreatedAt, getNotificationDescription,
//    getNotificationLink, getNotificationTitle — из notifications.helpers
import { useNavigate } from 'react-router-dom';
// react-router-dom: useNavigate — навигация и параметры маршрута
import { DialogCloseButton } from '../../../shared/ui/DialogCloseButton';
// DialogCloseButton — дочерний компонент
import { NotificationIcon } from './NotificationIcon';
// NotificationIcon — дочерний компонент
import { AppDialog } from '../../../shared/ui/AppDialog';
// AppDialog — дочерний компонент
import { openExternalLink } from '../../../shared/lib/external-link';
// openExternalLink — из external-link
import {
    NOTIFICATION_LINK_EXTERNAL,
    NOTIFICATION_LINK_IN_APP,
    NOTIFICATION_LINK_NONE,
    resolveNotificationLinkTarget,
} from '../lib/notification-link';
// NOTIFICATION_LINK_EXTERNAL, NOTIFICATION_LINK_IN_APP, NOTIFICATION_LINK_NONE,
//    resolveNotificationLinkTarget — из notification-link

/**
 * Модальное окно подробностей уведомления.
 *
 * @param {object} props
 * @param {boolean} [props.open]
 * @param {object} [props.notification]
 * @param {boolean} [props.loading]
 * @param {string} [props.error]
 * @param {Function} props.onClose
 * @returns {JSX.Element}
 */
export function NotificationDetailsModal({
    open,
    notification,
    loading,
    error,
    onClose,
}) {
    const { t } = useTranslation();

    const navigate = useNavigate();

    const linkTarget = useMemo(
        () => resolveNotificationLinkTarget(getNotificationLink(notification)),
        [notification],
    );

    function handleOpenNotificationLink() {
        if (linkTarget.kind === NOTIFICATION_LINK_IN_APP) {
            onClose?.();
            navigate(linkTarget.path);
            return;
        }

        if (linkTarget.kind === NOTIFICATION_LINK_EXTERNAL) {
            openExternalLink(linkTarget.url);
        }
    }

    return (
        <AppDialog
            open={open}
            onClose={loading ? undefined : onClose}
            fullWidth
            maxWidth='sm'
            aria-labelledby='notification-dialog-title'
            slotProps={{
                paper: {
                    sx: {
                        m: 2,
                        width: 'calc(100% - 32px)',
                        maxHeight: 'calc(100% - 32px)',
                    },
                },
            }}
        >
            <DialogTitle
                id='notification-dialog-title'
                sx={{
                    p: 3,
                    pr: 7,
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                    color: 'text.primary',
                    fontSize: 20,
                    fontWeight: 600,
                    overflowWrap: 'anywhere',
                }}
            >
                {notification
                    ? getNotificationTitle(notification)
                    : t("common.severity.notice")}
            </DialogTitle>

            <DialogCloseButton onClick={onClose} disabled={loading} />

            <DialogContent
                sx={{ p: 3, '&.MuiDialogContent-root': { pt: 3 } }}
            >
                {loading ? (
                    <Box sx={{ display: 'grid', gap: 1.5 }}>
                        <Skeleton variant='rounded' height={42} width={220} />

                        <Skeleton
                            variant='rounded'
                            height={120}
                            sx={(theme) => ({
                                borderRadius: `${theme.radius.md}px`,
                            })}
                        />
                    </Box>
                ) : error ? (
                    <Alert severity='error'>{error}</Alert>
                ) : (
                    notification && (
                        <>
                            <Box
                                sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 1.5,
                                    mb: 2,
                                }}
                            >
                                <Box
                                    sx={(theme) => ({
                                        width: 42,
                                        height: 42,
                                        borderRadius: `${theme.radius.md}px`,
                                        bgcolor: alpha(
                                            theme.palette.primary.main,
                                            0.08,
                                        ),
                                        color: 'primary.main',
                                        display: 'grid',
                                        placeItems: 'center',
                                        flexShrink: 0,
                                    })}
                                >
                                    <NotificationIcon
                                        notification={notification}
                                    />
                                </Box>

                                <Box
                                    sx={{
                                        color: 'text.primary',
                                        fontSize: 14,
                                        fontWeight: 600,
                                    }}
                                >
                                    {formatNotificationDate(
                                        getNotificationCreatedAt(notification),
                                    )}
                                </Box>
                            </Box>

                            <Typography
                                sx={(theme) => ({
                                    p: 2,
                                    borderRadius: `${theme.radius.md}px`,
                                    bgcolor: 'background.default',
                                    fontSize: 14,
                                    lineHeight: 1.8,
                                    color: 'text.secondary',
                                    whiteSpace: 'pre-wrap',
                                    overflowWrap: 'anywhere',
                                })}
                            >
                                {getNotificationDescription(notification)}
                            </Typography>
                        </>
                    )
                )}
            </DialogContent>

            <DialogActions
                sx={{
                    px: 3,
                    py: 2,
                    borderTop: '1px solid',
                    borderColor: 'divider',
                    gap: 1,
                }}
            >
                <Button onClick={onClose} disabled={loading}>
                    {t("common.actions.close")}
                </Button>

                {!loading &&
                    !error &&
                    notification &&
                    linkTarget.kind !== NOTIFICATION_LINK_NONE && (
                        <Button
                            variant='contained'
                            disableElevation
                            endIcon={<ArrowForwardRoundedIcon />}
                            onClick={handleOpenNotificationLink}
                        >
                            {t("common.actions.goTo")}
                        </Button>
                    )}
            </DialogActions>
        </AppDialog>
    );
}

NotificationDetailsModal.propTypes = {
    open: PropTypes.bool,
    notification: PropTypes.object,
    loading: PropTypes.bool,
    error: PropTypes.string,
    onClose: PropTypes.func.isRequired,
};
