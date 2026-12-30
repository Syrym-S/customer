import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { Navigate } from 'react-router-dom';
// react-router-dom: Navigate — навигация и параметры маршрута

import { useFeatureFlagsStore } from '../shared/model/feature-flags.store';
// useFeatureFlagsStore — глобальное состояние

const FALLBACK_ROUTE = '/customer/dashboard';

/**
 * Маршрут.
 *
 * @param {object} props
 * @param {string} props.flag
 * @param {React.ReactNode} [props.children]
 * @returns {JSX.Element}
 */
export function FeatureRoute({ flag, children }) {
   const isEnabled = useFeatureFlagsStore((state) => state[flag]);

   if (!isEnabled) {
      return <Navigate to={FALLBACK_ROUTE} replace />;
   }

   return children;
}

FeatureRoute.propTypes = {
   flag: PropTypes.string.isRequired,
   children: PropTypes.node,
};
