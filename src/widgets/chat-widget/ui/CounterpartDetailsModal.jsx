import { useState } from "react";
// React: useState — локальное состояние, эффекты и мемоизация компонента
import i18n from "../../../shared/i18n";
// i18n — вспомогательная функция модуля
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import {
  Box,
  Button,
  DialogActions,
  DialogContent,
  DialogTitle,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
// MUI: Box, Button, DialogActions, DialogContent, DialogTitle, Table, TableBody,
//    TableCell, TableContainer, TableRow, Tooltip, Typography — готовые элементы вёрстки
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
// Иконка PhoneOutlined из набора MUI
import MarkunreadOutlinedIcon from "@mui/icons-material/MarkunreadOutlined";
// Иконка MarkunreadOutlined из набора MUI
import { CounterpartAvatar } from "./CounterpartAvatar";
// import { TaxationRegimeInfo } from "../../../shared/kgd-taxation/ui/TaxationRegimeInfo";
import { AppDialog } from "../../../shared/ui/AppDialog";
// AppDialog — дочерний компонент
import {
  getEmailHref,
  handleContactLinkClick,
} from "../../../shared/lib/contact-links";
// getEmailHref, handleContactLinkClick — из contact-links

// const TAXATION_ROLE_BY_LABEL = {
//   "Экспедитор": "forwarder",
//   "Заказчик": "customer",
//   "Фактор": "factor",
//   "Водитель": "driver",
// };

// function resolveTaxationRole(label) {
//   return TAXATION_ROLE_BY_LABEL[label] ?? null;
// }

// function resolveTaxationEntityId(counterpart) {
//   return (
//     counterpart?.id ||
//     counterpart?.bin ||
//     counterpart?.iin ||
//     counterpart?.phone ||
//     counterpart?.email ||
//     null
//   );
// }

/**
 * Собирает rows requisite.
 *
 * @param {*} counterpart
 * @returns {Array}
 */
function buildRequisiteRows(counterpart) {
  const candidates = [
    { label: i18n.t("common.fields.company"), value: counterpart?.companyName },
    { label: i18n.t("common.fields.bin"), value: counterpart?.bin },
    { label: i18n.t("common.fields.iin"), value: counterpart?.iin },
    { label: i18n.t("common.fields.fullName"), value: counterpart?.fullName },
    { label: i18n.t("common.fields.vehicleNumber"), value: counterpart?.vehicleNumber },
  ];

  return candidates.filter((row) => row.value);
}

/**
 * Таблица реквизитов.
 *
 * @param {object} props
 * @param {object} [props.rows]
 * @returns {JSX.Element}
 */
function RequisitesTable({ rows }) {
  return (
    <TableContainer component={Box}>
      <Table size="small">
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.label}>
              <TableCell sx={{ width: "40%", color: "text.secondary", pl: 0 }}>
                {row.label}:
              </TableCell>

              <TableCell sx={{ fontWeight: 500, pr: 0 }}>{row.value}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

/**
 * Модальное окно подробностей контрагента.
 *
 * @param {object} props
 * @param {object} [props.open]
 * @param {object} [props.counterpart]
 * @param {object} [props.onClose]
 * @returns {JSX.Element}
 */
export function CounterpartDetailsModal({ open, counterpart, onClose }) {
  const { t } = useTranslation();

  const [copied, setCopied] = useState(false);

  const rows = buildRequisiteRows(counterpart);
  const hasContactActions = Boolean(counterpart?.email || counterpart?.phone);
  // const taxationRole = resolveTaxationRole(counterpart?.role);
  // const taxationEntityId = resolveTaxationEntityId(counterpart);

  async function handleCopyPhone(event) {
    event.stopPropagation();

    if (!counterpart?.phone) {
      return;
    }

    await navigator.clipboard.writeText(counterpart.phone);
    setCopied(true);

    setTimeout(() => {
      setCopied(false);
    }, 1500);
  }

  return (
    <AppDialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      slotProps={{
        paper: {
          sx: {
            borderRadius: 3,
          },
        },
      }}
      sx={{ zIndex: (theme) => theme.zIndex.snackbar + 1 }}
    >
      <DialogTitle sx={{ px: 3, pt: 3, pb: 1.5 }}>
        {counterpart?.avatarUrl && (
          <Box sx={{ display: "flex", justifyContent: "center", mb: 1.5 }}>
            <CounterpartAvatar counterpart={counterpart} size={96} fontSize={32} />
          </Box>
        )}

        <Typography
          fontWeight={700}
          sx={{ textAlign: counterpart?.avatarUrl ? "center" : "left" }}
        >
          {counterpart?.name}
        </Typography>

        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mt: 0.5, textAlign: counterpart?.avatarUrl ? "center" : "left" }}
        >
          {counterpart?.role}
        </Typography>
      </DialogTitle>

      <DialogContent sx={{ px: 3 }}>
        {hasContactActions && (
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 1,
              mb: rows.length > 0 ? 2 : 0,
            }}
          >
            {counterpart?.email && (
              <Tooltip title={counterpart.email} placement="top" arrow>
                <Button
                  color="primary"
                  variant="contained"
                  component="a"
                  href={getEmailHref(counterpart.email)}
                  onClick={(event) =>
                    handleContactLinkClick(
                      event,
                      getEmailHref(counterpart.email),
                    )
                  }
                  sx={{
                    boxShadow: 0,
                    fontSize: 12,
                    textTransform: "none",
                    justifyContent: "flex-start",
                  }}
                  startIcon={<MarkunreadOutlinedIcon sx={{ fontSize: 16 }} />}
                >
                  <Box
                    component="span"
                    sx={{
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {counterpart.email}
                  </Box>
                </Button>
              </Tooltip>
            )}

            {counterpart?.phone && (
              <Tooltip
                title={copied ? t("common.actions.copied") : t("common.actions.copyNumber")}
                placement="top"
                arrow
                open={copied ? true : undefined}
              >
                <Button
                  color="primary"
                  variant="contained"
                  onClick={handleCopyPhone}
                  sx={{
                    boxShadow: 0,
                    fontSize: 12,
                    textTransform: "none",
                    justifyContent: "flex-start",
                  }}
                  startIcon={<PhoneOutlinedIcon sx={{ fontSize: 16 }} />}
                >
                  {counterpart.phone}
                </Button>
              </Tooltip>
            )}
          </Box>
        )}

        {rows.length > 0 && (
          <Box
            sx={{
              p: 2,
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 3,
              backgroundColor: "grey.50",
            }}
          >
            <Typography sx={{ fontSize: 15, fontWeight: 600, mb: 1.5 }}>
              {t("chat.requisites.title")}
            </Typography>

            <RequisitesTable rows={rows} />
          </Box>
        )}

        {/* {taxationRole && taxationEntityId && (
          <Box sx={{ mt: rows.length > 0 || hasContactActions ? 2 : 0 }}>
            <TaxationRegimeInfo role={taxationRole} entityId={taxationEntityId} />
          </Box>
        )} */}

        {!hasContactActions && rows.length === 0 && (
          <Typography color="text.secondary" sx={{ fontSize: 13 }}>
            {t("common.empty.contactDataNotSpecified")}
          </Typography>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3 }}>
        <Button onClick={onClose}>{t("common.actions.close")}</Button>
      </DialogActions>
    </AppDialog>
  );
}
