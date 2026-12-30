import { useEffect, useMemo, useState } from "react";
// React: useEffect, useMemo, useState — локальное состояние, эффекты и мемоизация
//    компонента
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import {
    Alert,
    Box,
    Divider,
    Pagination,
    Paper,
    Stack,
    Typography,
} from "@mui/material";
// MUI: Alert, Box, Divider, Pagination, Paper, Stack, Typography — готовые элементы
//    вёрстки
import { DashboardLeadItem } from "./DashboardLeadItem";
// DashboardLeadItem — дочерний компонент

const DASHBOARD_LEADS_PER_PAGE = 5;

/**
 * Список заказов дашборда.
 *
 * @param {object} props
 * @param {object} [props.leads=[]]
 * @param {object} [props.isLoading=false]
 * @param {object} [props.error=null]
 * @param {object} [props.selectedLeadId]
 * @param {object} [props.hoveredLeadId]
 * @param {object} [props.onSelectLead]
 * @param {object} [props.onHoverLead]
 * @param {object} [props.onLeaveLead]
 * @returns {JSX.Element}
 */
export function DashboardLeadsList({
    leads = [],
    isLoading = false,
    error = null,
    selectedLeadId,
    hoveredLeadId,
    onSelectLead,
    onHoverLead,
    onLeaveLead,
}) {
    const { t } = useTranslation();

    const [page, setPage] = useState(1);

    const pageCount = Math.max(
        1,
        Math.ceil(leads.length / DASHBOARD_LEADS_PER_PAGE),
    );

    const paginatedLeads = useMemo(() => {
        const startIndex = (page - 1) * DASHBOARD_LEADS_PER_PAGE;
        const endIndex = startIndex + DASHBOARD_LEADS_PER_PAGE;

        return leads.slice(startIndex, endIndex);
    }, [leads, page]);

    function handlePageChange(_, value) {
        setPage(value);
    }

    useEffect(() => {
        setPage(1);
    }, [leads.length]);

    return (
        <Paper
            variant="outlined"
            sx={{
                height: {
                    xs: "auto",
                    lg: 500,
                },
                borderRadius: 2,
                p: 2,
                display: "flex",
                flexDirection: "column",
                minWidth: 0,
            }}
        >
            <Box sx={{ mb: 1.5 }}>
                <Typography variant="h6" fontWeight={600}>
                    {t("dashboard.leads.title")}
                </Typography>

                <Typography color="text.secondary" fontSize={14}>
                    {t("dashboard.leads.mapHint")}
                </Typography>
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
                    overflowY: "auto",
                    pr: 0.5,
                }}
            >
                {isLoading && (
                    <Typography color="text.secondary" sx={{ py: 2 }}>
                        {t("dashboard.leads.loading")}
                    </Typography>
                )}

                {!isLoading && !leads.length && (
                    <Typography color="text.secondary" sx={{ py: 2 }}>
                        {t("dashboard.leads.empty")}
                    </Typography>
                )}

                {!isLoading && Boolean(leads.length) && (
                    <Stack spacing={1.25}>
                        {paginatedLeads.map((lead) => (
                            <DashboardLeadItem
                                key={lead.id}
                                lead={lead}
                                isSelected={
                                    String(selectedLeadId) === String(lead.id)
                                }
                                isHovered={
                                    String(hoveredLeadId) === String(lead.id)
                                }
                                onSelectLead={onSelectLead}
                                onHoverLead={onHoverLead}
                                onLeaveLead={onLeaveLead}
                            />
                        ))}
                    </Stack>
                )}
            </Box>

            {leads.length > DASHBOARD_LEADS_PER_PAGE && (
                <Pagination
                    color="primary"
                    shape="rounded"
                    size="small"
                    page={page}
                    count={pageCount}
                    onChange={handlePageChange}
                    sx={{
                        mt: 1.5,
                        mx: "auto",
                    }}
                />
            )}
        </Paper>
    );
}
