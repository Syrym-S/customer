import { createContext } from "react";
// React: createContext — локальное состояние, эффекты и мемоизация компонента

export const AuthLanguagesContext = createContext({
  languages: [],
  loading: true,
  error: false,
});
