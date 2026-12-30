import { Box } from '@mui/material';
// MUI: Box — готовые элементы вёрстки
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import { DetailSection } from '../components/DetailSection';
// DetailSection — дочерний компонент
import { InfoBadge } from '../components/InfoBadge';
// InfoBadge — дочерний компонент

import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined';
// Иконка AccountBalanceWalletOutlined из набора MUI
import { formatMoney, formatPercent } from '../../../model/factorings.helpers';
// formatMoney, formatPercent — из factorings.helpers

/**
 * Секция факторинга.
 *
 * @param {object} props
 * @param {object} [props.factoring]
 * @returns {JSX.Element}
 */
export function FactoringFinanceSection({ factoring }) {
    const { t } = useTranslation();

    return (
        <DetailSection
            icon={<AccountBalanceWalletOutlinedIcon />}
            title={t("factorings.finance.title")}
            subtitle={t("factorings.finance.subtitle")}
        >
            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: {
                        xs: '1fr',
                        sm: 'repeat(2, 1fr)',
                        md: 'repeat(4, 1fr)',
                    },
                    gap: 1,
                }}
            >
                <InfoBadge
                    label={t("factorings.finance.debtAmount")}
                    value={formatMoney(
                        factoring.deb_summ,
                        factoring.deb_currency,
                    )}
                    accent
                />

                <InfoBadge
                    label={t("factorings.finance.creditAmount")}
                    value={formatMoney(factoring.cred_summ, factoring.currency)}
                    accent
                />

                <InfoBadge
                    label={t("factorings.finance.factoringRate")}
                    value={formatPercent(factoring.proc_factor)}
                />

                <InfoBadge
                    label={t("factorings.finance.serviceRate")}
                    value={formatPercent(factoring.proc_service)}
                />

                <InfoBadge
                    label={t("factorings.finance.debtCurrency")}
                    value={factoring.deb_currency || 'KZT'}
                />

                <InfoBadge
                    label={t("factorings.finance.factoringCurrency")}
                    value={factoring.currency || 'KZT'}
                />

                <InfoBadge
                    label={t("common.fields.gracePeriod")}
                    value={
                        factoring.grace_period_days
                            ? t("common.units.days", { count: factoring.grace_period_days })
                            : t("common.empty.notSpecifiedN")
                    }
                />
            </Box>
        </DetailSection>
    );
}
