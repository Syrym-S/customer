import { Box, CircularProgress, Typography } from '@mui/material';
// MUI: Box, CircularProgress, Typography — готовые элементы вёрстки
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import { DetailSection } from '../components/DetailSection';
// DetailSection — дочерний компонент
import { InfoBadge } from '../components/InfoBadge';
// InfoBadge — дочерний компонент

import BusinessOutlinedIcon from '@mui/icons-material/BusinessOutlined';
// Иконка BusinessOutlined из набора MUI
import {
    getPartyBin,
    getPartyFio,
    getPartyPhone,
} from '../../../model/factorings.helpers';
// getPartyBin, getPartyFio, getPartyPhone — из factorings.helpers

/**
 * Секция участников факторинга.
 *
 * @param {object} props
 * @param {object} [props.factoring]
 * @param {object} [props.customerProfile]
 * @param {object} [props.isCustomerProfileLoading]
 * @param {object} [props.customerProfileLoadFailed]
 * @returns {JSX.Element}
 */
export function FactoringParticipantsSection({
    factoring,
    customerProfile,
    isCustomerProfileLoading,
    customerProfileLoadFailed,
}) {
    const { t } = useTranslation();

    return (
        <DetailSection
            icon={<BusinessOutlinedIcon />}
            title={t("common.fields.participants")}
            subtitle={t("factorings.participants.subtitle")}
        >
            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: {
                        xs: '1fr',
                        md: 'repeat(2, 1fr)',
                        lg: 'repeat(3, 1fr)',
                    },
                    gap: 1,
                }}
            >
                <Box
                    sx={{
                        p: 1.5,
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: 2,
                        backgroundColor: 'grey.50',
                    }}
                >
                    <Typography fontWeight={700} sx={{ mb: 1 }}>
                        {t("common.fields.factor")}
                    </Typography>

                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateColumns: {
                                xs: '1fr',
                                sm: 'repeat(2, 1fr)',
                            },
                            gap: 1,
                        }}
                    >
                        <InfoBadge
                            label={t("common.fields.company")}
                            value={factoring.factor?.company_name || '—'}
                        />

                        <InfoBadge
                            label={t("common.fields.bin")}
                            value={getPartyBin(factoring.factor) || '—'}
                        />

                        <InfoBadge
                            label={t("common.fields.fullName")}
                            value={getPartyFio(factoring.factor) || '—'}
                        />

                        <InfoBadge
                            label={t("common.fields.phone")}
                            value={getPartyPhone(factoring.factor) || '—'}
                        />
                    </Box>
                </Box>

                <Box
                    sx={{
                        p: 1.5,
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: 2,
                        backgroundColor: 'grey.50',
                    }}
                >
                    <Typography fontWeight={700} sx={{ mb: 1 }}>
                        {t("enums.participantType.forwarder")}
                    </Typography>

                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateColumns: {
                                xs: '1fr',
                                sm: 'repeat(2, 1fr)',
                            },
                            gap: 1,
                        }}
                    >
                        <InfoBadge
                            label={t("common.fields.company")}
                            value={factoring.forwarder?.company_name || '—'}
                        />

                        <InfoBadge
                            label={t("common.fields.bin")}
                            value={getPartyBin(factoring.forwarder) || '—'}
                        />

                        <InfoBadge
                            label={t("common.fields.fullName")}
                            value={getPartyFio(factoring.forwarder) || '—'}
                        />

                        <InfoBadge
                            label={t("common.fields.phone")}
                            value={getPartyPhone(factoring.forwarder) || '—'}
                        />
                    </Box>
                </Box>

                <Box
                    sx={{
                        p: 1.5,
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: 2,
                        backgroundColor: 'grey.50',
                    }}
                >
                    <Typography fontWeight={700} sx={{ mb: 1 }}>
                        {t("common.fields.customer")}
                    </Typography>

                    {isCustomerProfileLoading ? (
                        <Box
                            sx={{
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                py: 2,
                            }}
                        >
                            <CircularProgress size={20} />
                        </Box>
                    ) : customerProfileLoadFailed ? (
                        <Typography fontSize={13} color='text.secondary'>
                            {t("factorings.participants.customerLoadFailed")}
                        </Typography>
                    ) : (
                        <Box
                            sx={{
                                display: 'grid',
                                gridTemplateColumns: {
                                    xs: '1fr',
                                    sm: 'repeat(2, 1fr)',
                                },
                                gap: 1,
                            }}
                        >
                            <InfoBadge
                                label={t("common.fields.company")}
                                value={customerProfile?.fullName || '—'}
                            />

                            <InfoBadge
                                label={t("common.fields.bin")}
                                value={customerProfile?.bin || '—'}
                            />

                            <InfoBadge
                                label={t("common.fields.fullName")}
                                value={customerProfile?.personFio || '—'}
                            />

                            <InfoBadge
                                label={t("common.fields.phone")}
                                value={customerProfile?.personPhone || '—'}
                            />
                        </Box>
                    )}
                </Box>
            </Box>
        </DetailSection>
    );
}
