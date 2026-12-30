import { Button, Stack, Typography } from '@mui/material';
// MUI: Button, Stack, Typography — готовые элементы вёрстки
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса

import { getParticipantForwarderId } from './tender-participants.helpers';
// getParticipantForwarderId — из tender-participants.helpers
import { TenderParticipantItem } from './TenderParticipantItem';
// TenderParticipantItem — дочерний компонент

/**
 * Список участников тендера.
 *
 * @param {object} props
 * @param {object} [props.participants]
 * @param {object} [props.visibleParticipants]
 * @param {object} [props.isExpanded]
 * @param {object} [props.hasHiddenItems]
 * @param {object} [props.hiddenItemsCount]
 * @param {object} [props.tenderStatus]
 * @param {object} [props.isActionLoading]
 * @param {object} [props.onToggleExpanded]
 * @param {object} [props.onDeleteParticipant]
 * @returns {JSX.Element}
 */
export function TenderParticipantsList({
    participants,
    visibleParticipants,
    isExpanded,
    hasHiddenItems,
    hiddenItemsCount,
    tenderStatus,
    isActionLoading,
    onToggleExpanded,
    onDeleteParticipant,
}) {
    const { t } = useTranslation();

    if (participants.length === 0) {
        return (
            <Typography color="text.secondary" sx={{ py: 2 }}>
                {t("tenders.participants.empty")}
            </Typography>
        );
    }

    return (
        <Stack
            spacing={1.25}
            sx={{
                maxHeight: isExpanded && participants.length > 6 ? 420 : 'none',
                overflowY:
                    isExpanded && participants.length > 6 ? 'auto' : 'visible',
                pr: isExpanded && participants.length > 6 ? 0.5 : 0,
            }}
        >
            {visibleParticipants.map(({ participant, index }) => (
                <TenderParticipantItem
                    key={getParticipantForwarderId(participant) || index}
                    participant={participant}
                    tenderStatus={tenderStatus}
                    isActionLoading={isActionLoading}
                    onDeleteParticipant={onDeleteParticipant}
                />
            ))}

            {hasHiddenItems && (
                <Button
                    size="small"
                    onClick={onToggleExpanded}
                    sx={{
                        alignSelf: 'flex-start',
                        textTransform: 'none',
                    }}
                >
                    {isExpanded
                        ? t("common.actions.hide")
                        : t("common.actions.showAll", { count: hiddenItemsCount })}
                </Button>
            )}
        </Stack>
    );
}
