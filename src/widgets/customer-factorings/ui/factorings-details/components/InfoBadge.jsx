import { isValidElement } from 'react';
// React: isValidElement — локальное состояние, эффекты и мемоизация компонента
import { Box, Typography } from '@mui/material';
// MUI: Box, Typography — готовые элементы вёрстки

/**
 * Преобразует значения пригодного к отрисовке.
 *
 * @param {*} value
 * @returns {*}
 */
function toRenderableValue(value) {
    if (typeof value === 'string' || typeof value === 'number') {
        return value;
    }

    if (isValidElement(value)) {
        return value;
    }

    return '';
}

/**
 * Бейдж сведений.
 *
 * @param {object} props
 * @param {object} [props.label]
 * @param {object} [props.value]
 * @param {object} [props.accent]
 * @param {object} [props.fullWidth]
 * @returns {JSX.Element}
 */
export function InfoBadge({ label, value, accent, fullWidth }) {
    const renderableValue = toRenderableValue(value);
    const displayValue = renderableValue === '' ? '—' : renderableValue;

    return (
        <Box
            sx={{
                p: 1.25,
                borderRadius: 2,
                backgroundColor: accent
                    ? 'rgba(33, 150, 243, 0.08)'
                    : 'grey.50',
                border: '1px solid',
                borderColor: accent ? 'primary.light' : 'divider',
                minWidth: 0,
                width: fullWidth ? '100%' : 'auto',
            }}
        >
            <Typography
                color='text.secondary'
                sx={{
                    fontSize: 12,
                    mb: 0.3,
                }}
            >
                {label}
            </Typography>

            <Typography
                component='div'
                sx={{
                    fontSize: 14,
                    fontWeight: accent ? 600 : 400,
                    color: accent ? 'primary.main' : 'text.primary',
                    wordBreak: 'break-word',
                }}
            >
                {displayValue}
            </Typography>
        </Box>
    );
}
