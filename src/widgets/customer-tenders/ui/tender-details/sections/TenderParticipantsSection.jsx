import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
// Иконка AddOutlined из набора MUI
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
// Иконка GroupsOutlined из набора MUI
import { Box, Button, CircularProgress, Stack, Typography } from '@mui/material';
// MUI: Box, Button, CircularProgress, Stack, Typography — готовые элементы вёрстки
import { useEffect, useMemo, useState } from 'react';
// React: useEffect, useMemo, useState — локальное состояние, эффекты и мемоизация
//    компонента
import { INITIAL_VISIBLE_COUNT } from '../components/tender-participants.helpers';
// INITIAL_VISIBLE_COUNT — из tender-participants.helpers
import { TenderDetailsSection } from './TenderDetailsSection';
// TenderDetailsSection — дочерний компонент
import { TenderParticipantsAddForm } from '../components/TenderParticipantsAddForm';
// TenderParticipantsAddForm — дочерний компонент
import { TenderParticipantsList } from '../components/TenderParticipantsList';
// TenderParticipantsList — дочерний компонент
import { useTenderParticipantForwarders } from '../components/useTenderParticipantForwarders';
// useTenderParticipantForwarders — хук с логикой этого экрана

/**
 * Секция участников тендера.
 *
 * @param {object} props
 * @param {object} [props.participants=[]]
 * @param {object} [props.maxParticipants]
 * @param {object} [props.tenderStatus]
 * @param {object} [props.isActionLoading=false]
 * @param {object} [props.isLoading=false]
 * @param {object} [props.onDeleteParticipant]
 * @param {object} [props.onAddParticipants]
 * @returns {JSX.Element}
 */
export function TenderParticipantsSection({
    participants = [],
    maxParticipants,
    tenderStatus,
    isActionLoading = false,
    isLoading = false,
    onDeleteParticipant,
    onAddParticipants,
}) {
    const { t } = useTranslation();

    const [isExpanded, setIsExpanded] = useState(false);
    const [isAdding, setIsAdding] = useState(false);
    const [inputValue, setInputValue] = useState('');
    const [selectedForwarders, setSelectedForwarders] = useState([]);

    const isTenderClosed =
        tenderStatus === 'closed' || tenderStatus === 'cancelled';

    const participantsWithIndexes = useMemo(() => {
        return participants.map((participant, index) => ({
            participant,
            index,
        }));
    }, [participants]);

    const visibleParticipants = isExpanded
        ? participantsWithIndexes
        : participantsWithIndexes.slice(0, INITIAL_VISIBLE_COUNT);

    const hasHiddenItems = participants.length > INITIAL_VISIBLE_COUNT;
    const hiddenItemsCount = participants.length - INITIAL_VISIBLE_COUNT;

    const {
        forwarderOptions,
        isForwardersLoaded,
        isForwardersLoading,
        searchError,
        setSearchError,
        loadForwarders,
    } = useTenderParticipantForwarders({
        participants,
        selectedForwarders,
        inputValue,
    });

    const normalizedMaxParticipants = Number(maxParticipants) || 0;

    const canAddParticipants =
        !isLoading &&
        !isTenderClosed &&
        (normalizedMaxParticipants === 0 ||
            participants.length < normalizedMaxParticipants);

    function handleStartAdding() {
        setIsAdding(true);
        loadForwarders();
    }

    function handleToggleExpanded() {
        setIsExpanded((prev) => !prev);
    }

    function handleCancelAdding() {
        setIsAdding(false);
        setInputValue('');
        setSelectedForwarders([]);
        setSearchError('');
    }

    async function handleSubmitParticipants() {
        if (
            selectedForwarders.length === 0 ||
            isActionLoading ||
            !onAddParticipants
        ) {
            return;
        }

        await onAddParticipants(selectedForwarders);
        handleCancelAdding();
    }

    useEffect(() => {
        if (!isAdding) {
            return;
        }

        loadForwarders();
    }, [isAdding, loadForwarders]);

    return (
        <TenderDetailsSection
            icon={<GroupsOutlinedIcon />}
            title={t("tenders.participants.title")}
            subtitle={
                isLoading ? (
                    <Stack direction="row" alignItems="center" spacing={0.75}>
                        <CircularProgress size={12} />
                        <Typography
                            color="text.secondary"
                            sx={{ fontSize: 13 }}
                        >
                            {t("tenders.participants.loading")}
                        </Typography>
                    </Stack>
                ) : (
                    t('tenders.participantCount', { count: participants.length })
                )
            }
            action={
                canAddParticipants && !isAdding ? (
                    <Button
                        size="small"
                        variant="outlined"
                        startIcon={<AddOutlinedIcon />}
                        onClick={handleStartAdding}
                        disabled={isActionLoading}
                        aria-label={t("tenders.participants.add")}
                        title={t("tenders.participants.add")}
                        sx={{
                            textTransform: 'none',
                            flexShrink: 0,
                            whiteSpace: 'nowrap',

                            '@media (max-width: 450px)': {
                                width: 32,
                                minWidth: 32,
                                height: 32,
                                px: 0,

                                '& .MuiButton-startIcon': {
                                    m: 0,
                                },
                            },
                        }}
                    >
                        <Box
                            component="span"
                            sx={{
                                '@media (max-width: 450px)': {
                                    display: 'none',
                                },
                            }}
                        >
                            {t("tenders.participants.add")}
                        </Box>
                    </Button>
                ) : null
            }
        >
            <Stack spacing={1.5}>
                {isAdding && (
                    <TenderParticipantsAddForm
                        inputValue={inputValue}
                        selectedForwarders={selectedForwarders}
                        forwarderOptions={forwarderOptions}
                        isForwardersLoaded={isForwardersLoaded}
                        isForwardersLoading={isForwardersLoading}
                        searchError={searchError}
                        isActionLoading={isActionLoading}
                        onInputChange={setInputValue}
                        onSelectedForwardersChange={setSelectedForwarders}
                        onSubmit={handleSubmitParticipants}
                        onCancel={handleCancelAdding}
                    />
                )}

                {isLoading ? (
                    <Box
                        sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            py: 2,
                        }}
                    >
                        <CircularProgress size={24} />
                    </Box>
                ) : (
                    <TenderParticipantsList
                        participants={participants}
                        visibleParticipants={visibleParticipants}
                        isExpanded={isExpanded}
                        hasHiddenItems={hasHiddenItems}
                        hiddenItemsCount={hiddenItemsCount}
                        tenderStatus={tenderStatus}
                        isActionLoading={isActionLoading}
                        onToggleExpanded={handleToggleExpanded}
                        onDeleteParticipant={onDeleteParticipant}
                    />
                )}
            </Stack>
        </TenderDetailsSection>
    );
}
