import { useState } from "react";
// React: useState — локальное состояние, эффекты и мемоизация компонента
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import { Box, Button, Tooltip } from "@mui/material";
// MUI: Box, Button, Tooltip — готовые элементы вёрстки
import PropTypes from "prop-types";
// PropTypes: проверка типов входящих пропсов
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
// Иконка PhoneOutlined из набора MUI
import MarkunreadOutlinedIcon from "@mui/icons-material/MarkunreadOutlined";
// Иконка MarkunreadOutlined из набора MUI
import ChatBubbleOutlineRoundedIcon from "@mui/icons-material/ChatBubbleOutlineRounded";
// Иконка ChatBubbleOutlineRounded из набора MUI

/**
 * Компонент поддержки.
 *
 * @param {object} props
 * @param {'column'|'row'} [props.layout="column"]
 * @param {Function} [props.onOpenChat]
 * @returns {JSX.Element}
 */
export function SupportContacts({ layout = "column", onOpenChat }) {
  const { t } = useTranslation();

  const isRow = layout === "row";
  const iconFontSize = isRow ? 16 : undefined;

  // В колоночном виде кнопки стоят в сайдбаре: его ширина (20vw, но не
  // меньше 220px) с ~1130px и ниже перестаёт расти, и подписи начинают
  // переноситься на вторую строку. До 600px сайдбар разворачивается на всю
  // ширину, так что там хватает исходного кегля.
  const buttonFontSizeSx = isRow
    ? { fontSize: 11 }
    : {
        fontSize: 12,

        "@media (min-width: 600px) and (max-width: 1129.95px)": {
          fontSize: 11,
        },
      };

  const supportEmail = window?.APP_DATA?.support?.email;
  const supportPhone = window?.APP_DATA?.support?.phone;

  const [copied, setCopied] = useState(false);

  const handleCopyPhone = async (event) => {
    event.stopPropagation();

    await navigator.clipboard.writeText(supportPhone);

    setCopied(true);

    setTimeout(() => {
      setCopied(false);
    }, 1500);
  };

  return (
    <Box
      sx={
        isRow
          ? {
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              gap: 1,
              minWidth: 0,
            }
          : {
              display: "grid",
              gridTemplateColumns: "1fr",
              gap: 1,
              minWidth: 0,
            }
      }
    >
      {onOpenChat && (
        <Button
          color="primary"
          variant="outlined"
          onClick={onOpenChat}
          sx={{
            borderColor: "primary.main",
            backgroundColor: "rgba(33, 150, 243, 0.06)",
            ...buttonFontSizeSx,
            textTransform: "none",

            "&:hover": {
              borderColor: "primary.main",
              backgroundColor: "rgba(33, 150, 243, 0.12)",
            },
            "& .MuiButton-startIcon": {
              flexShrink: 0,
            },
            ...(isRow && {
              minWidth: 0,
              flex: "1 1 auto",
            }),
          }}
          startIcon={<ChatBubbleOutlineRoundedIcon sx={{ fontSize: iconFontSize }} />}
        >
          {t("support.writeToChat")}
        </Button>
      )}

      <Tooltip title={supportEmail} placement="top" arrow>
        <Button
          color="inherit"
          variant="outlined"
          component="a"
          href={`mailto:${supportEmail}?subject=${encodeURIComponent(
            t("support.emailSubject"),
          )}&body=${encodeURIComponent(t("support.emailBody"))}`}
          sx={{
            color: "text.secondary",
            borderColor: "divider",
            ...buttonFontSizeSx,
            textTransform: "none",

            "&:hover": {
              borderColor: "text.secondary",
              backgroundColor: "action.hover",
            },
            "& .MuiButton-startIcon": {
              flexShrink: 0,
            },
            ...(isRow && {
              minWidth: 0,
              flex: "1 1 auto",
            }),
          }}
          startIcon={<MarkunreadOutlinedIcon sx={{ fontSize: iconFontSize }} />}
        >
          <Box
            component="span"
            sx={{
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {supportEmail}
          </Box>
        </Button>
      </Tooltip>

      <Tooltip
        title={copied ? t("common.actions.copied") : t("common.actions.copyNumber")}
        placement="top"
        arrow
        open={copied ? true : undefined}
      >
        <Button
          color="inherit"
          variant="outlined"
          onClick={handleCopyPhone}
          sx={{
            color: "text.secondary",
            borderColor: "divider",
            ...buttonFontSizeSx,
            textTransform: "none",

            "&:hover": {
              borderColor: "text.secondary",
              backgroundColor: "action.hover",
            },
            "& .MuiButton-startIcon": {
              flexShrink: 0,
            },
            ...(isRow && {
              minWidth: 0,
              flex: "1 1 auto",
            }),
          }}
          startIcon={<PhoneOutlinedIcon sx={{ fontSize: iconFontSize }} />}
        >
          <Box
            component="span"
            sx={{
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {supportPhone}
          </Box>
        </Button>
      </Tooltip>
    </Box>
  );
}

SupportContacts.propTypes = {
  layout: PropTypes.oneOf(["column", "row"]),
  onOpenChat: PropTypes.func,
};
