import { FactoringsProvider } from '../../widgets/customer-factorings/model/FactoringsProvider';
// FactoringsProvider — дочерний компонент
import { FactoringDetailsRouteSync } from '../../widgets/customer-factorings/ui/factorings-details/FactoringDetailsRouteSync';
// FactoringDetailsRouteSync — дочерний компонент
import { FactoringsContent } from '../../widgets/customer-factorings/ui/FactoringsContent';
// FactoringsContent — дочерний компонент

/**
 * Страница факторингов.
 * @returns {JSX.Element}
 */
export function FactoringsPage() {
    return (
        <FactoringsProvider>
            <FactoringDetailsRouteSync />
            <FactoringsContent />
        </FactoringsProvider>
    );
}
