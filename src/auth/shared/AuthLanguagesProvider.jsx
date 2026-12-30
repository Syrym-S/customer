import { useEffect, useState } from "react";
// React: useEffect, useState — локальное состояние, эффекты и мемоизация компонента
import { getLanguages } from "../api/languages";
// getLanguages — из languages
import { AuthLanguagesContext } from "./auth-languages.context";
// AuthLanguagesContext — из auth-languages.context

/**
 * Провайдер контекста авторизации.
 *
 * @param {object} props
 * @param {object} [props.role]
 * @param {object} [props.children]
 * @returns {JSX.Element}
 */
export default function AuthLanguagesProvider({ role, children }) {
  const [state, setState] = useState({
    languages: [],
    loading: true,
    error: false,
  });

  useEffect(() => {
    const controller = new AbortController();

    getLanguages(role, controller.signal).then(
      (languages) => {
        if (!controller.signal.aborted) {
          setState({ languages, loading: false, error: false });
        }
      },
      () => {
        if (!controller.signal.aborted) {
          setState({ languages: [], loading: false, error: true });
        }
      },
    );

    return () => controller.abort();
  }, [role]);

  return (
    <AuthLanguagesContext.Provider value={state}>
      {children}
    </AuthLanguagesContext.Provider>
  );
}
