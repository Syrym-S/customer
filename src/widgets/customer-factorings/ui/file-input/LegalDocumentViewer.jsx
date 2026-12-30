/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
// React: useEffect, useState — локальное состояние, эффекты и мемоизация компонента
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import { Box, Typography } from "@mui/material";
// MUI: Box, Typography — готовые элементы вёрстки

/**
 * Компонент документа.
 *
 * @param {object} props
 * @param {object} [props.file]
 * @returns {JSX.Element}
 */
const LegalDocumentViewer = ({ file }) => {
  const { t } = useTranslation();

  const [fileUrl, setFileUrl] = useState(null);

  useEffect(() => {
    if (!file?.content || !file?.mime) {
      setFileUrl(null);
      return undefined;
    }

    try {
      const base64 = file.content.replace(/^data:[^;]+;base64,/, "");

      const binaryString = window.atob(base64);

      const bytes = new Uint8Array(binaryString.length);

      for (let index = 0; index < binaryString.length; index += 1) {
        bytes[index] = binaryString.charCodeAt(index);
      }

      const blob = new Blob([bytes], {
        type: file.mime,
      });

      const url = URL.createObjectURL(blob);

      setFileUrl(url);

      return () => {
        URL.revokeObjectURL(url);
      };
    } catch (error) {
      console.error("Ошибка создания preview:", error);

      setFileUrl(null);

      return undefined;
    }
  }, [file?.content, file?.mime]);

  if (!file) {
    return <Typography color="text.secondary">{t("common.filePreview.documentNotFound")}</Typography>;
  }

  if (!fileUrl) {
    return (
      <Typography color="text.secondary">{t("common.loading.preview")}</Typography>
    );
  }

  if (file.mime === "application/pdf") {
    return (
      <Box
        component="iframe"
        src={fileUrl}
        title={file.name}
        sx={{
          my: 1,
          width: "100%",
          height: "30vh",
          display: "block",
          border: 0,
          borderRadius: 1,
          boxShadow: 2,
        }}
      />
    );
  }

  return (
    <Typography color="text.secondary">
      {t("common.filePreview.unsupportedType", { mime: file.mime })}
    </Typography>
  );
};

export default LegalDocumentViewer;
