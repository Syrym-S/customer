import { Box, Typography } from "@mui/material";
// MUI: Box, Typography — готовые элементы вёрстки
import LanguageSelect from "./LanguageSelect";
// LanguageSelect — дочерний компонент

/**
 * Шапка авторизации.
 *
 * @param {object} props
 * @param {object} [props.children]
 * @param {object} [props.languageSelect=<LanguageSelect />]
 * @param {object} [props.mb=2]
 * @param {object} [props.titleSx]
 * @returns {JSX.Element}
 */
export default function AuthHeader({
  children,
  languageSelect = <LanguageSelect />,
  mb = 2,
  titleSx,
}) {
  return (
    <Box
      component="header"
      sx={{ display: "flex", alignItems: "center", gap: 2, mb }}
    >
      <Typography
        variant="h5"
        sx={{
          flex: 1,
          minWidth: 0,
          overflowWrap: "anywhere",
          fontSize: { xs: "2rem", md: "1.5rem" },
          fontWeight: { xs: 600, md: 400 },
          ...titleSx,
        }}
      >
        {children}
      </Typography>
      <Box sx={{ flexShrink: 0, maxWidth: "40%" }}>{languageSelect}</Box>
    </Box>
  );
}
