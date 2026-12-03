import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";
import DashboardOutlined from "@mui/icons-material/DashboardOutlined";
import PersonAddAltOutlined from "@mui/icons-material/PersonAddAltOutlined";
import GavelOutlined from "@mui/icons-material/GavelOutlined";
import AccountBalanceOutlined from "@mui/icons-material/AccountBalanceOutlined";
import SwapHorizOutlined from "@mui/icons-material/SwapHorizOutlined";
import InventoryOutlined from "@mui/icons-material/InventoryOutlined";
import FactoryOutlined from "@mui/icons-material/FactoryOutlined";
import ReportProblemOutlined from "@mui/icons-material/ReportProblemOutlined";
import CampaignOutlined from "@mui/icons-material/CampaignOutlined";
import SettingsOutlined from "@mui/icons-material/SettingsOutlined";
import { useFeatureFlagsStore } from "../../../shared/model/feature-flags.store";

export const BOTTOM_NAV_VISIBLE_COUNT = 4;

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
    {
      label: t("nav.complaints"),
      path: "/customer/complaints",
      icon: <ReportProblemOutlined />,
      tooltip: t("nav.tooltips.complaints"),
    },
    {
      label: t("nav.settings"),
      path: "/customer/settings",
      icon: <SettingsOutlined />,
      tooltip: t("nav.tooltips.settings"),
    },
  ].map((item) => ({ ...item, selected: location.pathname === item.path }));
}
