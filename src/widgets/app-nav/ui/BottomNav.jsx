import { useEffect, useState } from "react";
import {
  alpha,
  Box,
  ButtonBase,
  Drawer,
  List,
  ListItemButton,
  ListItemText,
  Typography,
} from "@mui/material";
import MoreHorizOutlined from "@mui/icons-material/MoreHorizOutlined";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router-dom";
import { SupportContacts } from "../../../shared/ui/SupportContacts";
import { useChatStore } from "../../chat-widget/model/chat.store";
import { useBackHandler } from "../../../shared/model/useBackHandler";
import { BOTTOM_NAV_HEIGHT } from "../../../shared/config/constants";
import {
  BOTTOM_NAV_VISIBLE_COUNT,
  useAppNavItems,
} from "../model/useAppNavItems";

export function BottomNav() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const openSupportChat = useChatStore((state) => state.openSupportChat);

  const navItems = useAppNavItems();
  const [isMoreOpen, setIsMoreOpen] = useState(false);

  const visibleItems = navItems.slice(0, BOTTOM_NAV_VISIBLE_COUNT);
  const overflowItems = navItems.slice(BOTTOM_NAV_VISIBLE_COUNT);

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
            gridTemplateColumns: `repeat(${tabs.length}, 1fr)`,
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

      <Drawer
        anchor="bottom"
        open={isMoreOpen}
        onClose={() => setIsMoreOpen(false)}
        slotProps={{
          paper: {
            sx: (theme) => ({
              borderTopLeftRadius: `${theme.radius.lg}px`,
              borderTopRightRadius: `${theme.radius.lg}px`,
              borderBottomLeftRadius: 0,
              borderBottomRightRadius: 0,
              maxHeight: "80dvh",
              pb: `calc(${BOTTOM_NAV_HEIGHT}px + var(--safe-bottom))`,
            }),
          },
        }}
        sx={{
          display: {
            xs: "block",
            sm: "none",
          },
          zIndex: 1150,
        }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            pt: 1.5,
            pb: 0.5,
          }}
        >
          <Box
            sx={(theme) => ({
              width: 36,
              height: 4,
              borderRadius: 2,
              backgroundColor: alpha(theme.palette.text.primary, 0.2),
            })}
          />
        </Box>

        <Box
          sx={{
            px: 2,
            pb: 2,
            display: "flex",
            flexDirection: "column",
            gap: 2,
            overflowY: "auto",
          }}
        >
          <List
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 0.5,
              p: 0,
            }}
          >
            {overflowItems.map((item) => (
              <ListItemButton
                key={item.path}
                selected={item.selected}
                onClick={() => handleNavigate(item.path)}
                sx={(theme) => ({
                  display: "flex",
                  alignItems: "center",
                  gap: 1.25,
                  px: 1.5,
                  py: 1.25,
                  borderRadius: `${theme.radius.md}px`,
                  color: theme.palette.text.secondary,

                  "& .MuiSvgIcon-root": {
                    fontSize: 22,
                  },

                  "&.Mui-selected": {
                    backgroundColor: alpha(theme.palette.primary.main, 0.08),
                    color: theme.palette.primary.main,
                  },
                  "&.Mui-selected:hover": {
                    backgroundColor: alpha(theme.palette.primary.main, 0.12),
                  },
                })}
              >
                {item.icon}

                <ListItemText
                  primary={item.label}
                  primaryTypographyProps={{
                    sx: {
                      color: "inherit",
                      fontWeight: item.selected ? 600 : 400,
                    },
                  }}
                />
              </ListItemButton>
            ))}
          </List>

          <Box
            sx={(theme) => ({
              p: 2.5,
              background: alpha(theme.palette.divider, 0.4),
              border: `1px solid ${theme.palette.divider}`,
              borderRadius: `${theme.radius.lg}px`,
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
      </Drawer>
    </>
  );
}
