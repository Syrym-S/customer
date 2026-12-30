import { useAuthTranslation } from "../i18n/useAuthTranslation";
// useAuthTranslation — хук с логикой этого экрана
import { useState } from "react";
// React: useState — локальное состояние, эффекты и мемоизация компонента
import { Button } from "@mui/material";
// MUI: Button — готовые элементы вёрстки
import { getEcpLoginUrlRequest } from "../api/auth";
// getEcpLoginUrlRequest — из auth
import { isNative } from "../../shared/config/platform";
// isNative — из platform
import { openExternalLink } from "../../shared/lib/external-link";
// openExternalLink — из external-link
import {
  getEcpRequestErrorMessage,
  isEcpLoginEnabled,
} from "./ecp-login.helpers";
// getEcpRequestErrorMessage, isEcpLoginEnabled — из ecp-login.helpers

/**
 * Кнопка входа.
 *
 * @param {object} props
 * @param {object} [props.onError]
 * @param {object} [props.disabled]
 * @param {object} [props.sx]
 * @returns {JSX.Element}
 */
export function EcpLoginButton({ onError, disabled, sx }) {
  const { t } = useAuthTranslation();
  const [isRedirecting, setIsRedirecting] = useState(false);

  async function handleClick() {
    setIsRedirecting(true);
    onError?.("");

    try {
      const res = await getEcpLoginUrlRequest();
      const url = res?.data?.url;

      if (!url) {
        throw new Error("Missing ECP url");
      }

      if (isNative) {
        await openExternalLink(url);
        setIsRedirecting(false);
        return;
      }

      window.location.href = url;
    } catch (e) {
      setIsRedirecting(false);
      onError?.(getEcpRequestErrorMessage(e));
    }
  }

  if (!isEcpLoginEnabled()) {
    return null;
  }

  return (
    <Button
      fullWidth
      variant="outlined"
      onClick={handleClick}
      disabled={disabled || isRedirecting}
      sx={sx}
    >
      {isRedirecting ? t("Переход к подписанию...") : t("Войти по ЭЦП")}
    </Button>
  );
}
