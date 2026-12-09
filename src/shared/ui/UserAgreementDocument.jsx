import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { Alert, Box, CircularProgress, Link as MuiLink } from "@mui/material";

import {
  USER_AGREEMENT_RENDER_MODE,
  USER_AGREEMENT_RENDER_MODE_HTML,
  USER_AGREEMENT_ROLE,
  buildUserAgreementUrl,
} from "../config/user-agreement.config";
import { openExternalLink } from "../lib/external-link";

function extractBodyMarkup(markup) {
  const withoutScripts = markup
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "");

  const bodyMatch = withoutScripts.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i);

  return bodyMatch ? bodyMatch[1] : withoutScripts;
}

export function UserAgreementDocument({
  language,
  role = USER_AGREEMENT_ROLE,
  mode = USER_AGREEMENT_RENDER_MODE,
  height = "60vh",
  labels,
}) {
  const { t } = useTranslation();

  const texts = {
    title: labels?.title || t("userAgreement.title"),
    loadFailed: labels?.loadFailed || t("userAgreement.loadFailed"),
    openInBrowser: labels?.openInBrowser || t("userAgreement.openInBrowser"),
  };

  const url = buildUserAgreementUrl({ language, role, mode });
  const isHtmlMode = mode === USER_AGREEMENT_RENDER_MODE_HTML;

  const [markup, setMarkup] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    setIsLoading(true);
    setHasFailed(false);
    setMarkup("");

    if (!isHtmlMode) {
      return undefined;
    }

    let isCancelled = false;

    async function loadMarkup() {
      try {
        const response = await fetch(url, { credentials: "omit" });

        if (!response.ok) {
          throw new Error(`Unexpected status ${response.status}`);
        }

        const text = await response.text();

        if (!isCancelled) {
          setMarkup(extractBodyMarkup(text));
          setIsLoading(false);
        }
      } catch {
        if (!isCancelled) {
          setHasFailed(true);
          setIsLoading(false);
        }
      }
    }

    loadMarkup();

    return () => {
      isCancelled = true;
    };
  }, [url, isHtmlMode]);

  const fallbackLink = (
    <MuiLink
      component="button"
      type="button"
      onClick={() => openExternalLink(url)}
      sx={{ textAlign: "left" }}
    >
      {texts.openInBrowser}
    </MuiLink>
  );

  if (hasFailed) {
    return (
      <Alert severity="warning">
        {texts.loadFailed} {fallbackLink}
      </Alert>
    );
  }

  if (isHtmlMode) {
    return (
      <Box>
        {isLoading ? (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              height,
            }}
          >
            <CircularProgress size={24} />
          </Box>
        ) : (
          <Box
            sx={{
              height,
              overflowY: "auto",
              px: 1,
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 1,
              "& img": { maxWidth: "100%" },
              "& table": { width: "100%", borderCollapse: "collapse" },
            }}
            dangerouslySetInnerHTML={{ __html: markup }}
          />
        )}
      </Box>
    );
  }

  return (
    <Box sx={{ position: "relative" }}>
      {isLoading && (
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <CircularProgress size={24} />
        </Box>
      )}

      <Box
        component="iframe"
        src={url}
        title={texts.title}
        onLoad={() => setIsLoading(false)}
        onError={() => {
          setIsLoading(false);
          setHasFailed(true);
        }}
        sx={{
          width: "100%",
          height,
          display: "block",
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 1,
        }}
      />

      <Box sx={{ mt: 1 }}>{fallbackLink}</Box>
    </Box>
  );
}

UserAgreementDocument.propTypes = {
  language: PropTypes.string,
  role: PropTypes.string,
  mode: PropTypes.string,
  height: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  labels: PropTypes.shape({
    title: PropTypes.string,
    loadFailed: PropTypes.string,
    openInBrowser: PropTypes.string,
  }),
};
