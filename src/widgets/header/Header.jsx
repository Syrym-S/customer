 
import {
  alpha,
  Avatar,
  Box,
  Button,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemText,
  Tooltip,
  Menu,
  MenuItem,
  Typography,
} from "@mui/material";
// MUI: alpha, Avatar, Box, Button, DialogActions, DialogContent, DialogContentText,
//    DialogTitle, Drawer, IconButton, List, ListItemButton, ListItemText, Tooltip, Menu,
//    MenuItem, Typography — готовые элементы вёрстки
import logoSrc from "../../../assets/logo.png";
// ../../../assets/logo.png — статический ресурс
import CloseIcon from "@mui/icons-material/Close";
// Иконка Close из набора MUI
import MenuIcon from "@mui/icons-material/Menu";
// Иконка Menu из набора MUI
import { useEffect, useState } from "react";
// React: useEffect, useState — локальное состояние, эффекты и мемоизация компонента
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import { useLocation, useNavigate } from "react-router-dom";
// react-router-dom: useLocation, useNavigate — навигация и параметры маршрута
import { logoutApi } from "../../shared/api/auth.api";
// logoutApi — запросы к API
import { clearUserHistory } from "../../shared/lib/user-history";
// clearUserHistory — из user-history
import { usePushNotificationsStore } from "../customer-notifications/model/push-notifications.store";
// usePushNotificationsStore — глобальное состояние
import { Notifications } from "../customer-notifications/ui/Notifications";
// Notifications — дочерний компонент
import { getCompactEmail } from "../../shared/helpers/helpers";
// getCompactEmail — из helpers
import { PROFILE_PHOTO_UPDATED_EVENT } from "../customer-profile/model/profile-photo.helpers";
// PROFILE_PHOTO_UPDATED_EVENT — из profile-photo.helpers
import { fetchCustomerProfile } from "../../features/profile-edit/profile.api";
// fetchCustomerProfile — запросы к API
import { getAuthLoginUrl } from "../../shared/api/api-client";
// getAuthLoginUrl — из api-client
import { CUSTOMER_NAV_WIDTH } from "../../shared/config/constants";
// CUSTOMER_NAV_WIDTH — из constants
import {
  isAdvertisementsEnabled,
  isFactoringEnabled,
  isManufacturersEnabled,
  isPartnerContractsEnabled,
  isTenderEnabled,
} from "../../shared/config/feature-flags";
// isAdvertisementsEnabled, isFactoringEnabled, isManufacturersEnabled,
//    isPartnerContractsEnabled, isTenderEnabled — из feature-flags
import DashboardOutlined from "@mui/icons-material/DashboardOutlined";
// Иконка DashboardOutlined из набора MUI
import PersonAddAltOutlined from "@mui/icons-material/PersonAddAltOutlined";
// Иконка PersonAddAltOutlined из набора MUI
import GavelOutlined from "@mui/icons-material/GavelOutlined";
// Иконка GavelOutlined из набора MUI
import AccountBalanceOutlined from "@mui/icons-material/AccountBalanceOutlined";
// Иконка AccountBalanceOutlined из набора MUI
import SwapHorizOutlined from "@mui/icons-material/SwapHorizOutlined";
// Иконка SwapHorizOutlined из набора MUI
import InventoryOutlined from "@mui/icons-material/InventoryOutlined";
// Иконка InventoryOutlined из набора MUI
import FactoryOutlined from "@mui/icons-material/FactoryOutlined";
// Иконка FactoryOutlined из набора MUI
import CampaignOutlined from "@mui/icons-material/CampaignOutlined";
// Иконка CampaignOutlined из набора MUI
import { SupportContacts } from "../../shared/ui/SupportContacts";
// SupportContacts — дочерний компонент
import { LanguageSwitcher } from "../../shared/ui/LanguageSwitcher";
// LanguageSwitcher — дочерний компонент
import { useChatStore } from "../chat-widget/model/chat.store";
// useChatStore — глобальное состояние
import { AppDialog } from "../../shared/ui/AppDialog";
// AppDialog — дочерний компонент

const BURGER_EASING = "cubic-bezier(0.32, 0.72, 0, 1)";

