import {
  createBrowserRouter,
  createHashRouter,
  Navigate,
} from "react-router-dom";
// react-router-dom: createBrowserRouter, createHashRouter, Navigate — навигация и
//    параметры маршрута
import { isNative } from "../shared/config/platform";
// isNative — из platform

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
import AuthApp from "../auth/AuthApp";
// AuthApp — дочерний компонент
import Login from "../auth/pages/Login";
// Login — дочерний компонент
import Register from "../auth/pages/Register";
// Register — дочерний компонент
import ForgotPassword from "../auth/pages/password/ForgotPassword";
// ForgotPassword — дочерний компонент
import ResetPassword from "../auth/pages/password/ResetPassword";
// ResetPassword — дочерний компонент
import { LoginRedirect } from "../auth/shared/LoginRedirect";
// LoginRedirect — дочерний компонент
import { appBasename } from "../shared/api/api-client";
// appBasename — из api-client
import { FeatureRoute } from "./FeatureRoute";
// FeatureRoute — дочерний компонент
import { registerAppRoutes } from "./route-registry";
// registerAppRoutes — из route-registry

const createAppRouter = isNative ? createHashRouter : createBrowserRouter;

const appRoutes = [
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
          element: (
            <FeatureRoute flag="agreements_required">
              <PartnerContractsPage />
            </FeatureRoute>
          ),
          handle: {
            breadcrumb: "nav.partnerContracts",
            title: "nav.partnerContracts",
          },
        },
        {
          path: "customer/contracts/:contractId",
          element: (
            <FeatureRoute flag="agreements_required">
              <PartnerContractsPage />
            </FeatureRoute>
          ),
          handle: {
            breadcrumb: "nav.partnerContracts",
            title: "nav.partnerContracts",
          },
        },
        {
          path: "customer/agreements/:contractId",
          element: (
            <FeatureRoute flag="agreements_required">
              <PartnerContractsPage />
            </FeatureRoute>
          ),
          handle: {
            breadcrumb: "nav.partnerContracts",
            title: "nav.partnerContracts",
          },
        },
        {
          path: "customer/tenders",
          element: (
            <FeatureRoute flag="tender">
              <TenderPage />
            </FeatureRoute>
          ),
          handle: {
            breadcrumb: "nav.tenders",
            title: "nav.tenders",
          },
        },
        {
          path: "customer/tenders/:tenderId",
          element: (
            <FeatureRoute flag="tender">
              <TenderPage />
            </FeatureRoute>
          ),
          handle: {
            title: "nav.tenders",
          },
        },
        {
          path: "customer/factorings",
          element: (
            <FeatureRoute flag="factoring">
              <FactoringsPage />
            </FeatureRoute>
          ),
          handle: {
            breadcrumb: "nav.factorings",
            title: "nav.factorings",
          },
        },
        {
          path: "customer/factorings/:factoringId",
          element: (
            <FeatureRoute flag="factoring">
              <FactoringsPage />
            </FeatureRoute>
          ),
          handle: {
            title: "nav.factorings",
          },
        },
        {
          // Alias for outdated singular-form links sent by backend notifications
          // (e.g. .../customer/factoring/{id}). Canonical route is the plural
          // "factorings" above — keep using that everywhere internally.
          path: "customer/factoring/:factoringId",
          element: (
            <FeatureRoute flag="factoring">
              <FactoringsPage />
            </FeatureRoute>
          ),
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
          element: (
            <FeatureRoute flag="manufacturer">
              <ManufacturersPage />
            </FeatureRoute>
          ),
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
          element: (
            <FeatureRoute flag="advertisement_customer">
              <AdvertisementsPage />
            </FeatureRoute>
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
    {
      path: "auth",
      element: <AuthApp />,
      errorElement: <ErrorPage />,
      children: [
        {
          index: true,
          element: <LoginRedirect />,
        },
        {
          path: "login",
          element: <Login />,
        },
        {
          path: "register",
          element: <Register />,
        },
        {
          path: "forgot-password",
          element: <ForgotPassword />,
        },
        {
          path: "reset-password",
          element: <ResetPassword />,
        },
      ],
    },
];

export const router = createAppRouter(appRoutes, {
  basename: appBasename,
});

registerAppRoutes(router.routes);
