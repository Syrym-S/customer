import { Box, Paper, Stack, Typography } from '@mui/material';
// MUI: Box, Paper, Stack, Typography — готовые элементы вёрстки
import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import { ForwarderCard } from './ForwarderCard';
// ForwarderCard — дочерний компонент
import { getForwarderId } from '../model/forwarders.helpers';
// getForwarderId — из forwarders.helpers

/**
 * Список карточек экспедиторов.
 *
 * @param {object} props
 * @param {Array} props.forwarders
 * @param {Function} props.onOpenDetails
 * @returns {JSX.Element}
 */
export function ForwardersCardsList({ forwarders, onOpenDetails }) {
    const { t } = useTranslation();

    if (forwarders.length === 0) {
        return (
            <Paper
                sx={{
                    borderRadius: 3,
                    py: 5,
                    px: 2,
                    textAlign: 'center',
                }}
            >
                <Typography color='text.secondary'>
                    {t("forwarders.notFound")}
                </Typography>
            </Paper>
        );
    }

    return (
        <Box>
            <Stack
                spacing={2}
                sx={{
                    maxWidth: 880,
                    mx: 'auto',
                }}
            >
                {forwarders.map((forwarder) => (
                    <ForwarderCard
                        key={getForwarderId(forwarder)}
                        forwarder={forwarder}
                        onOpenDetails={onOpenDetails}
                    />
                ))}
            </Stack>
        </Box>
    );
}

ForwardersCardsList.propTypes = {
    forwarders: PropTypes.array.isRequired,
    onOpenDetails: PropTypes.func.isRequired,
};