/**
 * Шапка шапки.
 * @returns {JSX.Element}
 */
export function Header() {
  const { t } = useTranslation();
  const openSupportChat = useChatStore((state) => state.openSupportChat);
  const [isBurgerOpen, setIsBurgerOpen] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [profileAnchorEl, setProfileAnchorEl] = useState(null);
  const [isLogoutLoading, setIsLogoutLoading] = useState(false);
  const [logoutError, setLogoutError] = useState(null);

  const location = useLocation();
  const navigate = useNavigate();

  const isProfileMenuOpen = Boolean(profileAnchorEl);
  const isDashboardPage = location.pathname === "/customer/dashboard";
  const isLeadsPage = location.pathname === "/customer";
  const isTenderPage = location.pathname === "/customer/tenders";
  const isFactoringsPage = location.pathname === "/customer/factorings";
  const isForwardersPage = location.pathname === "/customer/forwarders";
  const isManufacturersPage = location.pathname === "/customer/manufacturers";
  const isTnvedPage = location.pathname === "/customer/tnved";
  const isAdvertisementsPage =
    location.pathname === "/customer/advertisements";
  const userEmail = window?.APP_DATA?.user_email || t("header.user");
  const userEmailLabel = getCompactEmail(userEmail);
  const [profilePhoto, setProfilePhoto] = useState("");

  function handleNavigate(path) {
    if (location.pathname === path) {
      handleCloseBurger();
      return;
    }

    navigate(path);
    handleCloseBurger();
  }

  function handleNavigateProfile() {
    handleCloseProfileMenu();
    handleNavigate("/customer/profile");
  }

  function handleNavigateSettings() {
    handleCloseProfileMenu();
    handleNavigate("/customer/settings");
  }

  function handleNavigateComplaints() {
    handleCloseProfileMenu();
    handleNavigate("/customer/complaints");
  }

  function handleNavigatePartnerContracts() {
    handleCloseProfileMenu();
    handleNavigate("/customer/contracts");
  }

  function handleOpenProfileMenu(event) {
    const anchorElement = event.currentTarget;

    anchorElement.blur();
    setProfileAnchorEl(anchorElement);
  }

  function handleCloseProfileMenu() {
    blurActiveElement();
    setProfileAnchorEl(null);
  }

  function handleToggleBurger(event) {
    event.currentTarget.blur();

    requestAnimationFrame(() => {
      setIsBurgerOpen((isOpen) => !isOpen);
    });
  }

  function handleOpenLogoutModal() {
    handleCloseProfileMenu();
    setLogoutError(null);

    requestAnimationFrame(() => {
      setIsLogoutModalOpen(true);
    });
  }

  function blurActiveElement() {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }

  function handleCloseLogoutModal() {
    if (isLogoutLoading) {
      return;
    }

    blurActiveElement();
    setLogoutError(null);
    setIsLogoutModalOpen(false);
  }

  function handleCloseBurger() {
    blurActiveElement();
    setIsBurgerOpen(false);
  }

  async function handleConfirmLogout() {
    try {
      setIsLogoutLoading(true);
      setLogoutError(null);

      // Отвязываем пуши этого браузера, пока сессия ещё жива: иначе на общем
      // компьютере уведомления продолжат приходить следующему пользователю.
      await usePushNotificationsStore
        .getState()
        .unbindCurrentDevice()
        .catch(() => {});

      clearUserHistory();

      await logoutApi();

      window.location.replace(getAuthLoginUrl());
    } catch (error) {
      setLogoutError(
        error.response?.data?.message ||
          error.message ||
          t("header.logout.failed"),
      );
    } finally {
      setIsLogoutLoading(false);
    }
  }

  useEffect(() => {
    let isCancelled = false;

    async function loadProfileAvatar() {
      try {
        const profile = await fetchCustomerProfile();

        if (!isCancelled) {
          setProfilePhoto(profile?.avatar || "");
        }
      } catch {
        if (!isCancelled) {
          setProfilePhoto("");
        }
      }
    }

    function handleProfilePhotoUpdated(event) {
      setProfilePhoto(event.detail?.photoUrl || "");
    }

    loadProfileAvatar();

    window.addEventListener(
      PROFILE_PHOTO_UPDATED_EVENT,
      handleProfilePhotoUpdated,
    );

    return () => {
      isCancelled = true;

      window.removeEventListener(
        PROFILE_PHOTO_UPDATED_EVENT,
        handleProfilePhotoUpdated,
      );
    };
  }, []);

  function renderDrawerContent({ showCloseButton = false } = {}) {
    const menuItems = [
      {
        label: t("nav.dashboard"),
        path: "/customer/dashboard",
        selected: isDashboardPage,
        icon: <DashboardOutlined />,
        tooltip: t("nav.tooltips.dashboard"),
      },
      {
        label: t("nav.leads"),
        path: "/customer",
        selected: isLeadsPage,
        icon: <PersonAddAltOutlined />,
        tooltip: t("nav.tooltips.leads"),
      },
      ...(isTenderEnabled
        ? [
            {
              label: t("nav.tenders"),
              path: "/customer/tenders",
              selected: isTenderPage,
              icon: <GavelOutlined />,
              tooltip: t("nav.tooltips.tenders"),
            },
          ]
        : []),
      // Разделы, выключенные флагом в window.APP_DATA.features, не попадают
      // в меню вовсе — пункт не просто недоступен, его не видно. Роут при
      // этом остаётся и редиректит на дашборд (см. router.jsx).
      ...(isFactoringEnabled
        ? [
            {
              label: t("nav.factoring"),
              path: "/customer/factorings",
              selected: isFactoringsPage,
              icon: <AccountBalanceOutlined />,
              tooltip: t("nav.tooltips.factorings"),
            },
          ]
        : []),
      {
        label: t("nav.forwarders"),
        path: "/customer/forwarders",
        selected: isForwardersPage,
        icon: <SwapHorizOutlined />,
        tooltip: t("nav.tooltips.forwarders"),
      },
      ...(isManufacturersEnabled
        ? [
            {
              label: t("nav.manufacturers"),
              path: "/customer/manufacturers",
              selected: isManufacturersPage,
              icon: <FactoryOutlined />,
              tooltip: t("nav.tooltips.manufacturers"),
            },
          ]
        : []),
      {
        label: t("nav.tnved"),
        path: "/customer/tnved",
        selected: isTnvedPage,
        icon: <InventoryOutlined />,
        tooltip: t("nav.tooltips.tnved"),
      },
      ...(isAdvertisementsEnabled
        ? [
            {
              label: t("nav.advertisements"),
              path: "/customer/advertisements",
              selected: isAdvertisementsPage,
              icon: <CampaignOutlined />,
              tooltip: t("nav.tooltips.advertisements"),
            },
          ]
        : []),
    ];

    return (
      <Box
        sx={{
          position: "relative",
          p: 2,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: 2,
          height: "100%",
          overflowY: "auto",
        }}
      >
        {showCloseButton && (
          <Box
            sx={{
              position: "absolute",
              right: 1,
              top: 1,
              mb: 2,
            }}
          >
            <IconButton onClick={handleCloseBurger} aria-label={t("header.closeMenu")}>
              <CloseIcon />
            </IconButton>
          </Box>
        )}

        <List
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 0.5,
            p: 0,
            mt: showCloseButton ? 5 : 0,
            flexShrink: 0,
          }}
        >
          {menuItems.map((item) => (
            <Tooltip
              key={item.path}
              title={item.tooltip}
              placement="right-start"
              arrow
              enterDelay={400}
            >
              <ListItemButton
                selected={item.selected}
                onClick={() => {
                  if (item.selected) {
                    handleCloseBurger();
                    return;
                  }

                  handleNavigate(item.path);
                }}
                sx={(theme) => ({
                  display: "flex",
                  alignItems: "center",
                  gap: 1.25,
                  pl: "13px",
                  pr: 1.25,
                  py: 1,
                  borderRadius: `${theme.radius.md}px`,
                  color: theme.palette.text.secondary,
                  transition: "background-color 120ms ease, color 120ms ease",

                  "& .MuiSvgIcon-root": {
                    fontSize: 20,
                  },

                  "&:hover": {
                    backgroundColor: alpha(theme.palette.text.primary, 0.04),
                    color: theme.palette.text.primary,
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
            </Tooltip>
          ))}
        </List>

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
                handleCloseBurger();
                openSupportChat();
              }}
            />
          </Box>
        </Box>
      </Box>
    );
  }

  return (
    <Box
      component="header"
      sx={{
        position: "sticky",
        top: 0,
        zIndex: 1100,
        borderBottom: "1px solid",
        borderColor: "divider",
        backgroundColor: "background.paper",
      }}
    >
      <Box
        sx={{
          height: 64,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          position: "relative",
          width: "100%",
          px: {
            xs: 1,
            sm: 2,
          },
          boxSizing: "border-box",
        }}
      >
        <IconButton
          onClick={handleToggleBurger}
          aria-label={isBurgerOpen ? t("header.closeMenu") : t("header.openMenu")}
          sx={{
            display: {
              xs: "inline-flex",
              sm: "none",
            },
          }}
        >
          <Box
            sx={{
              position: "relative",
              width: 24,
              height: 24,

              "& .MuiSvgIcon-root": {
                position: "absolute",
                inset: 0,
                transition: `opacity 200ms ${BURGER_EASING}, transform 320ms ${BURGER_EASING}`,
              },

              "@media (prefers-reduced-motion: reduce)": {
                "& .MuiSvgIcon-root": {
                  transition: "none",
                },
              },
            }}
          >
            <MenuIcon
              sx={{
                opacity: isBurgerOpen ? 0 : 1,
                transform: isBurgerOpen
                  ? "rotate(-90deg) scale(0.6)"
                  : "rotate(0deg) scale(1)",
              }}
            />
            <CloseIcon
              sx={{
                opacity: isBurgerOpen ? 1 : 0,
                transform: isBurgerOpen
                  ? "rotate(0deg) scale(1)"
                  : "rotate(90deg) scale(0.6)",
              }}
            />
          </Box>
        </IconButton>

        <Box
          component="img"
          src={logoSrc}
          alt="360 Logistics"
          sx={{
            height: {
              xs: 28,
              sm: 32,
            },
            width: "auto",
            maxWidth: {
              xs: 130,
              sm: 170,
            },
            objectFit: "contain",
            display: "block",
            flexShrink: 0,
            pointerEvents: "none",
          }}
        />

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            minWidth: 0,
            flexShrink: 1,
            marginInlineStart: "auto",
          }}
        >
          <LanguageSwitcher
            sx={{
              display: {
                xs: "none",
                sm: "inline-flex",
              },
            }}
          />

          <Notifications />

          <Button
            variant="outlined"
            onClick={handleOpenProfileMenu}
            title={userEmail}
            aria-label={t("header.userProfile", { email: userEmail })}
            sx={(theme) => ({
              minWidth: 0,
              maxWidth: {
                xs: 112,
                sm: 200,
                md: 260,
              },
              px: {
                xs: 1,
                sm: 1.5,
              },
              textTransform: "none",
              overflow: "hidden",
              flexShrink: 1,
              gap: 1,

              "@media (max-width: 449px)": {
                width: 40,
                height: 40,
                minWidth: 40,
                maxWidth: 40,
                px: 0,
                borderRadius: `${theme.radius.md}px`,
              },
            })}
          >
            <Avatar
              src={profilePhoto || undefined}
              sx={(theme) => ({
                width: 28,
                height: 28,
                bgcolor: alpha(theme.palette.primary.main, 0.08),
                color: "primary.main",
                fontSize: 13,
                flexShrink: 0,
              })}
            >
              {userEmailLabel.charAt(0).toUpperCase()}
            </Avatar>

            <Typography
              component="span"
              noWrap
              sx={{
                display: {
                  xs: "none",
                  sm: "block",
                },
                minWidth: 0,
                maxWidth: "100%",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                fontSize: {
                  xs: 12,
                  sm: 14,
                },
                lineHeight: 1.4,
                "@media (min-width: 450px)": {
                  display: "block",
                },
              }}
            >
              {userEmailLabel}
            </Typography>
          </Button>
        </Box>
      </Box>

      <>
        <Drawer
          variant="permanent"
          open
          sx={{
            display: {
              xs: "none",
              sm: "block",
            },
            "& .MuiDrawer-paper": {
              width: "20vw",
              minWidth: 220,
              boxSizing: "border-box",
              top: 64,
              height: "calc(100dvh - 64px)",
              borderRight: "1px solid",
              borderColor: "divider",
              borderRadius: 0,
            },
          }}
        >
          {renderDrawerContent({ showCloseButton: false })}
        </Drawer>

        <Drawer
          variant="temporary"
          open={isBurgerOpen}
          onClose={handleCloseBurger}
          disableEnforceFocus
          slotProps={{
            backdrop: {
              sx: {
                top: 64,
              },
            },
            paper: {
              sx: {
                width: {
                  xs: "100%",
                  sm: CUSTOMER_NAV_WIDTH,
                },
                top: 64,
                height: "calc(100dvh - 64px)",
                borderRadius: 0,
              },
            },
          }}
          sx={{
            display: {
              xs: "block",
              sm: "none",
            },
            zIndex: 1050,
          }}
        >
          {renderDrawerContent({ showCloseButton: false })}
        </Drawer>
      </>
      <Menu
        anchorEl={profileAnchorEl}
        open={isProfileMenuOpen}
        onClose={handleCloseProfileMenu}
        // Same as the language switcher: no scroll lock, so the page scrollbar
        // does not disappear and reappear while the menu is open.
        disableScrollLock
        slotProps={{
          paper: {
            sx: (theme) => ({
              border: "1px solid",
              borderColor: "divider",
              boxShadow: theme.customShadows.hover,

              // Never narrower than the profile button it hangs from, but
              // free to grow when a label needs more room.
              minWidth: profileAnchorEl?.offsetWidth,

              "& .MuiMenuItem-root": {
                minHeight: 40,
                py: 1,
                transition: "background-color 160ms ease, color 160ms ease",

                "&:hover": {
                  backgroundColor: alpha(theme.palette.primary.main, 0.08),
                  color: "primary.main",
                },

                // Keyboard focus repeats the hover fill and adds a ring. The
                // outline is inset so the menu paper does not clip it.
                "&.Mui-focusVisible": {
                  backgroundColor: alpha(theme.palette.primary.main, 0.08),
                  color: "primary.main",
                  outline: "2px solid",
                  outlineColor: "primary.main",
                  outlineOffset: -2,
                },

                "&.Mui-selected": {
                  backgroundColor: alpha(theme.palette.primary.main, 0.08),
                  color: "primary.main",

                  "&:hover": {
                    backgroundColor: alpha(theme.palette.primary.main, 0.12),
                  },
                },
              },
            }),
          },
        }}
      >
        <MenuItem onClick={handleNavigateProfile}>{t("nav.profile")}</MenuItem>

        {isPartnerContractsEnabled && (
          <MenuItem onClick={handleNavigatePartnerContracts}>
            {t("nav.partnerContracts")}
          </MenuItem>
        )}

        <MenuItem onClick={handleNavigateComplaints}>
          {t("nav.complaints")}
        </MenuItem>

        <MenuItem onClick={handleNavigateSettings}>
          {t("header.settings")}
        </MenuItem>

        <MenuItem onClick={handleOpenLogoutModal}>
          {t("header.logout.title")}
        </MenuItem>
      </Menu>

      <AppDialog open={isLogoutModalOpen} onClose={handleCloseLogoutModal}>
        <DialogTitle>{t("header.logout.fromAccount")}</DialogTitle>

        <DialogContent>
          <DialogContentText>{t("header.logout.confirm")}</DialogContentText>

          {logoutError && (
            <DialogContentText color="error" sx={{ mt: 2 }}>
              {logoutError}
            </DialogContentText>
          )}
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={handleCloseLogoutModal} disabled={isLogoutLoading}>
            {t("common.actions.cancel")}
          </Button>

          <Button
            color="error"
            variant="contained"
            onClick={handleConfirmLogout}
            disabled={isLogoutLoading}
          >
            {isLogoutLoading
              ? t("header.logout.inProgress")
              : t("header.logout.action")}
          </Button>
        </DialogActions>
      </AppDialog>
    </Box>
  );
}
