import { useEffect, useState } from "react";
// React: useEffect, useState — локальное состояние, эффекты и мемоизация компонента
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import { DetailsSkeleton } from '../../../shared/ui/skeletons/DetailsSkeleton';
// DetailsSkeleton — дочерний компонент
import {
  Alert,
  DialogContent,
  DialogTitle,
  Stack,
  Typography,
} from "@mui/material";
// MUI: Alert, DialogContent, DialogTitle, Stack, Typography — готовые элементы вёрстки

import { FactoringDetailsHeader } from "./factorings-details/FactoringDetailsHeader";
// FactoringDetailsHeader — дочерний компонент
import { FactoringSummarySection } from "./factorings-details/sections/FactoringSummarySection";
// FactoringSummarySection — дочерний компонент
import { FactoringCargoSection } from "./factorings-details/sections/FactoringCargoSection";
// FactoringCargoSection — дочерний компонент
import { FactoringFinanceSection } from "./factorings-details/sections/FactoringFinanceSection";
// FactoringFinanceSection — дочерний компонент
import { FactoringParticipantsSection } from "./factorings-details/sections/FactoringParticipantsSection";
// FactoringParticipantsSection — дочерний компонент
import { FactoringVerificationSection } from "./factorings-details/sections/FactoringVerificationSection";
// FactoringVerificationSection — дочерний компонент
import { FactoringDetailsActions } from "./factorings-details/FactoringDetailsActions";
// FactoringDetailsActions — дочерний компонент
import { FactoringPartiesRequisitesSection } from "./factorings-details/sections/FactoringPartiesRequisitesSection";
// FactoringPartiesRequisitesSection — дочерний компонент
import { LeadDetailsMap } from "../../customer-leads/ui/lead-details/LeadDetailsMap";
// LeadDetailsMap — дочерний компонент
import { fetchCustomerProfile } from "../../../features/profile-edit/profile.api";
// fetchCustomerProfile — запросы к API
import { mapProfileFromApi } from "../../../features/profile-edit/profile-form.helpers";
// mapProfileFromApi — из profile-form.helpers
import {
  buildFallbackLeadRoutePoints,
  buildLeadRoutePayload,
  decodeRoutePolyline,
  getEncodedPolylineFromRoute,
  getRoutesFromGeneratedRoute,
} from "../../customer-leads/lib/route-polyline.helpers";
// buildFallbackLeadRoutePoints, buildLeadRoutePayload, decodeRoutePolyline,
//    getEncodedPolylineFromRoute, getRoutesFromGeneratedRoute — из route-polyline.helpers
import { generateRoute } from "../../customer-leads/api/lead-route.repository";
// generateRoute — запросы к API
import { useCustomerMap } from "../../customer-map/model/useCustomerMap";
// useCustomerMap — хук с логикой этого экрана
import { useNavigate, useParams } from "react-router-dom";
// react-router-dom: useNavigate, useParams — навигация и параметры маршрута
import { DialogCloseButton } from "../../../shared/ui/DialogCloseButton";
// DialogCloseButton — дочерний компонент
import { AppDialog } from "../../../shared/ui/AppDialog";
// AppDialog — дочерний компонент

/**
 * Возвращает идентификатора отображаемого вида факторинга.
 *
 * @param {*} factoring
 * @param {string|number} [fallbackId]
 * @returns {*}
 */
function getFactoringDisplayId(factoring, fallbackId = "") {
  return (
    factoring?.id ??
    factoring?._id ??
    factoring?.index ??
    factoring?.factoring_id ??
    factoring?.factoringId ??
    fallbackId ??
    ""
  );
}

/**
 * Возвращает pathname from идентификатора факторинга.
 *
 * @param {string} pathname
 * @returns {*}
 */
