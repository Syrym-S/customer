import { Breadcrumbs, Link, Typography, useTheme } from "@mui/material";
// MUI: Breadcrumbs, Link, Typography, useTheme — готовые элементы вёрстки
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import ArrowBackIosNewRoundedIcon from "@mui/icons-material/ArrowBackIosNewRounded";
// Иконка ArrowBackIosNewRounded из набора MUI
import { Link as RouterLink, useMatches, useNavigate } from "react-router-dom";
// react-router-dom: Link, useMatches, useNavigate — навигация и параметры маршрута
import { PageContainer } from "../shared/ui/PageContainer";
// PageContainer — дочерний компонент

/**
 * Компонент приложения.
 * @returns {JSX.Element}
 */
export function AppBreadcrumbs() {
  const { t } = useTranslation();
  const matches = useMatches();
  const navigate = useNavigate();
  const theme = useTheme();
  const isRtl = theme.direction === "rtl";

  const crumbs = matches.filter((match) => match.handle?.breadcrumb);
  const isFullWidth = matches.some((match) => match.handle?.fullWidthLayout);

  if (crumbs.length < 2) {
    return null;
  }

  return (
    <PageContainer fullWidth={isFullWidth} sx={{ py: 0, pt: 2 }}>
        <Breadcrumbs>
          {crumbs.length > 1 && (
            <Link
              component="button"
              underline="hover"
              color="inherit"
              onClick={() => navigate(-1)}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 0.5,
                cursor: "pointer",
                fontSize: {
                  xs: 13,
                  sm: 16,
                },
              }}
            >
              <ArrowBackIosNewRoundedIcon
                sx={{
                  fontSize: {
                    xs: 13,
                    sm: 16,
                  },
                  transform: isRtl ? "scaleX(-1)" : "none",
                }}
              />
              {t("common.actions.back")}
            </Link>
          )}

          {crumbs.map((match, index) => {
            const last = index === crumbs.length - 1;

            const label =
              typeof match.handle.breadcrumb === "function"
                ? match.handle.breadcrumb(match)
                : t(match.handle.breadcrumb);

            return last ? (
              <Typography
                key={match.pathname}
                sx={{
                  fontSize: {
                    xs: 13,
                    sm: 16,
                  },
                }}
              >
                {label}
              </Typography>
            ) : (
              <Link
                key={match.pathname}
                component={RouterLink}
                to={match.pathname}
                sx={{
                  fontSize: {
                    xs: 13,
                    sm: 16,
                  },
                }}
                underline="none"
              >
                {label}
              </Link>
            );
          })}
        </Breadcrumbs>
      </PageContainer>
  );
}
