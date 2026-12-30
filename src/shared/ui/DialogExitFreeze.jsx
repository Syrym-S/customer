import { Fragment, useRef } from 'react';
// React: Fragment, useRef — локальное состояние, эффекты и мемоизация компонента
import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов

/**
 * Компонент диалога.
 *
 * @param {object} props
 * @param {boolean} [props.isOpen]
 * @param {React.ReactNode} [props.children]
 * @returns {JSX.Element}
 */
export function DialogExitFreeze({ isOpen, children }) {
   const frozenChildrenRef = useRef(children);

   if (isOpen) {
      frozenChildrenRef.current = children;
   }

   return (
      <Fragment>{isOpen ? children : frozenChildrenRef.current}</Fragment>
   );
}

DialogExitFreeze.propTypes = {
   isOpen: PropTypes.bool,
   children: PropTypes.node,
};