function getFactoringIdFromPathname(pathname) {
  const match = String(pathname).match(/\/customer\/factorings\/([^/?#]+)/);

  return match?.[1] ? decodeURIComponent(match[1]) : "";
}

/**
 * Модальное окно подробностей факторинга.
 *
 * @param {object} props
 * @param {object} [props.open]
 * @param {object} [props.factoring]
 * @param {object} [props.loading]
 * @param {object} [props.error]
 * @param {object} [props.initiatingSigning]
 * @param {object} [props.signingError]
 * @param {object} [props.isCancelling]
 * @param {object} [props.cancelError]
 * @param {object} [props.onClose]
 * @param {object} [props.onInitiateSigning]
 * @param {object} [props.onCancelFactoring]
 * @returns {JSX.Element}
 */
export function FactoringDetailsModal({
  open,
  factoring,
  loading,
  error,
  initiatingSigning,
  signingError,
  isCancelling,
  cancelError,
  onClose,
  onInitiateSigning,
  onCancelFactoring,
}) {
  const { t } = useTranslation();

  const navigate = useNavigate();
  const { factoringId } = useParams();

  const routeFactoringId =
    factoringId || getFactoringIdFromPathname(window.location.pathname);

  const factoringDisplayId = getFactoringDisplayId(factoring, routeFactoringId);
  const isDetailsPlaceholder = Boolean(factoring?.isDetailsPlaceholder);

  const map = useCustomerMap();

  const [route, setRoute] = useState(null);
  const [routePoints, setRoutePoints] = useState([]);
  const [isRouteLoading, setIsRouteLoading] = useState(false);

  const [customerProfile, setCustomerProfile] = useState(null);
  const [isCustomerProfileLoading, setIsCustomerProfileLoading] = useState(true);
  const [customerProfileLoadFailed, setCustomerProfileLoadFailed] = useState(false);

  const canBeVerified =
    factoring?.status !== "cancelled" && !factoring?.verified_customer;
  const leadForMap = factoring?.lead;

  const isFactoringDetailsRoute =
    Boolean(factoringId) ||
    /\/customer\/factorings\/[^/?#]+/.test(window.location.pathname);

  const shouldShowDetailsLoader =
    loading && (!factoring || isDetailsPlaceholder);
  const shouldRenderFactoringDetails =
    Boolean(factoring) && !isDetailsPlaceholder && !shouldShowDetailsLoader;

  useEffect(() => {
    let isMounted = true;

    async function loadFactoringRoute() {
      const lead = factoring?.lead;

      if (!open || !factoring || !lead?.id) {
        setRoute(null);
        setRoutePoints([]);
        setIsRouteLoading(false);
        return;
      }

      try {
        setIsRouteLoading(true);
        setRoute(null);
        setRoutePoints([]);

        const payload = buildLeadRoutePayload(lead);

        if (!payload) {
          setRoute(null);
          setRoutePoints([]);
          return;
        }

        const generatedRoute = await generateRoute(payload);
        const routes = getRoutesFromGeneratedRoute(generatedRoute);
        const mainRoute = routes[0];

        if (!isMounted) {
          return;
        }

        if (!mainRoute) {
          console.warn(
            "Маршруты факторинга не найдены в response:",
            generatedRoute,
          );

          setRoute(null);
          setRoutePoints(buildFallbackLeadRoutePoints(lead));

          return;
        }

        const encodedPolyline = getEncodedPolylineFromRoute(mainRoute);
        const decodedPoints = decodeRoutePolyline(encodedPolyline);

        if (!decodedPoints.length) {
          console.warn("Polyline факторинга не декодировался:", {
            generatedRoute,
            mainRoute,
            encodedPolyline,
          });

          setRoute(null);
          setRoutePoints(buildFallbackLeadRoutePoints(lead));

          return;
        }

        setRoute(mainRoute);
        setRoutePoints(decodedPoints);
      } catch (error) {
        console.error("Не удалось построить маршрут факторинга:", error);

        if (!isMounted) {
          return;
        }

        setRoute(null);
        setRoutePoints(buildFallbackLeadRoutePoints(factoring?.lead));
      } finally {
        if (isMounted) {
          setIsRouteLoading(false);
        }
      }
    }

    loadFactoringRoute();

    return () => {
      isMounted = false;
    };
  }, [open, factoring]);

  useEffect(() => {
    let isMounted = true;

    async function loadCustomerProfile() {
      if (!open) {
        setIsCustomerProfileLoading(false);
        return;
      }

      try {
        setIsCustomerProfileLoading(true);
        setCustomerProfileLoadFailed(false);

        const profile = await fetchCustomerProfile();

        if (isMounted) {
          setCustomerProfile(mapProfileFromApi(profile));
        }
      } catch {
        if (isMounted) {
          setCustomerProfile(null);
          setCustomerProfileLoadFailed(true);
        }
      } finally {
        if (isMounted) {
          setIsCustomerProfileLoading(false);
        }
      }
    }

    loadCustomerProfile();

    return () => {
      isMounted = false;
    };
  }, [open]);

  function handleClose() {
    setRoute(null);
    setRoutePoints([]);
    setIsRouteLoading(false);
    onClose();

    if (isFactoringDetailsRoute) {
      navigate("/customer/factorings", { replace: true });
    }
  }

  return (
    <AppDialog
      open={open}
      onClose={initiatingSigning || isCancelling ? undefined : handleClose}
      maxWidth="md"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            borderRadius: 4,
            position: "relative",
            m: { xs: 1, sm: 4 },
            width: { xs: "calc(100% - 16px)", sm: "calc(100% - 64px)" },
            maxHeight: { xs: "calc(100% - 16px)", sm: "calc(100% - 64px)" },
          },
        },
      }}
    >
      <DialogCloseButton
        onClick={handleClose}
        disabled={initiatingSigning || isCancelling}
      />

      {factoring && !isDetailsPlaceholder ? (
        <FactoringDetailsHeader factoring={factoring} />
      ) : (
        <DialogTitle sx={{ pl: 3, pr: 7, pt: 3, pb: 1.5 }}>
          <Typography
            sx={{
              fontSize: {
                xs: "18px",
                sm: "20px",
              },
              fontWeight: 600,
              lineHeight: 1.3,
            }}
          >
            {t("factorings.details.number", { id: factoringDisplayId || "" })}
          </Typography>

          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {t("factorings.details.loading")}
          </Typography>
        </DialogTitle>
      )}

      <DialogContent sx={{ px: 3 }}>
        {/* Вместо спиннера на пустом диалоге показываем форму секций,
            которые сейчас появятся. */}
        {shouldShowDetailsLoader && <DetailsSkeleton sections={4} />}

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {signingError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {signingError}
          </Alert>
        )}

        {cancelError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {cancelError}
          </Alert>
        )}

        {shouldRenderFactoringDetails && (
          <Stack spacing={2}>
            {leadForMap && (
              <LeadDetailsMap
                map={map}
                lead={leadForMap}
                route={route}
                routePoints={routePoints}
                geoPoints={[]}
                geoCurrentPoint={null}
                isRouteLoading={isRouteLoading}
              />
            )}

            <FactoringSummarySection factoring={factoring} />

            <FactoringCargoSection factoring={factoring} />

            <FactoringFinanceSection factoring={factoring} />

            <FactoringParticipantsSection
              factoring={factoring}
              customerProfile={customerProfile}
              isCustomerProfileLoading={isCustomerProfileLoading}
              customerProfileLoadFailed={customerProfileLoadFailed}
            />

            <FactoringVerificationSection factoring={factoring} />

            <FactoringPartiesRequisitesSection
              factoring={factoring}
              customerProfile={customerProfile}
              isCustomerProfileLoading={isCustomerProfileLoading}
              customerProfileLoadFailed={customerProfileLoadFailed}
            />
          </Stack>
        )}
      </DialogContent>

      {shouldRenderFactoringDetails && (
        <FactoringDetailsActions
          factoring={factoring}
          factoringId={factoringDisplayId}
          initiatingSigning={initiatingSigning}
          canAccept={canBeVerified}
          isCancelling={isCancelling}
          onClose={handleClose}
          onInitiateSigning={onInitiateSigning}
          onCancelFactoring={onCancelFactoring}
        />
      )}
    </AppDialog>
  );
}
