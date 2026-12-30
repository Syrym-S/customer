import { Navigate, useLocation } from "react-router-dom";
// react-router-dom: Navigate, useLocation — навигация и параметры маршрута

/**
 * Компонент входа.
 * @returns {JSX.Element}
 */
export function LoginRedirect() {
  const { search } = useLocation();

  return <Navigate to={{ pathname: "/auth/login", search }} replace />;
}
