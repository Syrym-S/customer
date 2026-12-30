import { Fragment } from "react";
// React: Fragment — локальное состояние, эффекты и мемоизация компонента
import PropTypes from "prop-types";
// PropTypes: проверка типов входящих пропсов

import { PageContainer } from "../../shared/ui/PageContainer";
// PageContainer — дочерний компонент
import { LeadsProvider } from "../../widgets/customer-leads/model/LeadsProvider";
// LeadsProvider — дочерний компонент
import { leadsScopes } from "../../widgets/customer-leads/model/leads-scope.constants";
// leadsScopes — из leads-scope.constants
import { TendersProvider } from "../../widgets/customer-tenders/model/TendersProviders";
// TendersProvider — из TendersProviders
import { LeadDetailsModal } from "../../widgets/customer-leads/ui/LeadDetailsModal";
// LeadDetailsModal — дочерний компонент
import { TenderDetailsModal } from "../../widgets/customer-tenders/ui/TenderDetailsModal";
// TenderDetailsModal — дочерний компонент
import { Dashboard } from "../../widgets/dashboard/ui/Dashboard";
// Dashboard — дочерний компонент
import { FactoringsProvider } from "../../widgets/customer-factorings/model/FactoringsProvider";
// FactoringsProvider — дочерний компонент
import { useFeatureFlagsStore } from "../../shared/model/feature-flags.store";
// useFeatureFlagsStore — глобальное состояние

// То же и для тендеров: без провайдера блок тендеров на дашборде не
// рендерится, поэтому и список тендеров грузить незачем. Заглушка здесь не
// Fragment, а свой passthrough — Fragment ругается на лишний пропс
// initialPerPage, который предназначен настоящему провайдеру.
/**
 * Компонент тендеров.
 *
 * @param {object} props
 * @param {React.ReactNode} [props.children]
 * @returns {JSX.Element}
 */
function TendersPassthrough({ children }) {
  return children;
}

TendersPassthrough.propTypes = {
  children: PropTypes.node,
};

/**
 * Страница дашборда.
 * @returns {JSX.Element}
 */
export function DashboardPage() {
  const isFactoringEnabled = useFeatureFlagsStore((state) => state.factoring);
  const isTenderEnabled = useFeatureFlagsStore((state) => state.tender);

  // Провайдер грузит список факторингов на монтировании, а при скрытом разделе
  // этот запрос некому показывать — подменяем его на прозрачную обёртку.
  const FactoringsBoundary = isFactoringEnabled ? FactoringsProvider : Fragment;
  const TendersBoundary = isTenderEnabled ? TendersProvider : TendersPassthrough;

  return (
    <LeadsProvider initialScope={leadsScopes.ACTIVE}>
      <FactoringsBoundary>
        <TendersBoundary initialPerPage={50}>
          <PageContainer fullWidth>
            <Dashboard />
          </PageContainer>

          <LeadDetailsModal />
          {isTenderEnabled && <TenderDetailsModal />}
        </TendersBoundary>
      </FactoringsBoundary>
    </LeadsProvider>
  );
}
