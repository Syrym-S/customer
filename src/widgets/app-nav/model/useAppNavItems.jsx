import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import { useLocation } from "react-router-dom";
// react-router-dom: useLocation — навигация и параметры маршрута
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
import { useFeatureFlagsStore } from "../../../shared/model/feature-flags.store";
// useFeatureFlagsStore — глобальное состояние

export const BOTTOM_NAV_VISIBLE_COUNT = 4;

/**
 * Вспомогательная функция: элементов nav app use.
 *
 * @returns {Array}
 */
export function useAppNavItems() {
  const { t } = useTranslation();
  const location = useLocation();

  const isFactoringEnabled = useFeatureFlagsStore((state) => state.factoring);
  const isManufacturersEnabled = useFeatureFlagsStore(
    (state) => state.manufacturer,
  );
  const isTenderEnabled = useFeatureFlagsStore((state) => state.tender);
  const isAdvertisementsEnabled = useFeatureFlagsStore(
    (state) => state.advertisement_customer,
  );

  return [
    {
      label: t("nav.dashboard"),
      path: "/customer/dashboard",
      icon: <DashboardOutlined />,
      tooltip: t("nav.tooltips.dashboard"),
    },
    {
      label: t("nav.leads"),
      path: "/customer",
      icon: <PersonAddAltOutlined />,
      tooltip: t("nav.tooltips.leads"),
    },
    ...(isTenderEnabled
      ? [
          {
            label: t("nav.tenders"),
            path: "/customer/tenders",
            icon: <GavelOutlined />,
            tooltip: t("nav.tooltips.tenders"),
          },
        ]
      : []),
    ...(isFactoringEnabled
      ? [
          {
            label: t("nav.factoring"),
            path: "/customer/factorings",
            icon: <AccountBalanceOutlined />,
            tooltip: t("nav.tooltips.factorings"),
          },
        ]
      : []),
    {
      label: t("nav.forwarders"),
      path: "/customer/forwarders",
      icon: <SwapHorizOutlined />,
      tooltip: t("nav.tooltips.forwarders"),
    },
    ...(isManufacturersEnabled
      ? [
          {
            label: t("nav.manufacturers"),
            path: "/customer/manufacturers",
            icon: <FactoryOutlined />,
            tooltip: t("nav.tooltips.manufacturers"),
          },
        ]
      : []),
    {
      label: t("nav.tnved"),
      path: "/customer/tnved",
      icon: <InventoryOutlined />,
      tooltip: t("nav.tooltips.tnved"),
    },
    ...(isAdvertisementsEnabled
      ? [
          {
            label: t("nav.advertisements"),
            path: "/customer/advertisements",
            icon: <CampaignOutlined />,
            tooltip: t("nav.tooltips.advertisements"),
          },
        ]
      : []),
  ].map((item) => ({ ...item, selected: location.pathname === item.path }));
}
