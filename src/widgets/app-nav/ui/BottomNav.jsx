import { useEffect, useState } from "react";
// React: useEffect, useState — локальное состояние, эффекты и мемоизация компонента
import { alpha, Box, ButtonBase, Slide, Typography } from "@mui/material";
// MUI: alpha, Box, ButtonBase, Slide, Typography — готовые элементы вёрстки
import MoreHorizOutlined from "@mui/icons-material/MoreHorizOutlined";
// Иконка MoreHorizOutlined из набора MUI
import PersonOutlined from "@mui/icons-material/PersonOutlined";
// Иконка PersonOutlined из набора MUI
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import { useLocation, useNavigate } from "react-router-dom";
// react-router-dom: useLocation, useNavigate — навигация и параметры маршрута
import { SupportContacts } from "../../../shared/ui/SupportContacts";
// SupportContacts — дочерний компонент
import { useChatStore } from "../../chat-widget/model/chat.store";
// useChatStore — глобальное состояние
import { useBackHandler } from "../../../shared/model/useBackHandler";
// useBackHandler — хук с логикой этого экрана
import {
  BOTTOM_NAV_HEIGHT,
  HEADER_HEIGHT,
} from "../../../shared/config/constants";
// BOTTOM_NAV_HEIGHT, HEADER_HEIGHT — из constants
import {
  PANEL_TRANSITION_DURATION,
  PANEL_TRANSITION_EASING,
} from "../../../shared/config/transitions";
// PANEL_TRANSITION_DURATION, PANEL_TRANSITION_EASING — из transitions
import {
  BOTTOM_NAV_VISIBLE_COUNT,
  useAppNavItems,
} from "../model/useAppNavItems";
// useAppNavItems — хук с логикой этого экрана

const MORE_GRID_COLUMNS = 3;

/**
 * Компонент BottomNav.
 * @returns {JSX.Element}
 */
