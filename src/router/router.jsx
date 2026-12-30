import { createBrowserRouter, Navigate } from "react-router-dom";
// react-router-dom: createBrowserRouter, Navigate — навигация и параметры маршрута

import { AppLayout } from "../widgets/app-layout/AppLayout";
// AppLayout — дочерний компонент
import { DashboardPage } from "../pages/dashboard/DashboardPage";
// DashboardPage — дочерний компонент
import { LeadsPage } from "../pages/leads/LeadsPage";
// LeadsPage — дочерний компонент
import { ProfilePage } from "../pages/profile/ProfilePage";
// ProfilePage — дочерний компонент
import { TenderPage } from "../pages/tender/TenderPage";
// TenderPage — дочерний компонент
import { FactoringsPage } from "../pages/factorings/FactoringsPage";
// FactoringsPage — дочерний компонент
import { ForwardersPage } from "../pages/forwarders/ForwardersPage";
// ForwardersPage — дочерний компонент
import { ManufacturersPage } from "../pages/manufacturers/ManufacturersPage";
// ManufacturersPage — дочерний компонент
import { TnvedPage } from "../pages/tnved/TnvedPage";
// TnvedPage — дочерний компонент
import { ComplaintsPage } from "../pages/complaints/ComplaintsPage";
// ComplaintsPage — дочерний компонент
import { AdvertisementsPage } from "../pages/advertisements/AdvertisementsPage";
// AdvertisementsPage — дочерний компонент
import { SettingsPage } from "../pages/settings/SettingsPage";
// SettingsPage — дочерний компонент
import { PartnerContractsPage } from "../pages/partner-contracts/PartnerContractsPage";
// PartnerContractsPage — дочерний компонент
import { ErrorPage } from "../pages/error/ErrorPage";
// ErrorPage — дочерний компонент
import { appBasename } from "../shared/api/api-client";
// appBasename — из api-client
import {
  isAdvertisementsEnabled,
  isFactoringEnabled,
  isManufacturersEnabled,
  isPartnerContractsEnabled,
  isTenderEnabled,
} from "../shared/config/feature-flags";
// isAdvertisementsEnabled, isFactoringEnabled, isManufacturersEnabled,
//    isPartnerContractsEnabled, isTenderEnabled — из feature-flags

// Раздел, скрытый флагом, остаётся в роутере, но отдаёт редирект на дашборд:
// прямая ссылка и переход из уведомления не должны открывать выключенный
// раздел. Редирект с replace, чтобы «назад» не возвращало в ту же ловушку.
const HIDDEN_SECTION_ELEMENT = <Navigate to="/customer/dashboard" replace />;

export const router = createBrowserRouter(
  [
    {
      path: "/",
      element: <AppLayout />,
      errorElement: <ErrorPage />,
      handle: {
        breadcrumb: "nav.dashboard",
      },
      children: [
        {
          index: true,
          element: <Navigate to="/customer" replace />,
        },
        {
          path: "customer/dashboard",
          element: <DashboardPage />,
          handle: {
            title: "nav.dashboard",
          },
        },
        {
          path: "customer",
          element: <LeadsPage />,
          handle: {
            breadcrumb: "nav.leads",
            title: "nav.leads",
          },
        },
        {
          path: "customer/leads/:leadId",
          element: <LeadsPage />,
          handle: {
            breadcrumb: "nav.leads",
            title: "nav.leads",
          },
        },
        {
          path: "customer/profile",
          element: <ProfilePage />,
          handle: {
            breadcrumb: "nav.profile",
            title: "nav.profile",
          },
        },
        {
          path: "customer/contracts",
          element: isPartnerContractsEnabled ? (
            <PartnerContractsPage />
          ) : (
            HIDDEN_SECTION_ELEMENT
          ),
          handle: {
            breadcrumb: "nav.partnerContracts",
            title: "nav.partnerContracts",
          },
        },
        {
          path: "customer/contracts/:contractId",
          element: isPartnerContractsEnabled ? (
            <PartnerContractsPage />
          ) : (
            HIDDEN_SECTION_ELEMENT
          ),
          handle: {
            breadcrumb: "nav.partnerContracts",
            title: "nav.partnerContracts",
          },
        },
        {
          path: "customer/agreements/:contractId",
          element: isPartnerContractsEnabled ? (
            <PartnerContractsPage />
          ) : (
            HIDDEN_SECTION_ELEMENT
          ),
          handle: {
            breadcrumb: "nav.partnerContracts",
            title: "nav.partnerContracts",
          },
        },
        {
          path: "customer/tenders",
          element: isTenderEnabled ? <TenderPage /> : HIDDEN_SECTION_ELEMENT,
          handle: {
            breadcrumb: "nav.tenders",
            title: "nav.tenders",
          },
        },
        {
          path: "customer/tenders/:tenderId",
          element: isTenderEnabled ? <TenderPage /> : HIDDEN_SECTION_ELEMENT,
          handle: {
            title: "nav.tenders",
          },
        },
        {
          path: "customer/factorings",
          element: isFactoringEnabled ? <FactoringsPage /> : HIDDEN_SECTION_ELEMENT,
          handle: {
            breadcrumb: "nav.factorings",
            title: "nav.factorings",
          },
        },
        {
          path: "customer/factorings/:factoringId",
          element: isFactoringEnabled ? <FactoringsPage /> : HIDDEN_SECTION_ELEMENT,
          handle: {
            title: "nav.factorings",
          },
        },
        {
          // Alias for outdated singular-form links sent by backend notifications
          // (e.g. .../customer/factoring/{id}). Canonical route is the plural
          // "factorings" above — keep using that everywhere internally.
          path: "customer/factoring/:factoringId",
          element: isFactoringEnabled ? <FactoringsPage /> : HIDDEN_SECTION_ELEMENT,
          handle: {
            title: "nav.factorings",
          },
        },
        {
          path: "customer/forwarders",
          element: <ForwardersPage />,
          handle: {
            breadcrumb: "nav.forwarders",
            title: "nav.forwarders",
          },
        },
        {
          path: "customer/manufacturers",
          element: isManufacturersEnabled ? <ManufacturersPage /> : HIDDEN_SECTION_ELEMENT,
          handle: {
            breadcrumb: "nav.manufacturers",
            title: "nav.manufacturers",
          },
        },
        {
          path: "customer/tnved",
          element: <TnvedPage />,
          handle: {
            breadcrumb: "nav.tnved",
            title: "nav.tnved",
          },
        },
        {
          path: "customer/settings",
          element: <SettingsPage />,
          handle: {
            breadcrumb: "nav.settings",
            title: "nav.settings",
          },
        },
        {
          path: "customer/advertisements",
          element: isAdvertisementsEnabled ? (
            <AdvertisementsPage />
          ) : (
            HIDDEN_SECTION_ELEMENT
          ),
          handle: {
            breadcrumb: "nav.advertisements",
            title: "nav.advertisements",
          },
        },
        {
          path: "customer/complaints",
          element: <ComplaintsPage />,
          handle: {
            breadcrumb: "nav.complaints",
            title: "nav.complaints",
          },
        },
        {
          path: "customer/complaints/:complaintId",
          element: <ComplaintsPage />,
          handle: {
            title: "nav.complaints",
          },
        },
      ],
    },
  ],
  {
    basename: appBasename,
  },
);
