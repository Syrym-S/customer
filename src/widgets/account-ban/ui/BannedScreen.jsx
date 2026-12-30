import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined';
// Иконка BlockOutlined из набора MUI
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import SupportAgentOutlinedIcon from '@mui/icons-material/SupportAgentOutlined';
// Иконка SupportAgentOutlined из набора MUI
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
// Иконка LogoutOutlined из набора MUI
import { Box, Button, Paper, Stack, Typography } from '@mui/material';
// MUI: Box, Button, Paper, Stack, Typography — готовые элементы вёрстки

/**
 * Компонент экрана блокировки.
 *
 * @param {object} props
 * @param {object} [props.onLogout]
 * @param {object} [props.onAppeal]
 * @returns {JSX.Element}
 */
export function BannedScreen({ onLogout, onAppeal }) {
    const { t } = useTranslation();

    return (
        <Box
            sx={{
                minHeight: 'calc(100dvh - 64px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                px: 2,
                py: 4,
                backgroundColor: 'background.default',
            }}
        >
            <Paper
                elevation={0}
                sx={{
                    width: '100%',
                    maxWidth: 520,
                    p: {
                        xs: 3,
                        sm: 4,
                    },
                    borderRadius: 4,
                    border: '1px solid',
                    borderColor: 'divider',
                    textAlign: 'center',
                }}
            >
                <Box
                    sx={{
                        width: 72,
                        height: 72,
                        mx: 'auto',
                        mb: 2,
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        bgcolor: 'error.light',
                        color: 'error.contrastText',
                    }}
                >
                    <BlockOutlinedIcon sx={{ fontSize: 38 }} />
                </Box>

                <Typography variant='h5' fontWeight={700}>
                    {t("accountBan.title")}
                </Typography>

                <Typography
                    color='text.secondary'
                    sx={{
                        mt: 1.5,
                        fontSize: 14,
                        lineHeight: 1.6,
                    }}
                >
                    {t("accountBan.text")}
                </Typography>

                <Stack
                    direction={{
                        xs: 'column',
                        sm: 'row',
                    }}
                    spacing={1.5}
                    justifyContent='center'
                    sx={{ mt: 3 }}
                >
                    <Button
                        variant='contained'
                        color='error'
                        startIcon={<LogoutOutlinedIcon />}
                        onClick={onLogout}
                    >
                        {t("accountBan.logout")}
                    </Button>

                    <Button
                        variant='outlined'
                        startIcon={<SupportAgentOutlinedIcon />}
                        onClick={onAppeal}
                    >
                        {t("accountBan.contactSupport")}
                    </Button>
                </Stack>
            </Paper>
        </Box>
    );
}
