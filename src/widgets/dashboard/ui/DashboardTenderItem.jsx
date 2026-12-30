import { Box, Chip, Divider, Paper, Stack, Typography } from '@mui/material';
// MUI: Box, Chip, Divider, Paper, Stack, Typography — готовые элементы вёрстки
import i18n from '../../../shared/i18n';
// i18n — вспомогательная функция модуля
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import { normalizeLocationValue } from '../../customer-tenders/model/tender-edit-form.helpers';
// normalizeLocationValue — из tender-edit-form.helpers
import {
    getTenderCargoTypeLabel,
    getTenderTotalCargoWeight,
    getTimeLeft,
    getTenderStatusLabel,
    tenderStatusStyles,
} from '../../customer-tenders/model/tender.helpers';
// getTenderCargoTypeLabel, getTenderTotalCargoWeight, getTimeLeft, getTenderStatusLabel,
//    tenderStatusStyles — из tender.helpers
import { useTendersContext } from '../../customer-tenders/model/useTendersContext';
// useTendersContext — хук с логикой этого экрана
import { formatAmount } from '../../../shared/helpers/currency-format.helpers';
// formatAmount — из currency-format.helpers
import { StatusDot } from '../../../shared/ui/StatusDot';
// StatusDot — дочерний компонент

/**
 * Возвращает подписи location.
 *
 * @param {*} tender
 * @param {*} field
 * @returns {*}
 */
function getLocationLabel(tender, field) {
    return (
        normalizeLocationValue(tender?.lead?.[field]) ||
        normalizeLocationValue(tender?.[field]) ||
        i18n.t("common.empty.notSpecifiedN")
    );
}

/**
 * Возвращает подписи money.
 *
 * @param {*} tender
 * @returns {*}
 */
function getMoneyLabel(tender) {
    const amount = tender?.summ || tender?.price || tender?.lead?.summ;
    const currency = tender?.currency || tender?.lead?.currency || '';

    const formattedAmount = formatAmount(amount);

    if (!formattedAmount) {
        return i18n.t("common.empty.priceNotSpecified");
    }

    return `${formattedAmount} ${currency}`.trim();
}

/**
 * Возвращает count bets.
 *
 * @param {*} tender
 * @returns {*}
 */
function getBetsCount(tender) {
    return Array.isArray(tender?.bets) ? tender.bets.length : 0;
}

/**
 * Возвращает подписи типа publication.
 *
 * @param {*} publicationType
 * @returns {*}
 */
function getPublicationTypeLabel(publicationType) {
    if (publicationType === 'public') {
        return i18n.t("enums.publicationType.public");
    }

    if (publicationType === 'private') {
        return i18n.t("enums.publicationType.private");
    }

    return i18n.t("common.empty.typeNotSpecified");
}

/**
 * Возвращает идентификатора тендера short.
 *
 * @param {string|number} id
 * @returns {*}
 */
function getShortTenderId(id) {
    if (!id) {
        return '—';
    }

    const value = String(id);

    if (value.length <= 12) {
        return value;
    }

    return `${value.slice(0, 4)}...${value.slice(-5)}`;
}

/**
 * Бейдж статуса тендера.
 *
 * @param {object} props
 * @param {object} [props.status]
 * @returns {JSX.Element}
 */
function TenderStatusChip({ status }) {
    const label =
        getTenderStatusLabel(status) || status || i18n.t("common.empty.notSpecifiedM");
    const styles = tenderStatusStyles[status] || tenderStatusStyles.new;

    return <StatusDot label={label} color={styles.color} />;
}

/**
 * Бейдж остатка времени.
 *
 * @param {object} props
 * @param {object} [props.value]
 * @returns {JSX.Element}
 */
function TimeLeftBadge({ value }) {
    const { t } = useTranslation();

    return (
        <Box
            sx={{
                px: 1,
                py: 0.4,
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 999,
                backgroundColor: 'grey.50',
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
            }}
        >
            <Typography
                sx={{
                    fontSize: 11,
                    color: 'text.secondary',
                    lineHeight: 1.2,
                }}
            >
                {t("common.fields.timeLeft")}
            </Typography>

            <Typography
                sx={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: 'text.primary',
                    lineHeight: 1.2,
                }}
            >
                {value || t("common.empty.notSpecifiedN")}
            </Typography>
        </Box>
    );
}

/**
 * Компонент текста сведений.
 *
 * @param {object} props
 * @param {object} [props.label]
 * @param {object} [props.value]
 * @returns {JSX.Element}
 */
