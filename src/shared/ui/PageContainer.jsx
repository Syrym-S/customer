import { Box, Container } from '@mui/material';
// MUI: Box, Container — готовые элементы вёрстки

/**
 * Контейнер страницы.
 *
 * @param {object} props
 * @param {object} [props.children]
 * @param {object} [props.fullWidth=false]
 * @param {object} [props.sx]
 * @param {object} props.boxProps Остальные пропсы пробрасываются дальше.
 * @returns {JSX.Element}
 */
export function PageContainer({ children, fullWidth = false, sx, ...boxProps }) {
    if (fullWidth) {
        return (
            <Container maxWidth={false} sx={sx} {...boxProps}>
                {children}
            </Container>
        );
    }

    return (
        <Container maxWidth={false}>
            <Box
                sx={{
                    width: {
                        xs: '100%',
                        md: '85%',
                        lg: '78%',
                    },
                    maxWidth: 1200,
                    mx: 'auto',
                    py: 3,
                    ...sx,
                }}
                {...boxProps}
            >
                {children}
            </Box>
        </Container>
    );
}