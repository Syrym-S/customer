import { useState } from "react";
// React: useState — локальное состояние, эффекты и мемоизация компонента
import { Box } from "@mui/material";
// MUI: Box — готовые элементы вёрстки
import { useLeadsContext } from "../../customer-leads/model/useLeadsContext";
// useLeadsContext — хук с логикой этого экрана
import { DashboardMap } from "./DashboardMap";
// DashboardMap — дочерний компонент
import { DashboardAnalyticsSection } from "./DashboardAnalyticsSection";
// DashboardAnalyticsSection — дочерний компонент
import { DashboardStats } from "./DashboardStats";
// DashboardStats — дочерний компонент
import { DashboardLeadsList } from "./DashboardLeadsList";
// DashboardLeadsList — дочерний компонент
import { DashboardTendersSection } from "./DashboardTendersSection";
// DashboardTendersSection — дочерний компонент
import { DashboardFactoringsSection } from "./DashboardFactoringsSection";
// DashboardFactoringsSection — дочерний компонент
import { useFeatureFlagsStore } from "../../../shared/model/feature-flags.store";
// useFeatureFlagsStore — глобальное состояние

/**
 * Компонент дашборда.
 * @returns {JSX.Element}
 */
export function Dashboard() {
  const { leads, isLoading, error } = useLeadsContext();

  const isFactoringEnabled = useFeatureFlagsStore((state) => state.factoring);
  const isTenderEnabled = useFeatureFlagsStore((state) => state.tender);

  const [selectedLeadId, setSelectedLeadId] = useState(null);
  const [hoveredLeadId, setHoveredLeadId] = useState(null);

  const highlightedLeadId = hoveredLeadId || selectedLeadId;

  function handleSelectLead(leadId) {
    setSelectedLeadId(leadId);
  }

  function handleHoverLead(leadId) {
    setHoveredLeadId(leadId);
  }

  function handleLeaveLead() {
    setHoveredLeadId(null);
  }

  return (
    <Box
      sx={{
        width: {
          xs: "100%",
          md: "92%",
          lg: "88%",
        },
        maxWidth: 1440,
        mx: "auto",
        py: 3,
      }}
    >
      <DashboardAnalyticsSection />

      <DashboardStats />

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            lg: "minmax(0, 1.5fr) minmax(380px, 1fr)",
          },
          gap: 2,
          alignItems: "stretch",
        }}
      >
        <DashboardMap
          leads={leads}
          isLoading={isLoading}
          selectedLeadId={selectedLeadId}
          highlightedLeadId={highlightedLeadId}
          onSelectLead={handleSelectLead}
        />

        <DashboardLeadsList
          leads={leads}
          isLoading={isLoading}
          error={error}
          selectedLeadId={selectedLeadId}
          hoveredLeadId={hoveredLeadId}
          onSelectLead={handleSelectLead}
          onHoverLead={handleHoverLead}
          onLeaveLead={handleLeaveLead}
        />
      </Box>
      {/* Если один из разделов скрыт флагом, оставшийся блок растягиваем
          на всю ширину, иначе половина строки пустует. Скрыты оба — строку
          не рендерим вовсе, чтобы не висел пустой отступ. */}
      {(isTenderEnabled || isFactoringEnabled) && (
        <Box
          sx={(theme) => ({
            mt: 2,
            display: "grid",
            gridTemplateColumns:
              isTenderEnabled && isFactoringEnabled ? "1fr 1fr" : "1fr",
            gap: 2,
            [theme.breakpoints.down(850)]: {
              gridTemplateColumns: "1fr",
            },
          })}
        >
          {isTenderEnabled && <DashboardTendersSection />}

          {isFactoringEnabled && <DashboardFactoringsSection />}
        </Box>
      )}
    </Box>
  );
}
