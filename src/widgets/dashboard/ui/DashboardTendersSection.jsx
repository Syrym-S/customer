import { useEffect, useMemo, useState } from 'react';
// React: useEffect, useMemo, useState — локальное состояние, эффекты и мемоизация
//    компонента
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import {
    Alert,
    Box,
    Divider,
    FormControlLabel,
    Pagination,
    Paper,
    Stack,
    Switch,
    Typography,
} from '@mui/material';
// MUI: Alert, Box, Divider, FormControlLabel, Pagination, Paper, Stack, Switch, Typography
//    — готовые элементы вёрстки

import { useTendersContext } from '../../customer-tenders/model/useTendersContext';
// useTendersContext — хук с логикой этого экрана
import { DashboardTenderItem } from './DashboardTenderItem';
// DashboardTenderItem — дочерний компонент

const DASHBOARD_TENDERS_PER_PAGE = 5;

/**
 * Возвращает типа publication тендера.
 *
 * @param {*} tender
 * @returns {string}
 */
function getTenderPublicationType(tender) {
    return String(tender?.publication_type || '').toLowerCase();
}

/**
 * Секция тендеров дашборда.
 * @returns {JSX.Element}
 */
export function DashboardTendersSection() {
    const { t } = useTranslation();

    const { tenders, isLoading, error } = useTendersContext();

    const [page, setPage] = useState(1);
    const [publicationType, setPublicationType] = useState('public');

    const filteredTenders = useMemo(() => {
        return tenders.filter((tender) => {
            return getTenderPublicationType(tender) === publicationType;
        });
    }, [tenders, publicationType]);

    const pageCount = Math.max(
        1,
        Math.ceil(filteredTenders.length / DASHBOARD_TENDERS_PER_PAGE),
    );

    const paginatedTenders = useMemo(() => {
        const startIndex = (page - 1) * DASHBOARD_TENDERS_PER_PAGE;
        const endIndex = startIndex + DASHBOARD_TENDERS_PER_PAGE;

        return filteredTenders.slice(startIndex, endIndex);
    }, [filteredTenders, page]);

    function handlePageChange(_, value) {
        setPage(value);
    }

    function handlePublicationTypeChange(event) {
        const nextPublicationType = event.target.checked ? 'private' : 'public';

        setPage(1);
        setPublicationType(nextPublicationType);
    }

    useEffect(() => {
        setPage(1);
    }, [publicationType, tenders.length]);

    return (
        <Paper
            variant="outlined"
            sx={{
                height: {
                    xs: 'auto',
                    lg: 500,
                },
                borderRadius: 2,
                p: 2,
                display: 'flex',
                flexDirection: 'column',
                minWidth: 0,
            }}
        >
            <Box
                sx={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 2,
                    mb: 1.5,
                }}
            >
                <Box>
                    <Typography variant="h6" fontWeight={600}>
                        {t("nav.tenders")}
                    </Typography>

                    <Typography color="text.secondary" fontSize={14}>
                        {t("dashboard.tenders.title")}
                    </Typography>
                </Box>

                <FormControlLabel
                    label={
                        publicationType === 'private'
                            ? t("dashboard.tenders.private")
                            : t("dashboard.tenders.public")
                    }
                    labelPlacement="start"
                    control={
                        <Switch
                            checked={publicationType === 'private'}
                            onChange={handlePublicationTypeChange}
                            color="primary"
                        />
                    }
                    sx={{
                        m: 0,
                        '& .MuiFormControlLabel-label': {
                            fontSize: 14,
                            fontWeight: 600,
                            color: 'text.primary',
                        },
                    }}
                />
            </Box>

            <Divider sx={{ mb: 1.5 }} />

            {error && (
                <Alert severity="error" sx={{ mb: 1.5 }}>
                    {error}
                </Alert>
            )}

            <Box
                sx={{
                    flex: 1,
                    overflowY: 'auto',
                    pr: 0.5,
                    minHeight: 0,
                }}
            >
                {isLoading && (
                    <Typography color="text.secondary" sx={{ py: 2 }}>
                        {t("dashboard.tenders.loading")}
                    </Typography>
                )}

                {!isLoading && !filteredTenders.length && (
                    <Typography color="text.secondary" sx={{ py: 2 }}>
                        {publicationType === 'private'
                            ? t("dashboard.tenders.privateEmpty")
                            : t("dashboard.tenders.publicEmpty")}
                    </Typography>
                )}

                {!isLoading && Boolean(filteredTenders.length) && (
                    <Stack spacing={1.25}>
                        {paginatedTenders.map((tender) => (
                            <DashboardTenderItem
                                key={tender.id}
                                tender={tender}
                            />
                        ))}
                    </Stack>
                )}
            </Box>

            {filteredTenders.length > DASHBOARD_TENDERS_PER_PAGE && (
                <Pagination
                    color="primary"
                    shape="rounded"
                    size="small"
                    page={page}
                    count={pageCount}
                    onChange={handlePageChange}
                    sx={{
                        mt: 1.5,
                        mx: 'auto',
                        display: 'flex',
                        justifyContent: 'center',
                        flexShrink: 0,
                    }}
                />
            )}
        </Paper>
    );
}
