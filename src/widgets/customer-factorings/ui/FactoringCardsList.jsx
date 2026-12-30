import { Box, Stack, Typography } from '@mui/material';
// MUI: Box, Stack, Typography — готовые элементы вёрстки
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import { FactoringCard } from './FactoringCard';
// FactoringCard — дочерний компонент

/**
 * Список карточек факторинга.
 *
 * @param {object} props
 * @param {object} [props.factorings]
 * @param {object} [props.onOpenDetails]
 * @returns {JSX.Element}
 */
export function FactoringCardsList({ factorings, onOpenDetails }) {
    const { t } = useTranslation();

    if (factorings.length === 0) {
        return (
            <Box
                sx={{
                    py: 5,
                    px: 2,
                    textAlign: 'center',
                }}
            >
                <Typography color="text.secondary">
                    {t("factorings.notFound")}
                </Typography>
            </Box>
        );
    }

    return (
        <Stack
            spacing={2}
            sx={{
                maxWidth: 880,
                mx: 'auto',
            }}
        >
            {factorings.map((factoring) => (
                <FactoringCard
                    key={factoring.id ?? factoring.index}
                    factoring={factoring}
                    onOpenDetails={onOpenDetails}
                />
            ))}
        </Stack>
    );
}
