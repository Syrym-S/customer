import { AuthLocaleContext } from "./auth-locale.context";
// AuthLocaleContext — из auth-locale.context
import AuthLanguagesProvider from "../shared/AuthLanguagesProvider";
// AuthLanguagesProvider — дочерний компонент
import AuthDirectionProvider from "./AuthDirectionProvider";
// AuthDirectionProvider — дочерний компонент

/**
 * Провайдер контекста авторизации.
 *
 * @param {object} props
 * @param {object} [props.role]
 * @param {object} [props.children]
 * @returns {JSX.Element}
 */
export default function AuthLocaleProvider({ role, children }) {
  return (
    <AuthLocaleContext.Provider value={true}>
      <AuthDirectionProvider>
        <AuthLanguagesProvider role={role}>{children}</AuthLanguagesProvider>
      </AuthDirectionProvider>
    </AuthLocaleContext.Provider>
  );
}
