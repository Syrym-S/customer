import { Box, Chip, Paper, Stack, Typography } from '@mui/material';
// MUI: Box, Chip, Paper, Stack, Typography — готовые элементы вёрстки
import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import {
    getForwarderAccount,
    getForwarderAddress,
    getForwarderBik,
    getForwarderBin,
    getForwarderCompanyName,
    getForwarderFio,
    getForwarderId,
    getForwarderIin,
    getForwarderPhone,
} from '../model/forwarders.helpers';
// getForwarderAccount, getForwarderAddress, getForwarderBik, getForwarderBin,
//    getForwarderCompanyName, getForwarderFio, getForwarderId, getForwarderIin,
//    getForwarderPhone — из forwarders.helpers
import { ForwarderInviteLink } from './ForwarderInviteLink';
// ForwarderInviteLink — дочерний компонент

/**
 * Карточка экспедитора.
 *
 * @param {object} props
 * @param {object} props.forwarder
 * @param {Function} props.onOpenDetails
 * @returns {JSX.Element}
 */
export function ForwarderCard({ forwarder, onOpenDetails }) {
    const { t } = useTranslation();

    const forwarderId = getForwarderId(forwarder);

    return (
        <Paper
            elevation={0}
            onClick={() => onOpenDetails(forwarder)}
            role="button"
            tabIndex={0}
            sx={{
                p: {
                    xs: 2,
                    sm: 3,
                },
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 3,
                cursor: 'pointer',
                transition: '0.2s ease',
                overflow: 'hidden',
                '&:hover': {
                    borderColor: 'primary.light',
                    boxShadow: '0 8px 24px rgba(33, 150, 243, 0.12)',
                },
            }}
        >
            <Stack spacing={2}>
                <Box
                    sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: {
                            xs: 'flex-start',
                            sm: 'center',
                        },
                        gap: 1.5,
                        flexDirection: {
                            xs: 'column',
                            sm: 'row',
                        },
                    }}
                >
                    <Box sx={{ minWidth: 0 }}>
                        <Typography
                            sx={{
                                fontSize: {
                                    xs: 16,
                                    sm: 18,
                                },
                                fontWeight: 600,
                                lineHeight: 1.3,
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                            }}
                            title={getForwarderCompanyName(forwarder)}
                        >
                            {getForwarderCompanyName(forwarder)}
                        </Typography>

                        <Typography
                            sx={{
                                mt: 0.5,
                                fontSize: 12,
                                color: 'text.secondary',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                            }}
                            title={forwarderId}
                        >
                            ID: {forwarderId || '—'}
                        </Typography>
                    </Box>

                    <Chip
                        label={t("common.fields.forwarder")}
                        color="primary"
                        variant="outlined"
                        size="small"
                        sx={{
                            borderRadius: 999,
                            fontWeight: 600,
                            flexShrink: 0,
                        }}
                    />
                </Box>

                <Box
                    sx={{
                        display: 'grid',
                        gridTemplateColumns: {
                            xs: '1fr',
                            sm: 'repeat(2, minmax(0, 1fr))',
                        },
                        gap: 1,
                    }}
                >
                    <InfoBadge label={t("common.fields.bin")} value={getForwarderBin(forwarder)} />

                    <InfoBadge label={t("common.fields.iin")} value={getForwarderIin(forwarder)} />

                    <InfoBadge
                        label={t("forwarders.representative")}
                        value={getForwarderFio(forwarder)}
                    />

                    <InfoBadge
                        label={t("common.fields.phone")}
                        value={getForwarderPhone(forwarder)}
                    />

                    <InfoBadge
                        label={t("common.fields.bik")}
                        value={getForwarderBik(forwarder)}
                    />

                    <InfoBadge
                        label={t("common.fields.settlementAccount")}
                        value={getForwarderAccount(forwarder)}
                    />

                    <InfoBadge
                        label={t("common.fields.companyAddress")}
                        value={getForwarderAddress(forwarder)}
                        sx={{
                            gridColumn: {
                                xs: 'auto',
                                sm: '1 / -1',
                            },
                        }}
                    />
                </Box>

                <Box
                    sx={{
                        pt: 1,
                        borderTop: '1px solid',
                        borderColor: 'divider',
                    }}
                >
                    <Typography
                        sx={{
                            fontSize: 12,
                            color: 'text.secondary',
                            mb: 0.75,
                        }}
                    >
                        {t("forwarders.invite.title")}
                    </Typography>

                    <ForwarderInviteLink forwarder={forwarder} compact />
                </Box>
            </Stack>
        </Paper>
    );
}

ForwarderCard.propTypes = {
    forwarder: PropTypes.object.isRequired,
    onOpenDetails: PropTypes.func.isRequired,
};

/**
 * Бейдж сведений.
 *
 * @param {object} props
 * @param {string} props.label
 * @param {React.ReactNode} [props.value]
 * @param {object} [props.sx]
 * @param {boolean} [props.multiline=false]
 * @returns {JSX.Element}
 */
function InfoBadge({ label, value, sx, multiline = false }) {
    return (
        <Box
            sx={{
                p: 1.25,
                borderRadius: 2,
                backgroundColor: 'grey.50',
                border: '1px solid',
                borderColor: 'divider',
                minWidth: 0,
                ...sx,
            }}
        >
            <Typography
                sx={{
                    fontSize: 12,
                    color: 'text.secondary',
                    mb: 0.25,
                }}
            >
                {label}
            </Typography>

            <Typography
                title={value || '—'}
                sx={{
                    fontSize: 14,
                    fontWeight: 500,
                    lineHeight: 1.35,
                    overflow: 'hidden',
                    textOverflow: multiline ? 'clip' : 'ellipsis',
                    whiteSpace: multiline ? 'normal' : 'nowrap',
                    overflowWrap: multiline ? 'anywhere' : 'normal',
                }}
            >
                {value || '—'}
            </Typography>
        </Box>
    );
}

InfoBadge.propTypes = {
    label: PropTypes.string.isRequired,
    value: PropTypes.node,
    sx: PropTypes.object,
    multiline: PropTypes.bool,
};
