import { useCallback, useEffect, useMemo, useState } from 'react';
// React: useCallback, useEffect, useMemo, useState — локальное состояние, эффекты и
//    мемоизация компонента
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса

import {
    Alert,
    Box,
    Button,
    Pagination,
    Stack,
    ToggleButton,
    ToggleButtonGroup,
    Typography,
} from '@mui/material';
// MUI: Alert, Box, Button, Pagination, Stack, ToggleButton, ToggleButtonGroup, Typography
//    — готовые элементы вёрстки

import {
    createForwarderApi,
    fetchForwardersApi,
    searchForwardersApi,
} from '../../features/create-lead/api/forwarders.api';
// createForwarderApi, fetchForwardersApi, searchForwardersApi — запросы к API
import {
    FORWARDERS_PER_PAGE,
    getForwarderId,
    normalizeForwardersListResponse,
} from '../../widgets/customer-forwarders/model/forwarders.helpers';
// FORWARDERS_PER_PAGE, getForwarderId, normalizeForwardersListResponse — из
//    forwarders.helpers
import ViewListRoundedIcon from '@mui/icons-material/ViewListRounded';
// Иконка ViewListRounded из набора MUI
import GridViewRoundedIcon from '@mui/icons-material/GridViewRounded';
// Иконка GridViewRounded из набора MUI
import { ForwardersTable } from '../../widgets/customer-forwarders/ui/ForwardersTable';
// ForwardersTable — дочерний компонент
import { ForwarderDetailsModal } from '../../widgets/customer-forwarders/ui/ForwardersDetailsModal';
// ForwarderDetailsModal — из ForwardersDetailsModal
import { ForwardersCardsList } from '../../widgets/customer-forwarders/ui/ForwardersCardsList';
// ForwardersCardsList — дочерний компонент
import { CardsListSkeleton } from '../../shared/ui/skeletons/CardsListSkeleton';
// CardsListSkeleton — дочерний компонент
import { CreateForwarderInviteModal } from '../../widgets/customer-forwarders/ui/CreateForwarderInviteModal';
// CreateForwarderInviteModal — дочерний компонент
import { PageContainer } from '../../shared/ui/PageContainer';
// PageContainer — дочерний компонент
import { SearchHistoryField } from '../../shared/ui/SearchHistoryField';
// SearchHistoryField — дочерний компонент
import { searchHistoryBuckets } from '../../shared/lib/search-history.storage';
// searchHistoryBuckets — из search-history.storage

const FORWARDERS_VIEW_MODES = {
    TABLE: 'table',
    CARDS: 'cards',
};

/**
 * Страница экспедиторов.
 * @returns {JSX.Element}
 */