export function BottomNav() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const openSupportChat = useChatStore((state) => state.openSupportChat);

  const navItems = useAppNavItems();
  const [isMoreOpen, setIsMoreOpen] = useState(false);

  const visibleItems = navItems.slice(0, BOTTOM_NAV_VISIBLE_COUNT);
  const overflowItems = navItems.slice(BOTTOM_NAV_VISIBLE_COUNT);

  const profilePath = "/customer/profile";

  const moreItems = [
    ...navItems,
    {
      label: t("nav.profile"),
      path: profilePath,
      icon: <PersonOutlined />,
      selected: location.pathname === profilePath,
    },
  ];

  const hasMoreTab = overflowItems.length > 0;

  const isMoreSelected = overflowItems.some((item) => item.selected);

  useEffect(() => {
    setIsMoreOpen(false);
  }, [location.pathname]);

  useBackHandler(isMoreOpen ? () => setIsMoreOpen(false) : null);

  function handleNavigate(path) {
    setIsMoreOpen(false);

    if (location.pathname !== path) {
      navigate(path);
    }
  }

  const tabs = [
    ...visibleItems.map((item) => ({
      key: item.path,
      label: item.label,
      icon: item.icon,
      selected: item.selected,
      onClick: () => handleNavigate(item.path),
    })),
    ...(overflowItems.length > 0
      ? [
          {
            key: "more",
            label: t("nav.more"),
            icon: <MoreHorizOutlined />,
            selected: isMoreSelected || isMoreOpen,
            onClick: () => setIsMoreOpen((isOpen) => !isOpen),
          },
        ]
      : []),
  ];

  return (
    <>
      <Box
        component="nav"
        aria-label={t("header.openMenu")}
        sx={{
          position: "fixed",
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 1200,
          display: {
            xs: "block",
            sm: "none",
          },
          borderTop: "1px solid",
          borderColor: "divider",
          backgroundColor: "background.paper",
          pb: "var(--safe-bottom)",
        }}
      >
        <Box
          sx={{
            height: BOTTOM_NAV_HEIGHT,
            display: "grid",
            gridTemplateColumns: hasMoreTab
              ? `repeat(${tabs.length - 1}, 1fr) 0.68fr`
              : `repeat(${tabs.length}, 1fr)`,
            alignItems: "stretch",
            px: 0.5,
            py: 0.5,
            boxSizing: "border-box",
          }}
        >
          {tabs.map((tab) => (
            <ButtonBase
              key={tab.key}
              onClick={tab.onClick}
              aria-current={tab.selected ? "page" : undefined}
              sx={(theme) => ({
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 0.25,
                minWidth: 0,
                px: 0.5,
                borderRadius: `${theme.radius.lg}px`,
                color: tab.selected
                  ? theme.palette.primary.main
                  : theme.palette.text.secondary,
                backgroundColor: tab.selected
                  ? alpha(theme.palette.primary.main, 0.1)
                  : "transparent",
                transition: "background-color 160ms ease, color 160ms ease",

                "& .MuiSvgIcon-root": {
                  fontSize: 24,
                },
              })}
            >
              {tab.icon}

              <Typography
                component="span"
                noWrap
                sx={{
                  maxWidth: "100%",
                  fontSize: 11,
                  lineHeight: 1.2,
                  fontWeight: tab.selected ? 600 : 400,
                  color: "inherit",
                }}
              >
                {tab.label}
              </Typography>
            </ButtonBase>
          ))}
        </Box>
      </Box>

      <Slide
        in={isMoreOpen}
        direction="up"
        mountOnEnter
        unmountOnExit
        timeout={{
          enter: PANEL_TRANSITION_DURATION.enter,
          exit: PANEL_TRANSITION_DURATION.exit,
        }}
        easing={{
          enter: PANEL_TRANSITION_EASING.enter,
          exit: PANEL_TRANSITION_EASING.exit,
        }}
      >
        <Box
          role="menu"
          aria-label={t("nav.more")}
          sx={(theme) => ({
            position: "fixed",
            left: 0,
            right: 0,
            top: `calc(${HEADER_HEIGHT}px + var(--safe-top))`,
            bottom: `calc(${BOTTOM_NAV_HEIGHT}px + var(--safe-bottom))`,
            zIndex: 1150,
            display: {
              xs: "flex",
              sm: "none",
            },
            flexDirection: "column",
            gap: 2,
            p: 2,
            overflowY: "auto",
            overscrollBehavior: "contain",
            WebkitOverflowScrolling: "touch",
            backgroundColor: theme.palette.background.default,
          })}
        >
          <Box
            sx={(theme) => ({
              border: `1px solid ${theme.palette.divider}`,
              borderRadius: `${theme.radius.lg}px`,
              backgroundColor: theme.palette.background.paper,
              overflow: "hidden",
              flexShrink: 0,
            })}
          >
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: `repeat(${MORE_GRID_COLUMNS}, 1fr)`,
                mr: "-1px",
                mb: "-1px",
              }}
            >
              {moreItems.map((item) => (
                <ButtonBase
                  key={item.path}
                  onClick={() => handleNavigate(item.path)}
                  aria-current={item.selected ? "page" : undefined}
                  sx={(theme) => ({
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 1,
                    minWidth: 0,
                    minHeight: 110,
                    px: 1,
                    py: 1.5,
                    borderRight: `1px solid ${theme.palette.divider}`,
                    borderBottom: `1px solid ${theme.palette.divider}`,
                    backgroundColor: item.selected
                      ? alpha(theme.palette.primary.main, 0.08)
                      : "transparent",
                    transition: "background-color 160ms ease",

                    "& .MuiSvgIcon-root": {
                      fontSize: 28,
                      color: theme.palette.primary.main,
                    },
                  })}
                >
                  {item.icon}

                  <Typography
                    component="span"
                    sx={(theme) => ({
                      width: "100%",
                      fontSize: 12,
                      lineHeight: 1.25,
                      textAlign: "center",
                      overflowWrap: "anywhere",
                      fontWeight: item.selected ? 600 : 400,
                      color: item.selected
                        ? theme.palette.primary.main
                        : theme.palette.text.primary,
                    })}
                  >
                    {item.label}
                  </Typography>
                </ButtonBase>
              ))}
            </Box>
          </Box>

          <Box
            sx={(theme) => ({
              p: 2.5,
              background: alpha(theme.palette.divider, 0.4),
              border: `1px solid ${theme.palette.divider}`,
              borderRadius: `${theme.radius.lg}px`,
              flexShrink: 0,
            })}
          >
            <Typography variant="subtitle2">{t("header.needHelp")}</Typography>
            <Typography variant="body2" color="text.secondary">
              {t("header.supportAvailable")}
            </Typography>

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "1fr",
                gap: 1,
                py: 1,
              }}
            >
              <SupportContacts
                onOpenChat={() => {
                  setIsMoreOpen(false);
                  openSupportChat();
                }}
              />
            </Box>
          </Box>
        </Box>
      </Slide>
    </>
  );
}
