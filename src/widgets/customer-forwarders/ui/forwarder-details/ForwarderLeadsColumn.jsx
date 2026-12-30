import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { useTranslation } from 'react-i18next';
// react-i18next: useTranslation — перевод подписей интерфейса
import { Alert, Box, Pagination, Skeleton, Stack, Typography } from '@mui/material';
// MUI: Alert, Box, Pagination, Skeleton, Stack, Typography — готовые элементы вёрстки
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';
// Иконка InboxOutlined из набора MUI

import { ForwarderLeadCard } from './ForwarderLeadCard';
// ForwarderLeadCard — дочерний компонент
import { FORWARDER_LEADS_PER_PAGE } from '../../model/forwarder-leads.helpers';
// FORWARDER_LEADS_PER_PAGE — из forwarder-leads.helpers

/**
 * Скелетон-заглушка на время загрузки заказов экспедитора.
 * @returns {JSX.Element}
 */
function ForwarderLeadsSkeleton() {
    const { t } = useTranslation();

    return (
        <Stack spacing={1.5} role="status" aria-label={t('common.loading.list')}>
            {Array.from({ length: FORWARDER_LEADS_PER_PAGE }, (_, index) => (
                <Skeleton
                    key={index}
                    variant="rounded"
                    height={132}
                    sx={(theme) => ({ borderRadius: `${theme.radius.md}px` })}
                />
            ))}
        </Stack>
    );
}

/**
 * Компонент заказов экспедитора.
 * @returns {JSX.Element}
 */
function ForwarderLeadsEmptyState() {
    const { t } = useTranslation();

    return (
        <Box
            sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 1.5,
                py: 6,
                px: 2,
                ml: {
                    xs: 0,
                    sm: 4,
                },
                textAlign: 'center',
                color: 'text.secondary',
            }}
        >
            <Box
                sx={(theme) => ({
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 56,
                    height: 56,
                    borderRadius: '50%',
                    backgroundColor: theme.palette.action.hover,
                })}
            >
                <InboxOutlinedIcon
                    sx={{
                        display: 'block',
                        fontSize: 28,
                        color: 'text.disabled',
                    }}
                />
            </Box>

            <Typography sx={{ fontSize: 14, lineHeight: 1.5 }}>
                {t('forwarders.leads.empty')}
            </Typography>
        </Box>
    );
}

/**
 * Колонка заказов экспедитора.
 *
 * @param {object} props
 * @param {Array} props.leads
 * @param {number} props.page
 * @param {number} props.pageCount
 * @param {boolean} [props.loading]
 * @param {string} [props.error]
 * @param {Function} props.onPageChange
 * @param {Function} props.onOpenLead
 * @returns {JSX.Element}
 */
export function ForwarderLeadsColumn({
    leads,
    page,
    pageCount,
    loading,
    error,
    onPageChange,
    onOpenLead,
}) {
    const { t } = useTranslation();

    return (
        <Stack
            spacing={2}
            sx={{
                height: '100%',
                minHeight: 0,
            }}
        >
            <Typography sx={{ fontSize: 15, fontWeight: 600 }}>
                {t('forwarders.leads.title')}
            </Typography>

            <Box
                sx={{
                    flex: 1,
                    minHeight: 0,
                    overflowY: 'auto',
                    pr: {
                        xs: 0,
                        md: 0.5,
                    },
                }}
            >
                {error && (
                    <Alert severity="error" sx={{ mb: 1.5 }}>
                        {error}
                    </Alert>
                )}

                {loading ? (
                    <ForwarderLeadsSkeleton />
                ) : leads.length === 0 ? (
                    !error && <ForwarderLeadsEmptyState />
                ) : (
                    <Stack spacing={1.5}>
                        {leads.map((lead) => (
                            <ForwarderLeadCard
                                key={lead.id}
                                lead={lead}
                                onOpen={onOpenLead}
                            />
                        ))}
                    </Stack>
                )}
            </Box>

            {!loading && pageCount > 1 && (
                <Box
                    sx={{
                        display: 'flex',
                        justifyContent: 'center',
                        flexShrink: 0,
                        ml: {
                            xs: 0,
                            sm: 4,
                        },
                    }}
                >
                    <Pagination
                        page={page}
                        count={pageCount}
                        onChange={onPageChange}
                        color="primary"
                        shape="rounded"
                        size="small"
                    />
                </Box>
            )}
        </Stack>
    );
}

ForwarderLeadsColumn.propTypes = {
    leads: PropTypes.array.isRequired,
    page: PropTypes.number.isRequired,
    pageCount: PropTypes.number.isRequired,
    loading: PropTypes.bool,
    error: PropTypes.string,
    onPageChange: PropTypes.func.isRequired,
    onOpenLead: PropTypes.func.isRequired,
};
