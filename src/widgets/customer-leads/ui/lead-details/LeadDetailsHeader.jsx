import { Box, Chip, DialogTitle, Stack, Typography } from "@mui/material";
// MUI: Box, Chip, DialogTitle, Stack, Typography — готовые элементы вёрстки
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import PropTypes from "prop-types";
// PropTypes: проверка типов входящих пропсов
import { LeadStatusChip } from "../../../dashboard/ui/DashboardLeadItem";
// LeadStatusChip — из DashboardLeadItem
import { usePageTitleSegment } from "../../../../shared/lib/usePageTitleSegment";
// usePageTitleSegment — хук с логикой этого экрана

/**
 * Шапка подробностей заказа.
 *
 * @param {object} props
 * @param {object} props.lead
 * @param {boolean} [props.isWaitingForDriver=false]
 * @returns {JSX.Element}
 */
export function LeadDetailsHeader({ lead, isWaitingForDriver = false }) {
  const { t } = useTranslation();

  usePageTitleSegment(
    lead.num ? t("leads.details.shipmentNumber", { num: lead.num }) : null,
  );

  return (
    <DialogTitle
      sx={{
        pl: 3,
        pr: 7,
        pt: 3,
        pb: 1.5,
      }}
    >
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 2,
          flexWrap: "wrap",
        }}
      >
        <Box>
          <Typography
            sx={{
              fontSize: {
                xs: "18px",
                sm: "20px",
              },
              fontWeight: 600,
              lineHeight: 1.3,
            }}
          >
            {t("leads.details.info")}
          </Typography>

          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {t("leads.details.subtitle")}
          </Typography>
        </Box>

        <Stack
          direction="row"
          spacing={1}
          sx={{
            flexWrap: "wrap",
          }}
          useFlexGap
        >
          <Chip
            label={t("leads.details.number", { num: lead.num || "—" })}
            color="primary"
            variant="outlined"
            size="small"
            sx={{
              borderRadius: 999,
              fontWeight: 600,
              backgroundColor: "rgba(33, 150, 243, 0.04)",
            }}
          />

          {lead.pass_verify && (
            <Chip
              label={t("leads.details.videoDisabled")}
              color="warning"
              variant="outlined"
              size="small"
              sx={{
                borderRadius: 999,
                fontWeight: 600,
                backgroundColor: "rgba(237, 108, 2, 0.06)",
              }}
            />
          )}

          <LeadStatusChip
            lead={lead}
            isWaitingForDriver={isWaitingForDriver}
          />
        </Stack>
      </Box>
    </DialogTitle>
  );
}

LeadDetailsHeader.propTypes = {
  lead: PropTypes.object.isRequired,
  isWaitingForDriver: PropTypes.bool,
};