export function ForwardersPage() {
    const { t } = useTranslation();

    const [forwarders, setForwarders] = useState([]);

    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);

    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');

    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const [selectedForwarder, setSelectedForwarder] = useState(null);
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);
    const [viewMode, setViewMode] = useState(FORWARDERS_VIEW_MODES.CARDS);

    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [isCreating, setIsCreating] = useState(false);
    const [createError, setCreateError] = useState('');
    const [createdInvite, setCreatedInvite] = useState(null);

    const isSearchMode = Boolean(debouncedSearch.trim());

    function handleViewModeChange(_, nextViewMode) {
        if (!nextViewMode) {
            return;
        }

        setViewMode(nextViewMode);
    }

    const pageCount = useMemo(
        () => Math.max(1, Math.ceil(total / FORWARDERS_PER_PAGE)),
        [total],
    );

    const loadForwarders = useCallback(async () => {
        try {
            setIsLoading(true);
            setError('');

            if (isSearchMode) {
                const searchResults =
                    await searchForwardersApi(debouncedSearch);

                const nextForwarders = Array.isArray(searchResults)
                    ? searchResults
                    : [];

                setForwarders(nextForwarders);
                setTotal(nextForwarders.length);
                return;
            }

            const response = await fetchForwardersApi({
                page,
                perPage: FORWARDERS_PER_PAGE,
            });

            const mappedResponse = normalizeForwardersListResponse(response);

            setForwarders(mappedResponse.forwarders);
            setTotal(mappedResponse.total);
        } catch (requestError) {
            setError(
                requestError.response?.data?.message ||
                    requestError.response?.data?.error ||
                    requestError.message ||
                    t("common.forwarderPicker.loadFailed"),
            );
        } finally {
            setIsLoading(false);
        }
    }, [debouncedSearch, isSearchMode, page, t]);

    function handlePageChange(_, nextPage) {
        setPage(nextPage);
    }

    function handleOpenDetails(forwarder) {
        if (!getForwarderId(forwarder)) {
            return;
        }

        setSelectedForwarder(forwarder);
        setIsDetailsOpen(true);
    }

    function handleCloseDetails() {
        setIsDetailsOpen(false);
        setSelectedForwarder(null);
    }

    function handleOpenCreate() {
        setIsCreateOpen(true);
        setCreateError('');
        setCreatedInvite(null);
    }

    function handleCloseCreate() {
        if (isCreating) {
            return;
        }

        setIsCreateOpen(false);
        setCreateError('');
        setCreatedInvite(null);
    }

    async function handleCreateForwarder(payload) {
        try {
            setIsCreating(true);
            setCreateError('');

            const response = await createForwarderApi(payload);

            setCreatedInvite(response);
            setIsCreating(false);

            await loadForwarders();
        } catch (requestError) {
            setCreateError(
                requestError.response?.data?.message ||
                    requestError.response?.data?.error ||
                    requestError.message ||
                    t("forwarders.invite.createFailed"),
            );
        } finally {
            setIsCreating(false);
        }
    }

    useEffect(() => {
        const timeoutId = window.setTimeout(() => {
            setDebouncedSearch(search.trim());
            setPage(1);
        }, 450);

        return () => {
            window.clearTimeout(timeoutId);
        };
    }, [search]);

    useEffect(() => {
        loadForwarders();
    }, [loadForwarders]);

    return (
        <PageContainer>
            <Stack spacing={3}>
                <Stack spacing={1.5}>
                    <Box
                        sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            gap: 2,
                            alignItems: {
                                xs: 'flex-start',
                                sm: 'center',
                            },
                            flexDirection: {
                                xs: 'column',
                                sm: 'row',
                            },
                        }}
                    >
                        <Box sx={{ minWidth: 0 }}>
                            <Typography variant="h6" fontWeight={600}>
                                {t("forwarders.title")}
                            </Typography>

                            <Typography color="text.secondary" fontSize={14}>
                                {t("forwarders.subtitle")}
                            </Typography>
                        </Box>

                        <ToggleButtonGroup
                            value={viewMode}
                            exclusive
                            onChange={handleViewModeChange}
                            size="small"
                            color="primary"
                            aria-label={t("forwarders.viewToggle")}
                            sx={{
                                direction: "ltr",
                                flexShrink: 0,
                                alignSelf: {
                                    xs: 'flex-start',
                                    sm: 'center',
                                },
                                '& .MuiToggleButton-root': {
                                    px: 1.5,
                                    minWidth: 40,
                                },
                            }}
                        >
                            <ToggleButton
                                value={FORWARDERS_VIEW_MODES.TABLE}
                                aria-label={t("common.view.showAsTable")}
                                title={t("common.view.table")}
                            >
                                <ViewListRoundedIcon fontSize="small" />
                            </ToggleButton>

                            <ToggleButton
                                value={FORWARDERS_VIEW_MODES.CARDS}
                                aria-label={t("common.view.showAsCards")}
                                title={t("common.view.cards")}
                            >
                                <GridViewRoundedIcon fontSize="small" />
                            </ToggleButton>
                        </ToggleButtonGroup>
                    </Box>

                    <Button
                        variant="contained"
                        onClick={handleOpenCreate}
                        sx={{
                            alignSelf: 'flex-start',
                        }}
                    >
                        {t("forwarders.invite.action")}
                    </Button>
                </Stack>

                <SearchHistoryField
                    bucket={searchHistoryBuckets.FORWARDERS_SEARCH}
                    value={search}
                    onChange={setSearch}
                    placeholder={t("forwarders.searchPlaceholder")}
                    fullWidth
                />

                {error && <Alert severity="error">{error}</Alert>}

                {/* Каждый вид показывает загрузку сам: таблица —
                    скелетон-оверлеем сетки, карточки — через
                    CardsListSkeleton. */}
                {viewMode === FORWARDERS_VIEW_MODES.TABLE ? (
                    <ForwardersTable
                        forwarders={forwarders}
                        onOpenDetails={handleOpenDetails}
                        isLoading={isLoading}
                    />
                ) : isLoading ? (
                    <CardsListSkeleton padding={0} />
                ) : (
                    <ForwardersCardsList
                        forwarders={forwarders}
                        onOpenDetails={handleOpenDetails}
                    />
                )}

                {!isLoading && !isSearchMode && pageCount > 1 && (
                    <Box
                        sx={{
                            display: 'flex',
                            justifyContent: 'center',
                        }}
                    >
                        <Pagination
                            page={page}
                            count={pageCount}
                            onChange={handlePageChange}
                            color="primary"
                            shape="rounded"
                        />
                    </Box>
                )}
            </Stack>

            <ForwarderDetailsModal
                open={isDetailsOpen}
                forwarder={selectedForwarder}
                onClose={handleCloseDetails}
            />

            <CreateForwarderInviteModal
                open={isCreateOpen}
                loading={isCreating}
                error={createError}
                createdInvite={createdInvite}
                onClose={handleCloseCreate}
                onSubmit={handleCreateForwarder}
            />
        </PageContainer>
    );
}
