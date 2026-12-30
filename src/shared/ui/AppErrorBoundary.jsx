import { Component } from "react";
// React: Component — локальное состояние, эффекты и мемоизация компонента
import PropTypes from "prop-types";
// PropTypes: проверка типов входящих пропсов

import { ErrorScreen } from "./ErrorScreen";
// ErrorScreen — дочерний компонент
import i18n from "../i18n";
// i18n — вспомогательная функция модуля

export class AppErrorBoundary extends Component {
  constructor(props) {
    super(props);

    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Unhandled render error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <ErrorScreen message={i18n.t("errorPage.unexpectedReload")} />
      );
    }

    return this.props.children;
  }
}

AppErrorBoundary.propTypes = {
  children: PropTypes.node,
};