function InfoText({ label, value }) {
    const { t } = useTranslation();

    return (
        <Box sx={{ minWidth: 0 }}>
            <Typography variant="caption" color="text.secondary">
                {label}
            </Typography>

            <Typography
                sx={{
                    fontSize: 13,
                    lineHeight: 1.35,
                    fontWeight: 500,
                    overflowWrap: 'anywhere',
                }}
            >
                {value || t("common.empty.notSpecifiedN")}
            </Typography>
        </Box>
    );
}

/**
 * Элемент тендера дашборда.
 *
 * @param {object} props
 * @param {object} [props.tender]
 * @returns {JSX.Element}
 */
export function DashboardTenderItem({ tender }) {
    const { t } = useTranslation();

    const { openTenderDetails } = useTendersContext();

    const isCancelled = tender?.status === 'cancelled';
    const shouldShowTimeLeft =
        tender?.status !== 'closed' && tender?.status !== 'cancelled';

    const totalCargoWeight = getTenderTotalCargoWeight(tender);
    const cargoTypeLabel = getTenderCargoTypeLabel(tender);
    const betsCount = getBetsCount(tender);

    function handleOpenTender() {
        openTenderDetails(tender);
    }

    return (
        <Paper
            variant="outlined"
            onClick={handleOpenTender}
            role="button"
            tabIndex={0}
            sx={{
                p: 1.5,
                borderRadius: 2,
                cursor: 'pointer',
                transition: '0.2s ease',
                borderColor: isCancelled ? 'grey.300' : 'divider',
                backgroundColor: isCancelled ? 'grey.100' : 'background.paper',
                opacity: isCancelled ? 0.82 : 1,
                '&:hover': {
                    borderColor: isCancelled ? 'grey.400' : 'primary.light',
                    boxShadow: isCancelled
                        ? '0 4px 12px rgba(0, 0, 0, 0.06)'
                        : '0 6px 18px rgba(33, 150, 243, 0.12)',
                },
            }}
        >
            <Stack spacing={1.25}>
                <Box
                    sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        gap: 1,
                        flexWrap: 'wrap',
                        minWidth: 0,
                    }}
                >
                    <Box
                        sx={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            alignItems: 'center',
                            gap: 1,
                            minWidth: 0,
                            flex: '1 1 220px',
                        }}
                    >
                        <Chip
                            label={t("dashboard.tenders.number", { id: getShortTenderId(tender?.id) })}
                            size="small"
                            color="primary"
                            variant="outlined"
                            title={t("dashboard.tenders.number", {
                                id: tender?.id ?? "—",
                            })}
                            sx={{
                                fontWeight: 600,
                                borderRadius: 999,
                                maxWidth: '100%',
                                '& .MuiChip-label': {
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                },
                            }}
                        />

                        <TenderStatusChip status={tender?.status} />

                        <Chip
                            label={getPublicationTypeLabel(
                                tender?.publication_type,
                            )}
                            size="small"
                            variant="outlined"
                            sx={{
                                borderRadius: 999,
                                fontWeight: 500,
                            }}
                        />
                    </Box>

                    {shouldShowTimeLeft && (
                        <Box
                            sx={{
                                flexShrink: 0,
                            }}
                        >
                            <TimeLeftBadge
                                value={getTimeLeft(
                                    tender?.endDateTime,
                                    tender?.status,
                                )}
                            />
                        </Box>
                    )}
                </Box>

                <Box>
                    <InfoText
                        label={t("common.fields.origin")}
                        value={getLocationLabel(tender, 'from_location')}
                    />
                </Box>

                <Divider />

                <Box>
                    <InfoText
                        label={t("common.fields.destination")}
                        value={getLocationLabel(tender, 'to_location')}
                    />
                </Box>

                <Box
                    sx={{
                        display: 'grid',
                        gridTemplateColumns: {
                            xs: '1fr',
                            sm: '1fr 1fr',
                        },
                        gap: 1,
                    }}
                >
                    <InfoText label={t("common.fields.cargoType")} value={cargoTypeLabel} />

                    <InfoText
                        label={t("common.fields.weight")}
                        value={
                            totalCargoWeight > 0
                                ? t("common.units.kg", { value: totalCargoWeight })
                                : t("common.empty.notSpecifiedN")
                        }
                    />
                </Box>

                <Box
                    sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 1,
                        flexWrap: 'wrap',
                    }}
                >
                    <Typography
                        sx={{
                            fontSize: 13,
                            fontWeight: 600,
                            color: 'primary.main',
                        }}
                    >
                        {getMoneyLabel(tender)}
                    </Typography>

                    <Chip
                        label={t("dashboard.tenders.bids", { count: betsCount })}
                        size="small"
                        variant="outlined"
                        sx={{
                            borderRadius: 999,
                            fontWeight: 500,
                        }}
                    />
                </Box>
            </Stack>
        </Paper>
    );
}
